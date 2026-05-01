import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useauth";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });
  const [error, setError] = useState("");

  const handleChange = useCallback((event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-shell">
      <form className="auth-panel" onSubmit={handleSubmit}>
        <p className="eyebrow">Шинэ хэрэглэгч</p>
        <h1>Бүртгүүлэх</h1>
        <label>Нэр<input required name="name" value={form.name} onChange={handleChange} /></label>
        <label>Имэйл<input required type="email" name="email" value={form.email} onChange={handleChange} /></label>
        <label>Нууц үг<input required type="password" name="password" value={form.password} onChange={handleChange} /></label>
        <label>
          Роль
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="student">Сурагч</option>
            <option value="teacher">Багш</option>
          </select>
        </label>
        {error && <p className="error">{error}</p>}
        <button className="button primary">Бүртгүүлэх</button>
        <p className="muted">Бүртгэлтэй юу? <Link to="/login">Нэвтрэх</Link></p>
      </form>
    </div>
  );
}
