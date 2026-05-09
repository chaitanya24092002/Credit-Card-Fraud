import { useEffect, useMemo, useState } from "react";
import { Pie, PieChart, ResponsiveContainer, Tooltip, Cell, BarChart, XAxis, YAxis, Bar } from "recharts";
import api from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";

const UserDashboard = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    api.get("/transactions?limit=50")
      .then((res) => setData(res.data.transactions))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const fraud = data.filter((tx) => tx.isFraud).length;
    return { total: data.length, fraud, safe: data.length - fraud };
  }, [data]);

  const filtered = data.filter((tx) =>
    `${tx.cardHolderName} ${tx.location} ${tx.transactionType}`.toLowerCase().includes(search.toLowerCase())
  );
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

  const downloadReport = async () => {
    const response = await api.get("/download-report", { responseType: "blob" });
    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = "fraud-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 p-4">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded bg-white p-4 shadow dark:bg-slate-900">Total: {stats.total}</div>
        <div className="rounded bg-white p-4 shadow dark:bg-slate-900">Fraud: {stats.fraud}</div>
        <div className="rounded bg-white p-4 shadow dark:bg-slate-900">Safe: {stats.safe}</div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-64 rounded bg-white p-4 shadow dark:bg-slate-900">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={[{ name: "Fraud", value: stats.fraud }, { name: "Safe", value: stats.safe }]} dataKey="value">
                <Cell fill="#ef4444" />
                <Cell fill="#22c55e" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="h-64 rounded bg-white p-4 shadow dark:bg-slate-900">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.slice(0, 8)}>
              <XAxis dataKey="transactionType" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="amount" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <input
        className="w-full rounded border p-2"
        placeholder="Search transactions..."
        onChange={(e) => setSearch(e.target.value)}
      />
      <button className="rounded bg-indigo-600 px-4 py-2 text-white" onClick={downloadReport}>
        Download Fraud Report
      </button>
      <div className="overflow-x-auto rounded bg-white shadow dark:bg-slate-900">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="p-2 text-left">Name</th><th className="p-2 text-left">Amount</th><th className="p-2 text-left">Location</th><th className="p-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((tx) => (
              <tr key={tx._id} className="border-b">
                <td className="p-2">{tx.cardHolderName}</td>
                <td className="p-2">${tx.amount}</td>
                <td className="p-2">{tx.location}</td>
                <td className={`p-2 ${tx.isFraud ? "text-red-500" : "text-green-600"}`}>
                  {tx.isFraud ? "Fraud" : "Safe"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2">
        <button className="rounded border px-3 py-1" disabled={page === 1} onClick={() => setPage(page - 1)}>
          Prev
        </button>
        <span className="px-2 py-1">Page {page} / {totalPages}</span>
        <button
          className="rounded border px-3 py-1"
          disabled={page >= totalPages}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default UserDashboard;
