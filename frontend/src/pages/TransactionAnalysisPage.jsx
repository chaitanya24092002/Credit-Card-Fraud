import { useState } from "react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const TransactionAnalysisPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    cardHolderName: "",
    cardNumber: "",
    amount: "",
    location: "",
    deviceType: "mobile",
    transactionType: "online"
  });
  const [csvFile, setCsvFile] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    const { data } = await api.post("/predict-fraud", form);
    navigate("/result", { state: data.transaction });
  };

  const uploadCSV = async () => {
    if (!csvFile) return toast.error("Please choose a CSV file.");
    const fd = new FormData();
    fd.append("file", csvFile);
    await api.post("/upload-csv", fd);
    toast.success("CSV analyzed successfully");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 p-4">
      <h2 className="text-2xl font-semibold">Transaction Analysis</h2>
      <form onSubmit={submit} className="space-y-3 rounded bg-white p-5 shadow dark:bg-slate-900">
        {Object.keys(form).map((key) => (
          <input
            key={key}
            className="w-full rounded border p-2"
            placeholder={key}
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            required
          />
        ))}
        <button className="rounded bg-blue-600 px-4 py-2 text-white">Analyze Transaction</button>
      </form>
      <div className="rounded bg-white p-5 shadow dark:bg-slate-900">
        <h3 className="mb-2 font-semibold">Upload CSV</h3>
        <input type="file" accept=".csv" onChange={(e) => setCsvFile(e.target.files[0])} />
        <button className="ml-2 rounded bg-emerald-600 px-4 py-2 text-white" onClick={uploadCSV}>
          Upload & Analyze
        </button>
      </div>
    </div>
  );
};

export default TransactionAnalysisPage;
