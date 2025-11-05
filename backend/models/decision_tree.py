import pandas as pd
import numpy as np
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.model_selection import train_test_split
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

def run_decision_tree(df: pd.DataFrame, country: str):
    country_col = next((c for c in ["location", "country", "Country"] if c in df.columns), None)
    if not country_col:
        raise ValueError("No country column found.")
    
    df_country = (
        df[df[country_col].str.lower() == country.lower()]
        .copy()
        .sort_values("date")
        .reset_index(drop=True)
    )
    
    if len(df_country) < 15 or 'risk_category' not in df_country.columns:
        return None

    # Prepare lagged features
    for f in FEATURES:
        df_country[f] = pd.to_numeric(df_country.get(f, 0), errors="coerce").fillna(0)
        df_country[f"{f}_lag1"] = df_country[f].shift(1).fillna(0)

    feature_cols = [f"{f}_lag1" for f in FEATURES]
    X = df_country[feature_cols]
    y = df_country["risk_category"]

    if y.nunique() < 2:
        return None

    # No scaling needed for Decision Trees
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)

    clf = DecisionTreeClassifier(max_depth=4, random_state=42)
    clf.fit(X_train, y_train)

    # Predict next day
    latest_features = X.iloc[-1:].values
    predicted_risk = clf.predict(latest_features)[0]
    confidence = float(np.max(clf.predict_proba(latest_features)[0]))

    # Accuracy
    accuracy = clf.score(X_test, y_test) if len(y_test) > 0 else 0.0

    feature_importances = dict(zip(feature_cols, clf.feature_importances_.round(3)))
    decision_path = export_text(clf, feature_names=feature_cols)

    # Info summary for transparency
    scaler_info = {
        f: {"latest_raw": float(X.iloc[-1, i])}
        for i, f in enumerate(feature_cols)
    }

    return {
        "country": country,
        "model_name": "Decision Tree Classifier",
        "predicted_risk": predicted_risk,
        "confidence": confidence,
        "model_accuracy": round(accuracy, 3),
        "feature_importances": feature_importances,
        "decision_path": decision_path,
        "scaler_info": scaler_info  # renamed but kept as a debug info holder
    }
