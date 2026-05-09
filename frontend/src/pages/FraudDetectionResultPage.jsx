import { useLocation } from "react-router-dom";

const FraudDetectionResultPage = () => {
  const { state } = useLocation();
  if (!state) return <p className="p-4">No transaction result found.</p>;

  return (
    <div className="mx-auto max-w-xl p-4">
      <div className="rounded bg-white p-6 shadow dark:bg-slate-900">
        <h2 className="mb-3 text-2xl font-semibold">Fraud Detection Result</h2>
        <p><strong>Card Holder:</strong> {state.cardHolderName}</p>
        <p><strong>Amount:</strong> ${state.amount}</p>
        <p><strong>Probability:</strong> {(state.fraudProbability * 100).toFixed(2)}%</p>
        <p className={state.isFraud ? "text-red-500" : "text-green-600"}>
          <strong>Status:</strong> {state.isFraud ? "Fraudulent Transaction" : "Safe Transaction"}
        </p>
      </div>
    </div>
  );
};

export default FraudDetectionResultPage;
