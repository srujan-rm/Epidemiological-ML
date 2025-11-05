import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.naive_bayes import GaussianNB
from sklearn.metrics import accuracy_score
import logging

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.DEBUG)

FEATURES = [
    "new_cases_smoothed",
    "reproduction_rate",
    "icu_patients",
    "hosp_patients",
    "total_vaccinations_per_hundred"
]

def run_naive_bayes(df: pd.DataFrame, country: str):
    """
    Train Gaussian Naive Bayes for a country using lagged features
    and date-wise risk_category.
    Returns next-day forecast probabilities and accuracy.
    """
    country_col = next((c for c in ["country", "location", "Country"] if c in df.columns), None)
    if not country_col:
        raise ValueError("No country column found.")

    df_country = df[df[country_col].str.lower() == country.lower()].sort_values("date").copy()
    if df_country.empty or 'risk_category' not in df_country.columns:
        logger.debug("No data or risk_category missing for %s", country)
        return {}, 0

    # Convert features to numeric
    for f in FEATURES:
        df_country[f] = pd.to_numeric(df_country.get(f, 0), errors="coerce").fillna(0)
        df_country[f"{f}_lag1"] = df_country[f].shift(1).fillna(0)

    X = df_country[[f"{f}_lag1" for f in FEATURES]]
    y = df_country["risk_category"]

    if y.nunique() < 2:
        logger.warning("Not enough classes for %s: %s unique values", country, y.nunique())
        return {}, 0

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    model = GaussianNB()
    model.fit(X_train_scaled, y_train)

    # Next-day prediction (last row)
    latest_scaled = scaler.transform(X.iloc[-1:].values)
    probs = model.predict_proba(latest_scaled)[0]
    forecast = {cls: round(p, 3) for cls, p in zip(model.classes_, probs)}

    accuracy = accuracy_score(y_test, model.predict(X_test_scaled)) if len(y_test) > 0 else 0
    return forecast, round(accuracy, 3)
