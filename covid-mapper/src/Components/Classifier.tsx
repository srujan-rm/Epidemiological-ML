import { useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LabelList
} from "recharts";
import { useStore } from "../../store/store";

const COLORS = ["#10b981", "#facc15", "#ef4444"]; // Low, Medium, High

const Classifier = () => {
  const { naive, decisionTree } = useStore();

  // Naive Bayes risk probabilities
  const riskData = useMemo(() => {
    if (!naive) return [];
    return [
      { name: "Low", value: naive.risk_probabilities.low ?? 0 },
      { name: "Medium", value: naive.risk_probabilities.medium ?? 0 },
      { name: "High", value: naive.risk_probabilities.high ?? 0 },
    ];
  }, [naive]);

  // Decision Tree feature importance
  const featureData = useMemo(() => {
    if (!decisionTree) return [];
    const fi = decisionTree.feature_importances;
    return [
      { feature: "New Cases", importance: Number((fi.new_cases_smoothed * 100).toFixed(2)) },
      { feature: "Reproduction Rate", importance: Number((fi.reproduction_rate * 100).toFixed(2)) },
      { feature: "ICU Patients", importance: Number((fi.icu_patients * 100).toFixed(2)) },
      { feature: "Hospital Patients", importance: Number((fi.hosp_patients * 100).toFixed(2)) },
      { feature: "Vaccinations / 100", importance: Number((fi.total_vaccinations_per_hundred * 100).toFixed(2)) },
    ];
  }, [decisionTree]);

  // Download decision path + scaler info as a pretty-printed text file
  const handleViewTreeAndScaler = () => {
    if (!decisionTree) return;
    const content = `
Decision Path:

${decisionTree.decision_path ?? "No decision path available."}
    `;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative w-full rounded-2xl bg-neutral-800/20 p-6 shadow-md max-w-5xl border border-emerald-400/20 hover:border-emerald-400/40 transition-all duration-300 mx-auto">
      <h1 className="text-xl md:text-2xl font-semibold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
        Risk Prediction and Assessment
      </h1>

      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Naive Bayes Panel */}
        <div className="rounded-2xl border border-emerald-400/20 flex flex-col items-center p-4">
          <h2 className="mt-2 text-lg md:text-xl font-semibold text-center mb-4 bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-green-300">
            Naive Bayes Prediction
          </h2>

          <div className="w-full h-48 mb-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  dataKey="value"
                  nameKey="name"
                  paddingAngle={4}
                  cornerRadius={6}
                  animationDuration={800}
                >
                  {riskData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index]} stroke="#0f172a" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string) => [`${value.toFixed(2)}%`, `${name} Risk`]}
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    borderRadius: "10px",
                    border: "1px solid #334155",
                    color: "#f8fafc",
                    fontSize: "0.85rem",
                    padding: "10px 14px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                  }}
                  itemStyle={{ color: "#fff" }}
                  cursor={{ fill: "rgba(255,255,255,0.05)" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="text-sm text-gray-200 text-center space-y-1">
            {riskData.map((entry, index) => (
              <div key={entry.name} className="flex flex-row gap-2 items-center w-full justify-center">
                <div className="w-3 h-3 drop-shadow-2xl rounded-full" style={{ backgroundColor: COLORS[index] }} />
                <p>{entry.name} Risk: {entry.value}%</p>
              </div>
            ))}
          </div>

          <div className="w-1/2 h-[0.5px] mt-4 bg-neutral-700/60 shadow shadow-emerald-400/20 rounded-2xl" />
          <div className="text-xs mt-4 tracking-wide leading-snug text-center">
            <p>Prediction: {naive?.predicted_risk}</p>
            <p>Confidence: {Number((naive?.predicted_confidence ?? 0 * 100).toFixed(2))}%</p>
            <p>Accuracy: {Number((naive?.model_accuracy ?? 0 * 100).toFixed(2))}%</p>
          </div>
        </div>

        {/* Decision Tree Panel */}
        <div className="rounded-2xl border border-cyan-400/20 flex flex-col items-center p-4">
          <h2 className="mt-2 text-lg md:text-xl font-semibold text-center mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-300">
            Decision Tree Classification
          </h2>

          <h3 className="text-md font-semibold text-center text-gray-200 mb-2">
            Feature Importance
          </h3>

          {/* Feature Importance Bar Chart */}
          <div className="w-full h-56 ">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={featureData}
                layout="vertical"
                margin={{ top: 5, right: 50, left: -40, bottom: 5 }}
                barCategoryGap="25%"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" stroke="#f8fafc" tick={{ fontSize: 10 }} unit="%" />
                <YAxis
                  type="category"
                  dataKey="feature"
                  stroke="#f8fafc"
                  tick={{ fontSize: 10 }}
                  width={140}
                />
                <Tooltip
                  formatter={(value: number) => `${value.toFixed(2)}%`}
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    borderRadius: "10px",
                    border: "1px solid #334155",
                    color: "#f8fafc",
                    fontSize: "0.75rem",
                    padding: "8px 12px",
                  }}
                  cursor={{ fill: "rgba(255,255,255,0.05)" }}
                />
              <Bar dataKey="importance" fill="#22d3ee" radius={[6, 6, 6, 6]}>
                <LabelList
                  dataKey="importance"
                  position="right"
                  formatter={(label) =>
                    typeof label === "number" ? `${label.toFixed(2)}%` : label
                  }
                  style={{ fontSize: 10, fill: "#f8fafc" }}
                />
              </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <button
            className="cursor-pointer mt-1 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg shadow-md transition-all duration-200"
            onClick={handleViewTreeAndScaler}
          >
            View Decision Tree
          </button>
          {/* Prediction / Accuracy / Confidence */}
          <div className="w-1/2 h-[0.5px] mt-4 bg-neutral-700/60 shadow shadow-emerald-400/20 rounded-2xl" />
          <div className="text-xs mt-2 tracking-wide leading-snug text-center text-gray-200">
            <p>Prediction: {decisionTree?.predicted_risk}</p>
            <p>Confidence: {Number((decisionTree?.confidence ?? 0) * 100).toFixed(2)}%</p>
            <p>Accuracy: {Number((decisionTree?.model_accuracy ?? 0) * 100).toFixed(2)}%</p>
          </div>

          {/* Button to view decision path + scaler info */}
        </div>

      </div>
    </div>
  );
};

export default Classifier;
