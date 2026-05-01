import { useCallback, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useauth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const emailRef = useRef(null);
  const [form, setForm] = useState({ email: "student@lms.mn", password: "student123" });
  const [error, setError] = useState("");

  const handleChange = useCallback((event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      emailRef.current?.focus();
    }
  };

  return (
    <div className="auth-shell">
      <form className="auth-panel" onSubmit={handleLogin}>
        <p className="eyebrow">React шалгалт</p>
        <h1>LMS нэвтрэх</h1>
        <label>
          Имэйл
          <input ref={emailRef} name="email" value={form.email} onChange={handleChange} />
        </label>
        <label>
          Нууц үг
          <input name="password" type="password" value={form.password} onChange={handleChange} />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="button primary">Нэвтрэх</button>
        <p className="muted">
          Бүртгэлгүй юу? <Link to="/register">Бүртгүүлэх</Link>
        </p>
        <p className="hint">admin@lms.mn/admin123, teacher@lms.mn/teacher123</p>
      </form>
    </div>
  );
}
