import { create } from "zustand"
export interface PastDay {
    date: string,
    new_cases: number,
    linear_pred: number,
    poly_pred: number
}
export interface FeatureImportances {
    new_cases_smoothed: number,
    reproduction_rate: number,
    icu_patients: number,
    hosp_patients: number,
    total_vaccinations_per_hundred: number
}
export interface ScalerInfo {
    mean: number,
    std: number,
    latest_raw: number
}
export interface DecisionTreeStats {
    predicted_risk: "Low" | "Medium" | "High" | null,
    confidence: number | null,
    feature_importances: FeatureImportances,
    decision_path: string | null,
    model_accuracy: number | null,
    scaler_info: {
        new_cases_smoothed: ScalerInfo,
        reproduction_rate: ScalerInfo,
        icu_patients: ScalerInfo,
        hosp_patients: ScalerInfo,
        total_vaccinations_per_hundred: ScalerInfo
    }
}
export interface PredictionAndStats{
    date: string,
    linear_pred: number,
    poly_pred: number,
    linear_rmse: number,
    poly_rmse: number
}
export interface RiskCategories {
    high: number | null,
    low: number | null,
    medium: number | null,
}
export interface ProbabilityStats { 
    country: string,
    model_accuracy: number | null, 
    risk_probabilities: RiskCategories,
    predicted_risk: "Low" | "Medium" | "High" | null,
    predicted_confidence: number | null
}
export interface StoreType  {
    riskLevels: Record<string, string>;
    setRiskLevels: (levels: Record<string, string>) => void;
    regression: PredictionAndStats | null,
    setRegression: (newRegression: PredictionAndStats | null) => void,
    selectedCountry: string | null,
    setSelectedCountry: (newCountry: string | null) => void,
    pastDays: PastDay[],
    setPastDays: (newDays: PastDay[]) => void,
    allData: PastDay[],
    setAllData: (newData: PastDay[]) => void,
    naive: ProbabilityStats | null,
    setNaive: (newProbability: ProbabilityStats | null) => void,
    decisionTree: DecisionTreeStats | null,
    setDecisionTree: (newProbability: DecisionTreeStats | null) => void
}
export const useStore = create<StoreType>((set) => ({
    regression: null,
    setRegression: (newRegression) => set({ regression: newRegression }),
    selectedCountry: null,
    setSelectedCountry: (newCountry) => set({ selectedCountry: newCountry }),
    pastDays: [],
    setPastDays: (newDays) => set({ pastDays: newDays }),
    allData: [],
    setAllData: (newData) => set({ allData: newData }),
    naive: null,
    setNaive: (newProbability) => set({ naive: newProbability }),
    decisionTree: null,
    setDecisionTree: (newProbability) => set({ decisionTree: newProbability }),
    riskLevels: {},
    setRiskLevels: (levels) => set({ riskLevels: levels }),
}))