# 🦠 Epidemiological ML Risk Mapper

An end-to-end epidemiological intelligence system that forecasts disease spread and dynamically maps regional risk levels using machine learning.
This project uses COVID-19 data as a case study to demonstrate how AI-driven analytics can support public health decision-making.

---

## 📌 Project Overview

This project integrates data science, machine learning, and interactive visualization to build a complete epidemiological analysis pipeline.

Key objectives of the system include:

* Forecasting short-term disease trends using regression models
* Classifying regional risk levels using probabilistic and tree-based models
* Visualizing global risk distribution on an interactive world map
* Providing transparent and interpretable model outputs for analysis

The architecture is disease-agnostic and can be extended to other infectious diseases such as influenza or dengue with minimal changes to the data pipeline.

---

## 🚀 Key Features

### 🌍 Global Risk Mapping

* Interactive world map with country-wise risk classification
* Risk categories: Low, Medium, High
* Color-coded visualization driven entirely by backend ML predictions
* Click-to-select countries for deeper analysis

### 📈 Time-Series Forecasting

* Next-day new case prediction
* Models implemented:

  * Linear Regression
  * Polynomial Regression (degree 2)
* Model performance evaluated using RMSE

### 🧠 Machine Learning-Based Risk Classification

* Naïve Bayes Classifier

  * Probabilistic risk estimation
  * Confidence and accuracy reporting
* Decision Tree Classifier

  * Interpretable rule-based classification
  * Feature importance analysis
  * Exportable decision paths for transparency

### 📊 Data Analytics & Visualization

* Historical case trend visualization
* Last 5 recorded days of new cases per country
* Feature importance bar charts
* Risk probability pie charts

### 🧩 Modular and Scalable Design

* Clean separation of frontend, backend, and ML layers
* Centralized state management
* Easily extensible to real-time data pipelines and additional models

---

## 🏗️ System Architecture

Frontend (React + TypeScript)
↓
REST API (FastAPI)
↓
Machine Learning Models (Scikit-learn)
↓
COVID-19 Dataset (OWID)

---

## 🖥️ Frontend Tech Stack

* React with TypeScript
* Zustand for global state management
* Tailwind CSS for modern UI styling
* Recharts for data visualization
* React Simple Maps for world map rendering
* Material UI for UI components

### Frontend Highlights

* Fully responsive and dark-mode optimized UI
* Smooth animations and transitions
* Interactive charts and maps
* Centralized application state for predictions and analytics

---

## ⚙️ Backend Tech Stack

* FastAPI for RESTful APIs
* Pandas and NumPy for data processing
* Scikit-learn for machine learning models
* CORS-enabled backend for frontend integration

### Backend Responsibilities

* Data loading and preprocessing
* Feature engineering and scaling
* Risk clustering using K-Means
* Model training, evaluation, and inference
* Serving structured JSON responses to the frontend

---

## 🤖 Machine Learning Models

### Regression Models

* Linear Regression
* Polynomial Regression (degree 2)

Used to forecast short-term daily new case counts and evaluated using Root Mean Squared Error (RMSE).

### Risk Clustering

* K-Means clustering applied on epidemiological features
* Risk labels assigned based on cluster-wise case intensity

### Naïve Bayes Classifier

* Gaussian Naïve Bayes
* Uses lagged epidemiological features
* Outputs probabilistic risk distribution with confidence scores

### Decision Tree Classifier

* Depth-limited decision tree
* Interpretable rule-based classification
* Feature importance extraction
* Decision path export for explainability

---

## 📂 Dataset

* Source: Our World in Data (OWID)
* Time Range: 2020–2022
* Key Features:

  * New cases (smoothed)
  * Reproduction rate
  * ICU patients
  * Hospitalized patients
  * Vaccination rate per hundred

---

## 🔧 API Endpoints

* GET /api/current-risk

  * Returns latest risk classification for all countries

* GET /api/regression/{country}

  * Returns historical trends and next-day forecasts

* GET /api/classifier/{country}

  * Returns Naïve Bayes and Decision Tree predictions

---

## 🧠 Design Philosophy

* Emphasis on interpretability over black-box models
* Data-driven decision making
* Scalable and modular ML pipeline
* Clear separation of concerns across system layers

---

## 🔮 Future Enhancements

* Real-time data ingestion from live APIs
* Advanced time-series models such as LSTM or Transformers
* Support for additional diseases
* Policy simulation and alert generation
* Dockerized deployment and cloud hosting

---

## 👨‍💻 Authors

* Srujan R Mayya
* Mayank Pavuskar

---

## 🏆 Resume Highlights

* End-to-end machine learning system design
* Epidemiological modeling and forecasting
* Explainable AI and model interpretability
* Interactive data visualization
* Full-stack development with ML integration
