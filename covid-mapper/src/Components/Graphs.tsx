import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useStore, type PastDay } from "../../store/store";

const DarkModeGraph = () => {
  const { allData } = useStore();

  // --- Clean data: remove negatives ---
  const cleanedData = allData.map((d) => ({
    ...d,
    new_cases: Math.max(0, d.new_cases),
    linear_pred: Math.max(0, d.linear_pred ?? 0),
    poly_pred: Math.max(0, d.poly_pred ?? 0),
  }));

  // Function to generate ticks every 6 months
  const getSixMonthTicks = (data: PastDay[]) => {
    if (!data.length) return [];

    const ticks: string[] = [];
    let lastTick = new Date(data[0].date);

    for (let i = 0; i < data.length; i++) {
      const current = new Date(data[i].date);
      const monthsDiff =
        (current.getFullYear() - lastTick.getFullYear()) * 12 +
        (current.getMonth() - lastTick.getMonth());

      if (monthsDiff >= 6) {
        ticks.push(data[i].date);
        lastTick = current;
      }
    }

    if (!ticks.includes(data[0].date)) ticks.unshift(data[0].date);
    if (!ticks.includes(data[data.length - 1].date))
      ticks.push(data[data.length - 1].date);

    return ticks;
  };

  const ticks = getSixMonthTicks(cleanedData);

  if (!cleanedData || cleanedData.length === 0) {
    return (
      <div className="text-gray-400 text-sm text-center">
        Historical data is not available.
      </div>
    );
  }

  return (
    <>
      <h3 className="text-xl font-semibold text-gray-200 mb-2">
        Historical Cases
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={cleanedData}
          margin={{ top: 20, right: 30, left: 20, bottom: 70 }}
        >
          <CartesianGrid stroke="#444" strokeDasharray="3 3" />

          <XAxis
            dataKey="date"
            stroke="#ccc"
            ticks={ticks}
            tick={{ fontSize: 11, fill: "#ccc" }}
            angle={-30}
            textAnchor="end"
            interval={0}
            label={{
              value: "Days",
              position: "insideBottom",
              offset: -40,
              fill: "#e5e7eb",
              fontSize: 15,
              fontWeight: 600,
            }}
          />

          <YAxis
            stroke="#ccc"
            tick={{ fontSize: 11, fill: "#ccc" }}
            width={65}
            label={{
              value: "Cases",
              angle: -90,
              position: "insideLeft",
              fill: "#e5e7eb",
              fontSize: 15,
              fontWeight: 600,
              dy: 20,
            }}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#222",
              borderRadius: "8px",
              border: "none",
            }}
            itemStyle={{ color: "#fff" }}
          />

          <Legend
            verticalAlign="top"
            height={36}
            wrapperStyle={{ color: "#e5e7eb" }}
          />

          <Line
            type="monotone"
            dataKey="new_cases"
            stroke="#4ade80"
            strokeWidth={2}
            dot={false}
            name="Actual Cases"
            activeDot={{
              r: 5,
              stroke: "#4ade80",
              strokeWidth: 2,
              fill: "#222",
            }}
          />

          <Line
            type="monotone"
            dataKey="linear_pred"
            stroke="#60a5fa"
            strokeWidth={2}
            dot={false}
            name="Linear Regression"
          />

          <Line
            type="monotone"
            dataKey="poly_pred"
            stroke="#f97316"
            strokeWidth={2}
            dot={false}
            name="Polynomial Regression"
          />
        </LineChart>
      </ResponsiveContainer>
    </>
  );
};

export default DarkModeGraph;
