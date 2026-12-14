import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useApp } from "../context.jsx";

export default function Auth() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", address: "" });
  const [error, setError] = useState("");
  const { login } = useApp();
  const nav = useNavigate();

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (mode === "register") {
        await api("/register", { method: "POST", body: form });
      }
      const res = await api("/login", { method: "POST", body: { email: form.email, password: form.password } });
      login(res.token, res.user);
      nav("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="auth" onSubmit={submit}>
      <h2>{mode === "login" ? "Login" : "Create account"}</h2>
      {mode === "register" && (
        <>
          <input className="input" placeholder="Full name" value={form.name} onChange={set("name")} required />
          <input className="input" placeholder="Phone" value={form.phone} onChange={set("phone")} />
          <input className="input" placeholder="Delivery address" value={form.address} onChange={set("address")} />
        </>
      )}
      <input className="input" type="email" placeholder="Email" value={form.email} onChange={set("email")} required />
      <input className="input" type="password" placeholder="Password" value={form.password} onChange={set("password")} required />
      {error && <p className="error">{error}</p>}
      <button className="btn" type="submit">{mode === "login" ? "Login" : "Register"}</button>
      <p className="muted link" onClick={() => setMode(mode === "login" ? "register" : "login")}>
        {mode === "login" ? "New here? Create an account" : "Already have an account? Login"}
      </p>
    </form>
  );
}
