import { useStore } from "../../store/store"

const Regression = () => {
  const { regression } = useStore()
  return (
     <section id="next-day-prediction" className="w-full my-6 flex justify-center">
        <div className="p-6 max-w-3xl w-full">
            <h2 className="text-2xl font-bold mb-4 text-center bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500">
                Next Day Prediction
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-neutral-800/20 rounded-xl border border-cyan-400/20 hover:border-cyan-400/40 transition-all duration-300">
                    <h3 className="text-cyan-400 font-semibold mb-2">Linear Regression</h3>
                    <p className="text-gray-300 text-sm">
                        Predicted Cases: <span className="font-bold text-white">{Math.floor(regression!.linear_pred)}</span>
                    </p>
                    <p className="text-gray-300 text-sm">
                        RMSE: <span className="font-bold text-white">{regression!.linear_rmse.toFixed(1)}</span>
                    </p>
                </div>
                <div className="p-4 bg-neutral-800/20 rounded-xl border border-orange-400/20 hover:border-orange-400/40 transition-all duration-300">
                    <h3 className="text-orange-400 font-semibold mb-2">Polynomial Regression</h3>
                        <p className="text-gray-300 text-sm">
                            Predicted Cases: <span className="font-bold text-white">{Math.floor(regression!.poly_pred)}</span>
                        </p>
                        <p className="text-gray-300 text-sm">
                            RMSE: <span className="font-bold text-white">{regression!.poly_rmse.toFixed(1)}</span>
                        </p>
                </div>
            </div>
            <div className="mt-4 text-center text-gray-400 text-sm">
                Forecast Date: <span className="font-semibold text-white">{regression!.date}</span>
            </div>
        </div>
    </section>
  )
}

export default Regression