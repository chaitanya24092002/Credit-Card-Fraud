import { Link } from "react-router-dom";

const HomePage = () => (
  <div className="mx-auto max-w-4xl px-4 py-16 text-center">
    <h1 className="mb-4 text-4xl font-bold text-slate-800 dark:text-white">SecurePay AI</h1>
    <p className="mb-8 text-slate-600 dark:text-slate-300">
      Detect fraudulent transactions with real-time machine learning insights.
    </p>
    <div className="flex justify-center gap-4">
      <Link className="rounded bg-blue-600 px-5 py-2 text-white" to="/signup">
        Get Started
      </Link>
      <Link className="rounded border border-slate-400 px-5 py-2" to="/login">
        Login
      </Link>
    </div>
  </div>
);

export default HomePage;
