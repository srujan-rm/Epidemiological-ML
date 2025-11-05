from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
import pandas as pd
import numpy as np

from models.decision_tree import run_decision_tree
from models.naive_bayes import run_naive_bayes
from models.regression import run_regression_and_forecast

# ============================
# --- FastAPI Initialization ---
# ============================
app = FastAPI(title="Epidemiological ML Project")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================
# --- Load Data ---
# ============================
try:
    full_data = pd.read_csv("data/owid-covid-data.csv", low_memory=False)
    full_data["date"] = pd.to_datetime(full_data["date"])
    data = full_data[full_data["date"].dt.year.isin([2020, 2021, 2022])].copy()

    # Convert numeric safely
    numeric_cols = [
        "new_cases_smoothed",
        "reproduction_rate",
        "icu_patients",
        "hosp_patients",
        "total_vaccinations_per_hundred"
    ]
    for col in numeric_cols:
        data[col] = pd.to_numeric(data.get(col, 0), errors="coerce").fillna(0)

except FileNotFoundError:
    print("Server cannot start. CSV not found.")
    exit()


# ============================
# --- Root Endpoint ---
# ============================
@app.get("/")
def read_root():
    return {"activated": "yes"}

# main.py (current-risk part)
from fastapi import HTTPException
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
import pandas as pd
import numpy as np

@app.get("/api/current-risk")
def fetch_current_risk():
    """
    Generates risk categories (Low/Medium/High) for every date for all countries.
    Updates the global 'data' so classifiers can use it.
    """
    global data
    try:
        if data.empty:
            raise HTTPException(status_code=404, detail="No data available.")

        features = [
            'new_cases_smoothed',
            'reproduction_rate',
            'icu_patients',
            'hosp_patients',
            'total_vaccinations_per_hundred'
        ]

        # Fill missing features with 0
        for f in features:
            if f not in data.columns:
                data[f] = 0
        data[features] = data[features].fillna(0)

        risk_records = []

        # Process per date
        for date, df_date in data.groupby("date"):
            X = df_date[features].values
            if len(np.unique(X, axis=0)) < 1:
                # All points identical, assign Medium
                df_date['risk_category'] = "Medium"
            else:
                # Determine number of clusters safely
                n_clusters = min(3, len(np.unique(X, axis=0)))
                X_scaled = StandardScaler().fit_transform(X)
                kmeans = KMeans(n_clusters=n_clusters, random_state=42)
                df_date['cluster'] = kmeans.fit_predict(X_scaled)

                # Map clusters to Low/Medium/High based on mean new_cases_smoothed
                cluster_means = df_date.groupby("cluster")["new_cases_smoothed"].mean()
                sorted_clusters = cluster_means.sort_values().index.tolist()
                risk_levels = ["Low", "Medium", "High"][:n_clusters]
                cluster_map = {sorted_clusters[i]: risk_levels[i] for i in range(n_clusters)}
                df_date['risk_category'] = df_date['cluster'].map(cluster_map)

            risk_records.append(df_date)

        # Concatenate back to full data
        updated_data = pd.concat(risk_records).sort_values(["country", "date"]).reset_index(drop=True)

        # Drop temporary cluster column
        updated_data = updated_data.drop(columns=['cluster'], errors='ignore')

        # Update global data
        data = updated_data

        # For output, return latest date risk
        latest_date = data['date'].max()
        latest_risks = data[data['date'] == latest_date][['country', 'risk_category']].to_dict('records')

        return {"current_risks": latest_risks}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ============================
# --- Regression Endpoint ---
# ============================
@app.get("/api/regression/{country}")
def fetch_regression(country: str):
    full_df, forecast_info, rmses = run_regression_and_forecast(data, country, poly_degree=2)

    if full_df is None or full_df.empty:
        raise HTTPException(status_code=404, detail=f"No data found for {country}.")

    full_df = full_df.replace([np.inf, -np.inf], np.nan).fillna(0)
    full_df["date"] = pd.to_datetime(full_df["date"]).dt.strftime("%Y-%m-%d")

    # Round numeric columns
    for col in ["linear_pred", "poly_pred", "new_cases"]:
        if col in full_df.columns:
            full_df[col] = full_df[col].astype(float).round(2)

    def safe_float(v):
        try:
            if isinstance(v, (int, float, np.number)):
                if np.isnan(v) or np.isinf(v):
                    return 0.0
                return float(v)
            return float(v)
        except Exception:
            return 0.0

    forecast_info = {k: v if "date" in k else safe_float(v) for k, v in forecast_info.items()}
    rmses = {k: safe_float(v) for k, v in rmses.items()}

    last_5_days = full_df.tail(5)[["date", "new_cases"]].to_dict("records")

    return {
        "data": full_df.to_dict("records"),
        "forecast": forecast_info,
        "rmse": rmses,
        "last_5_days": last_5_days,
    }


# ============================
# --- Classifier Endpoint ---
# ============================
@app.get("/api/classifier/{country}")
def fetch_classification(country: str):
    try:
        # Naive Bayes
        nb_forecast, nb_accuracy = run_naive_bayes(data, country)
        if not nb_forecast:
            raise HTTPException(status_code=404, detail=f"Not enough data for Naive Bayes for {country}.")
        nb_predicted_risk = max(nb_forecast, key=nb_forecast.get)
        nb_confidence = nb_forecast[nb_predicted_risk]

        # Decision Tree
        dt_result = run_decision_tree(data, country)
        if dt_result is None:
            raise HTTPException(status_code=404, detail=f"Not enough data for Decision Tree for {country}.")

        return {
            "country": country,
            "naive_bayes": {
                "model_name": "Gaussian Naive Bayes",
                "predicted_risk": nb_predicted_risk,
                "confidence": nb_confidence,
                "risk_probabilities": nb_forecast,
                "model_accuracy": nb_accuracy
            },
            "decision_tree": dt_result
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
