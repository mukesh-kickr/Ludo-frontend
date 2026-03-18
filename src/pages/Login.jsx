import { useState } from "react";
import { login } from "../api/auth";

export default function Login({ onAuth }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { token, user } = await login(form);
      console.log(user)
      localStorage.setItem("token", token);
      localStorage.setItem("userId", user.id);
      onAuth(token, user.id);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <form
        onSubmit={handleSubmit}
        className="bg-slate-800 p-8 rounded-xl w-96 border border-slate-700"
      >
        <h2 className="text-2xl font-bold text-white mb-6">Login</h2>

        {error && <p className="text-red-400 mb-3">{error}</p>}

        <input
          name="email"
          type="email"
          placeholder="Email"
          className="w-full mb-3 p-2 rounded bg-slate-700 text-white"
          onChange={handleChange}
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          className="w-full mb-4 p-2 rounded bg-slate-700 text-white"
          onChange={handleChange}
          required
        />

        <button className="w-full bg-blue-500 hover:bg-blue-600 p-2 rounded font-semibold">
          Login
        </button>

        <p className="text-slate-400 text-sm mt-4">
          No account?{" "}
          <a href="/signup" className="text-blue-400">
            Sign up
          </a>
        </p>
      </form>
    </div>
  );
}
