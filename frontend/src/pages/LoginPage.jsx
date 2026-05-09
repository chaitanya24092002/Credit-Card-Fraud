import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import LoadingSpinner from "../components/LoadingSpinner";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(form);
      toast.success("Login successful");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h2 className="mb-4 text-2xl font-semibold">Login</h2>
      <form className="space-y-3 rounded bg-white p-6 shadow dark:bg-slate-900" onSubmit={submit}>
        <input
          className="w-full rounded border p-2"
          placeholder="Email"
          type="email"
          required
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          className="w-full rounded border p-2"
          placeholder="Password"
          type="password"
          required
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <button className="w-full rounded bg-blue-600 py-2 text-white">Login</button>
      </form>
      {loading && <LoadingSpinner />}
    </div>
  );
};

export default LoginPage;
