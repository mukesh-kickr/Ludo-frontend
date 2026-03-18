import { useState } from "react";
import { signup } from "../api/auth";

export default function Signup({ onAuth }) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { token, user } = await signup(form);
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
        <h2 className="text-2xl font-bold text-white mb-6">Create Account</h2>

        {error && <p className="text-red-400 mb-3">{error}</p>}

        <input
          name="username"
          placeholder="Username"
          className="w-full mb-3 p-2 rounded bg-slate-700 text-white"
          onChange={handleChange}
          required
        />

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

        <button className="w-full bg-green-500 hover:bg-green-600 p-2 rounded font-semibold">
          Sign Up
        </button>

        <p className="text-slate-400 text-sm mt-4">
          Already have an account?{" "}
          <a href="/login" className="text-green-400">
            Login
          </a>
        </p>
      </form>
    </div>
  );
}
