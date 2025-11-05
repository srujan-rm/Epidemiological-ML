from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd

from models.regression import run_regression_and_forecast

app = FastAPI(title="Project")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

try:
    full_data = pd.read_csv("data/owid-covid-data.csv", low_memory=False)
    # 2. Convert 'date' column to datetime objects
    full_data['date'] = pd.to_datetime(full_data['date'])
    # 3. Create a pre-filtered DataFrame for the years 2022-2023
    data = full_data[full_data['date'].dt.year.isin([2020, 2021])].copy()
except FileNotFoundError:
    print("Server cannot start.")
    exit()

print(run_regression_and_forecast(data, "India"))

@app.get("/")
def read_root():
    return { "activated": "yes" }

@app.get("/api/regression/{country}") 
def fetch_regression(country: str):
    response = run_regression_and_forecast(data, country, poly_degree=2)
    if "error" in response:
        return HTTPException(status_code=404, detail=response["error"])
    return({ "linear_prediction": response["linear_forecast"], "poly_prediction": response["poly_forecast"], "linear_rmse": response["linear_rmse"], "poly_rmse": response["poly_rmse"],
            "forecast_date": response["forecast_date"]})

@app.get("/api/last-5/{country}")
def fetch_tail(country: str):
    # Filter for the country and sort by date to get the latest records
    country_data = data[data['country'] == country].sort_values('date')

    # Check if there is enough data
    if len(country_data) < 5:
        raise HTTPException(
            status_code=404,
            detail=f"Not enough data for {country} to retrieve the last 5 days."
        )

    # 1. Get the last 5 rows of actual recorded data
    last_5_days = country_data.tail(5)[['date', 'new_cases']].copy()

    # 2. Clean up the data for the response
    last_5_days['new_cases'] = last_5_days['new_cases'].fillna(0).astype(int)
    last_5_days['date'] = last_5_days['date'].dt.strftime('%Y-%m-%d')

    # 3. Convert the DataFrame to a list of dictionaries and return
    return last_5_days.to_dict('records')
