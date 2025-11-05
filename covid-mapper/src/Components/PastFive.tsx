import { useStore } from "../../store/store";
const PastFive = () => {
    const { selectedCountry, pastDays } = useStore()

    return (
            <div className="mt-6">
            <h2 className="text-center text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400 mb-4">
                Last 5 Days – {selectedCountry}
            </h2>

            <div className="overflow-x-auto">
                <table className="min-w-full border-collapse text-sm">
                <thead>
                    <tr className="text-emerald-400 border-b border-emerald-400/30">
                    <th className="p-3 text-left font-semibold tracking-wide">Date</th>
                    <th className="p-3 text-right font-semibold tracking-wide">New Cases</th>
                    </tr>
                </thead>
                <tbody>
                    {pastDays.map((row, idx) => (
                    <tr
                        key={idx}
                        className={`hover:bg-neutral-700/40 transition-all ${
                        idx % 2 === 0 ? "bg-neutral-800/45" : "bg-neutral-900/30"
                        }`}
                    >
                        <td className="p-3 text-gray-300">{row.date}</td>
                        <td
                        className={`p-3 text-right font-medium ${
                            row.new_cases > 10000
                            ? "text-red-400"
                            : row.new_cases > 1000
                            ? "text-yellow-400"
                            : "text-emerald-400"
                        }`}
                        >
                        {row.new_cases.toLocaleString()}
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>

            <p className="text-gray-500 text-xs text-center mt-3 italic">
                Data from OWID (2020-21) — showing most recent 5 recorded days.
            </p>

            
            </div>
        );
}

export default PastFive