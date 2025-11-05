import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.metrics import mean_squared_error

def run_regression_and_forecast(df, country, poly_degree=2):
    # --- 1. Data Preparation ---
    df_country = df[df['country'] == country].copy()
    df_country = df_country.sort_values('date').reset_index(drop=True)

    if df_country.empty:
        return None, None, None

    # --- 2. Feature Selection ---
    features = ["total_cases", "new_cases_smoothed", "reproduction_rate", "hosp_patients", "icu_patients"]
    target = "new_cases"

    # Ensure numeric values & fill missing
    X = df_country[features].apply(pd.to_numeric, errors='coerce').ffill().fillna(0)
    y = pd.to_numeric(df_country[target], errors='coerce').fillna(0)

    # --- 3. Scale features ---
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # --- 4. Train/Test Split (sequential) ---
    indices = np.arange(len(X_scaled))
    X_train, X_test, y_train, y_test, idx_train, idx_test = train_test_split(
        X_scaled, y, indices, test_size=0.2, shuffle=False
    )

    # --- 5. Linear Regression ---
    lin_reg = LinearRegression().fit(X_train, y_train)
    y_pred_linear = np.maximum(0, lin_reg.predict(X_test))  # clip negative predictions
    rmse_linear = np.sqrt(mean_squared_error(y_test, y_pred_linear))

    # --- 6. Polynomial Regression ---
    poly = PolynomialFeatures(degree=poly_degree, include_bias=False)
    X_poly_train = poly.fit_transform(X_train)
    X_poly_test = poly.transform(X_test)
    poly_reg = LinearRegression().fit(X_poly_train, y_train)
    y_pred_poly = np.maximum(0, poly_reg.predict(X_poly_test))  # clip negative predictions
    rmse_poly = np.sqrt(mean_squared_error(y_test, y_pred_poly))

    # --- 7. Add predictions to dataframe using iloc to avoid index mismatch ---
    df_country["linear_pred"] = np.nan
    df_country["poly_pred"] = np.nan

    df_country.iloc[idx_test, df_country.columns.get_loc("linear_pred")] = y_pred_linear
    df_country.iloc[idx_test, df_country.columns.get_loc("poly_pred")] = y_pred_poly

    # --- 8. Forecast next day ---
    latest_features = X.iloc[-1:]
    latest_scaled = scaler.transform(latest_features)
    latest_poly = poly.transform(latest_scaled)

    linear_forecast = max(0, lin_reg.predict(latest_scaled)[0])
    poly_forecast = max(0, poly_reg.predict(latest_poly)[0])

    # --- 9. Forecast date ---
    next_date = pd.to_datetime(df_country["date"].max()) + pd.Timedelta(days=1)

    forecast_info = {
        "forecast_date": next_date.strftime("%Y-%m-%d"),
        "linear_forecast": linear_forecast,
        "poly_forecast": poly_forecast,
    }

    rmse_info = {
        "linear_rmse": rmse_linear,
        "poly_rmse": rmse_poly,
    }

    return df_country, forecast_info, rmse_info
