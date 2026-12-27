import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await login(form);
      navigate("/");
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h1>Connexion</h1>
      {error && <p className="error">{error}</p>}
      <label>
        Email
        <input name="email" type="email" value={form.email} onChange={handleChange} required />
      </label>
      <label>
        Mot de passe
        <input name="password" type="password" value={form.password} onChange={handleChange} required />
      </label>
      <button>Se connecter</button>
      <p>Pas de compte ? <Link to="/register">Inscription</Link></p>
    </form>
  );
};

export default Login;
