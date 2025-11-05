import { useEffect, useState } from "react";
import { useStore } from "../../store/store";
import Graphs from "../Components/Graphs";
import PastFive from "../Components/PastFive";
import EpiMap from "../Components/WorldMapSelector";
import { ThreeDot } from "react-loading-indicators";
import Regression from "../Components/Regression";
import Classifier from "../Components/Classifier";
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const faqData = [
  {
    question: "Is this project ready to map risks in real time?",
    answer:
      "Not yet — The system currently works on batch-processed data rather than live-fed data. It uses the available datasets from global COVID-19 repositories to compute risk zones and generate predictions. Real-time mapping would require continuous data supply from live APIs which can be possible extensions of this architecture.",
    color: "#10b981",
  },
  {
    question: "Why is the Naïve Bayes model accuracy low?",
    answer:
      "Naïve Bayes assumes feature independence, meaning it treats all of its variables (like new cases, ICU patients, vaccinations, etc) as statistically unrelated which is not entirely true in epidemiological data. Real-world factors are highly correlated. Despite all this, Naïve Bayes is still valuable for its probabilistic insights and interpretability in risk classification.",
    color: "#06b6d4",
  },
  {
    question: "Why is the RMSE of the regression models used high?",
    answer:
      "The Linear and Polynomial (degree 2) regression models used in this project are relatively simple models. If the underlying trend is highly chaotic or non-linear, RMSE is naturally high. COVID-19 case counts can fluctuate sharply due to outbreaks, reporting delays, lockdowns and vaccination drives. These spikes do not follow a linear or a polynomial model and thus lead to an increased RMSE.",
    color: "#60a5fa",
  },
  {
    question: "Can these models be generalized to other diseases?",
    answer:
      "Yes — the architecture is disease-agnostic. With the relevant input variables, it can be adapted to other diseases like influenze, dengue or emerging varieties by retraining on that dataset.",
    color: "#10b981",
  },
  {
    question: "Why are the features scaled before training the models?",
    answer:
      "Feature scaling is applied to normalize the different variables so that they contribute equally to the model. These features initially have vastly different scales. Without scaling, features with larger numeric ranges dominate the model's calculations. ",
    color: "#60a5fa",
  },
];

const Landing = () => {
  const { selectedCountry, setPastDays, setAllData, setRegression, setNaive, setDecisionTree, setRiskLevels } = useStore()
  const [loading, setLoading] = useState<boolean>(false)
  const [mapLoad, setMapLoad] = useState<boolean>(false)
  const [dataAvailable, setAvailability] = useState<boolean>(false)
  const [mapAvailable, setMapAvailability] = useState<boolean>(false)
  useEffect(() => {
  (async function fetchCurrentRisks() {
    try {
      setMapLoad(true)
      const response = await fetch("http://127.0.0.1:8000/api/current-risk")
      if (!response.ok) throw new Error("Failed to fetch current risks.")
      const data = await response.json()
      
      // Transform into { country: risk } mapping
      const riskMap: Record<string, string> = {};
      data.current_risks.forEach((item: { country: string, risk_category: string }) => {
        riskMap[item.country] = item.risk_category;
      });

      setRiskLevels(riskMap)
      setMapAvailability(true)
    } catch {
      setRiskLevels({})
      setMapAvailability(false)
    } finally {
      setMapLoad(false)
    }
  })()
}, [])
  useEffect(() => {
    if (!selectedCountry) {
      return;
    }
    (async function regressionStats() {
      try {
        setLoading(true)
        const [regressionResponse, classifierResponse] = await Promise.all([
          fetch(`http://127.0.0.1:8000/api/regression/${selectedCountry}`),
          fetch(`http://127.0.0.1:8000/api/classifier/${selectedCountry}`)
        ])
        if (!regressionResponse.ok) {
          throw new Error("Failed to fetch regression data.")
        }
        if (!classifierResponse.ok) {
          throw new Error("Failed to fetch classifier data.")
        }
        const regressionObj = await regressionResponse.json()
        const classifierObj = await classifierResponse.json()
        setPastDays(regressionObj.last_5_days)
        setAllData(regressionObj.data)
        setRegression({
          date: regressionObj.forecast.forecast_date,
          linear_pred: regressionObj.forecast.linear_forecast,
          poly_pred: regressionObj.forecast.poly_forecast,
          linear_rmse: regressionObj.rmse.linear_rmse,
          poly_rmse: regressionObj.rmse.poly_rmse
        })
        setNaive(
          {
            country: selectedCountry,
            model_accuracy: classifierObj.naive_bayes.model_accuracy,
            risk_probabilities: {
              low: (classifierObj.naive_bayes.risk_probabilities["Low"]) ? Number((classifierObj.naive_bayes.risk_probabilities["Low"] * 100).toFixed(2)) : 0,
              medium: (classifierObj.naive_bayes.risk_probabilities["Medium"]) ? Number((classifierObj.naive_bayes.risk_probabilities["Medium"] * 100).toFixed(2)) : 0,
              high: (classifierObj.naive_bayes.risk_probabilities["High"]) ? Number((classifierObj.naive_bayes.risk_probabilities["High"] * 100).toFixed(2)) : 0,
            },
            predicted_risk: classifierObj.naive_bayes.predicted_risk,
            predicted_confidence: classifierObj.naive_bayes.confidence
          }
        )
        setDecisionTree(
          {
              model_accuracy: classifierObj.decision_tree.model_accuracy,
              predicted_risk: classifierObj.decision_tree.predicted_risk,
              confidence: classifierObj.decision_tree.confidence,
              feature_importances: {
                new_cases_smoothed: classifierObj.decision_tree.feature_importances.new_cases_smoothed_lag1,
                reproduction_rate: classifierObj.decision_tree.feature_importances.reproduction_rate_lag1,
                icu_patients: classifierObj.decision_tree.feature_importances.icu_patients_lag1, 
                hosp_patients: classifierObj.decision_tree.feature_importances.hosp_patients_lag1,
                total_vaccinations_per_hundred: classifierObj.decision_tree.feature_importances.total_vaccinations_per_hundred_lag1
              },
              decision_path: classifierObj.decision_tree.decision_path,
              scaler_info: classifierObj.decision_tree.scaler_info,
          }
        )
        setAvailability(true)
      } catch {
        setAvailability(false)
        setPastDays([])
        setAllData([])
        setRegression(null)
        setNaive(null)
        setDecisionTree(null)
      } finally {
        setLoading(false)      
      }
    })()
  }, [selectedCountry])

  return (
    <div className="select-none relative min-h-screen w-full bg-neutral-900 text-gray-200 overflow-hidden">
      {/* Background Design */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0d0d0d] via-[#0a0f1a] to-[#001f24] opacity-95" />
      <div className="absolute -top-40 -left-20 w-96 h-96 bg-emerald-500/25 blur-[120px] rounded-full" />
      <div className="absolute top-1/3 right-0 w-[28rem] h-[28rem] bg-cyan-500/20 blur-[160px] rounded-full" />
      <div className="absolute -bottom-40 left-1/4 w-80 h-80 bg-blue-400/15 blur-[130px] rounded-full" />

      {/* Hero Section */}
      <section
        id="hero"
        className="relative min-h-screen flex flex-col justify-center items-center text-center"
      >
        <h1 className="mb-1 p-2 text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500">
          Epidemiological ML
        </h1>
        <p className="text-gray-400 mb-1 text-sm tracking-wide leading-relaxed">AI meets Epidemiology — forecasting disease dynamics with data-driven intelligence.</p>
        <p className="max-w-4xl tracking-wide font-light leading-relaxed">An intelligent system for <span className="text-emerald-400 font-semibold">predicting</span> and <span className="text-cyan-400 font-semibold">mapping disease spread</span> using real-world data and machine learning.</p>
        <p className="max-w-4xl tracking-wide font-light leading-relaxed">Built on insights from <span className="text-emerald-300 font-semibold">COVID-19 analytics</span> as a case study to understand patterns and assess <span className="text-cyan-300 font-medium">regional risks.</span></p>
        <nav className="flex flex-row gap-4 justify-center my-6">
          <a href="#predict" className="cursor-pointer hover:bg-emerald-500/30 transition-all rounded-xl border-1 p-2 text-sm bg-emerald-500/20 border-emerald-500/40 px-5 py-2">Try Prediction</a>
          <a href="#overview" className="cursor-pointer hover:bg-cyan-500/20 transition-all rounded-xl border-1 p-2 text-sm px-5 py-2 border-cyan-500/40">Learn More</a>
        </nav>
        <div className="mt-6 grid grid-cols-3 gap-6">
          <div className="flex flex-col items-center justify-center">
            <p className="text-3xl font-bold text-emerald-400">80%+</p>
            <p className="text-gray-400 text-sm mt-2">Model Accuracy</p>
          </div>
          <div className="flex flex-col items-center justify-center">
            <p className="text-3xl font-bold text-cyan-400">120+</p>
            <p className="text-gray-400 text-sm mt-2">Countries Analyzed</p>
          </div>
          <div className="flex flex-col items-center justify-center">
            <p className="text-3xl font-bold text-blue-400">5</p>
            <p className="text-gray-400 text-sm mt-2">Models Integrated</p>
          </div>
        </div>
      </section>

      {/* Overview Section */}
      <section
        id="overview"
        className="relative min-h-screen w-full px-6 py-16 flex items-center justify-center"
      >
        <div className="bg-neutral-800/45 backdrop-blur-sm p-6 rounded-2xl max-w-4xl">
          <h1 className="mb-3 text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
            Overview
          </h1>
          <p className="leading-relaxed tracking-wide">
            This project is designed to predict infectious disease spread and assess regional risk levels.
            Using real COVID-19 data as an example, the system integrates{" "}
            <span className="text-emerald-400 font-semibold">regression</span> for forecasting new cases,{" "}
            <span className="text-cyan-400 font-semibold">clustering</span> for risk zone identification, and{" "}
            <span className="text-emerald-300 font-semibold">Naïve Bayes</span> for probabilistic risk assessment.
          </p>

          {/* Process Flow */}
          <div className="mt-6 flex flex-col md:flex-row justify-around items-center text-center text-gray-400">
            <div className="p-2">
              <h3 className="text-emerald-400 font-semibold">Data</h3>
              <p className="text-xs">COVID-19 regional case data</p>
            </div>
            <span className="text-gray-400 text-2xl">→</span>
            <div className="p-2">
              <h3 className="text-cyan-400 font-semibold">Models</h3>
              <p className="text-xs">Regression · K-Means · Naïve Bayes</p>
            </div>
            <span className="text-gray-400 text-2xl">→</span>
            <div className="p-2">
              <h3 className="text-blue-400 font-semibold">Outputs</h3>
              <p className="text-xs">Predictions · Risk Maps · Insights</p>
            </div>
          </div>

          {/* Key Features */}
          <div className="mt-8 grid md:grid-cols-3 gap-6 text-sm text-gray-300">
            <div className="p-4 bg-neutral-800/60 rounded-xl border border-emerald-400/30 hover:border-emerald-400 hover:scale-105 transition-all duration-200 cursor-pointer group">
              <h4 className="font-semibold text-emerald-400/60 mb-2 group-hover:text-emerald-400 transition-all duration-200">Predictive Analytics</h4>
              <p className="text-gray-400 group-hover:text-white transition-all duration-200">
                Estimate daily and cumulative case counts using regression-based forecasting models.
              </p>
            </div>
            <div className="hover:scale-105 transition-all duration-200 cursor-pointer p-4 bg-neutral-800/60 rounded-xl border border-cyan-400/30 group hover:border-cyan-400">
              <h4 className="font-semibold text-cyan-400/60 mb-2 group-hover:text-cyan-400 transition-all duration-200">Risk Clustering</h4>
              <p className="text-gray-400 group-hover:text-white transition-all duration-200">
                Automatically group regions into low, medium, and high risk zones using K-Means clustering.
              </p>
            </div>
            <div className="hover:scale-105 transition-all duration-200 cursor-pointer p-4 bg-neutral-800/60 rounded-xl border border-blue-400/30 group hover:border-blue-400">
              <h4 className="font-semibold text-blue-400/60 mb-2 group-hover:text-blue-400 transition-all duration-200">Probabilistic Assessment</h4>
              <p className="text-gray-400 group-hover:text-white transition-all duration-200">
                Evaluate disease spread likelihoods through Naïve Bayes inference and probability mapping.
              </p>
            </div>
          </div>

          {/* Why It Matters */}
          <p className="mt-6 text-gray-400 text-sm leading-relaxed">
            In the face of evolving health crises, predictive epidemiology enables proactive responses.
            By combining AI, statistics, and real-world data, this framework highlights how technology can
            inform public health policy and improve preparedness.
          </p>

          {/* Teaser for next sections */}
          <p className="mt-4 text-xs text-gray-500 italic">
            Next, explore how our <span className="text-emerald-400">Predictive Models</span> forecast daily
            case counts and how the <span className="text-cyan-400">Assessment Engine</span> visualizes
            zone-wise risks.
          </p>
        </div>
      </section>

      {/* Predict Section */}
      <section id="predict" className="min-h-screen">
        {mapLoad ? (
            <div className="relative flex flex-col items-center justify-center mx-auto px-6 py-10 my-16 bg-neutral-800/45 backdrop-blur-sm rounded-2xl max-w-5xl">
                    <ThreeDot color="#32cd32" size="medium" />
                    <p className="mt-3 text-gray-400 text-sm">Loading map data...</p>
                  </div>
          ) : mapAvailable ? (
            <EpiMap />
          ) : (
            <div className="relative flex flex-col items-center justify-center mx-auto px-6 py-10 my-16 bg-neutral-800/45 backdrop-blur-sm rounded-2xl max-w-5xl">

                    <p className="mt-1 text-gray-400 text-sm">Risk map is not available.</p>
                  </div>
          )}

        { mapAvailable && selectedCountry && (
          <div className="flex flex-col items-center justify-center p-6 bg-neutral-800/45 backdrop-blur-sm rounded-2xl shadow-md w-full max-w-4xl mx-auto">
            {
              loading ? (
                <>
                  <ThreeDot color="#32cd32" size="medium" />
                  <p className="mt-3 text-gray-400 text-sm">Loading statistics...</p>
                </>
              ) : (
                dataAvailable ? (
                  <>
                  <Graphs/>
                  <PastFive/>
                  <Regression/>
                  <Classifier/>
                </>  
              ) : (
                <p className="text-gray-400 text-sm">
                  Data is not available for <span className="text-emerald-400 font-semibold">{selectedCountry}</span>
                </p>
                )
                
              )
            }
          </div>
        ) }
      </section>
      <section
        id="faq"
        className="min-h-screen w-full px-6 py-16 flex items-center justify-center"
      >
        <div className="bg-neutral-800/45 backdrop-blur-sm p-6 rounded-2xl max-w-4xl">
          <h1 className="mb-6 text-3xl text-left font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
            Frequently Asked Questions
          </h1>

          <div className="space-y-4">
            {faqData.map((item, index) => (
              <Accordion
                key={index}
                sx={{
                  backgroundColor: "rgba(23, 23, 23, 0.65)",
                  color: "#e5e7eb",
                  borderRadius: "1rem",
                  boxShadow: "none",
                  "&:before": { display: "none" },
                  backdropFilter: "blur(10px)",
                  "&:hover": { backgroundColor: "rgba(30, 30, 30, 0.75)" },
                }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: item.color }} />}>
                  <Typography sx={{ fontWeight: 500 }}>
                    {item.question}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ color: "#9ca3af" }}>
                  {item.answer}
                </AccordionDetails>
              </Accordion>
            ))}
          </div>
        </div>
      </section>
      <footer className="w-full bg-neutral-800/50 backdrop-blur-md p-6 mt-12 flex flex-col md:flex-row items-center justify-between rounded-t-3xl max-w-7xl mx-auto text-gray-400">
        <p className="text-sm text-center md:text-left">
          Developed by <span className="text-emerald-400 font-semibold">Srujan R Mayya</span> & <span className="text-cyan-400 font-semibold">Mayank Pavuskar</span>
        </p>
        <p className="text-sm text-center md:text-right mt-2 md:mt-0">
          Built with <span className="text-emerald-400 font-semibold">React</span>, <span className="text-cyan-400 font-semibold">Tailwind CSS</span>, <span className="text-emerald-400 font-semibold">FastAPI</span> & <span className="text-cyan-400 font-semibold">Scikit-Learn</span>
        </p>
      </footer>
    </div>
  );
};

export default Landing;
