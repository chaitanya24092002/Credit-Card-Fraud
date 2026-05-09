import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import api from "../services/api";

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);

  const load = async () => {
    const [statsRes, usersRes] = await Promise.all([api.get("/admin/stats"), api.get("/admin/users")]);
    setStats(statsRes.data);
    setUsers(usersRes.data.users);
  };

  useEffect(() => {
    load();
  }, []);

  const blockUser = async (id) => {
    await api.patch(`/admin/block-user/${id}`);
    toast.success("User blocked");
    load();
  };

  return (
    <div className="space-y-4 p-4">
      <h2 className="text-2xl font-semibold">Admin Dashboard</h2>
      <div className="grid gap-3 md:grid-cols-4">
        <div className="rounded bg-white p-4 shadow dark:bg-slate-900">Users: {stats.totalUsers || 0}</div>
        <div className="rounded bg-white p-4 shadow dark:bg-slate-900">Total Tx: {stats.totalTransactions || 0}</div>
        <div className="rounded bg-white p-4 shadow dark:bg-slate-900">Fraud Tx: {stats.fraudTransactions || 0}</div>
        <div className="rounded bg-white p-4 shadow dark:bg-slate-900">Safe Tx: {stats.safeTransactions || 0}</div>
      </div>
      <div className="rounded bg-white p-4 shadow dark:bg-slate-900">
        <h3 className="mb-2 font-semibold">Users</h3>
        {users.map((u) => (
          <div key={u._id} className="mb-2 flex items-center justify-between border-b pb-2">
            <span>{u.name} ({u.email}) - {u.role}</span>
            <button
              disabled={u.isBlocked}
              className="rounded bg-red-500 px-3 py-1 text-white disabled:bg-gray-400"
              onClick={() => blockUser(u._id)}
            >
              {u.isBlocked ? "Blocked" : "Block"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
