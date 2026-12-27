import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

const Register = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await register(form);
      navigate("/");
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h1>Inscription</h1>
      {error && <p className="error">{error}</p>}
      <label>
        Nom
        <input name="name" value={form.name} onChange={handleChange} required />
      </label>
      <label>
        Email
        <input name="email" type="email" value={form.email} onChange={handleChange} required />
      </label>
      <label>
        Mot de passe (8 caractères minimum)
        <input name="password" type="password" minLength={8} value={form.password} onChange={handleChange} required />
      </label>
      <button>Créer mon compte</button>
      <p>Déjà inscrit ? <Link to="/login">Connexion</Link></p>
    </form>
  );
};

export default Register;
