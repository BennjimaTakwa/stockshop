import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

const Profile = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ phone: "", address: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await api.get("/profile");
        setForm({ phone: response.data.phone, address: response.data.address });
      } catch (error) {
        setError(getErrorMessage(error));
      }
    };

    loadProfile();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await api.put("/profile", form);
      setMessage("Profil enregistré");
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h1>Mon profil</h1>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      <p>{user.name} ({user.email})</p>
      <label>
        Téléphone
        <input name="phone" value={form.phone} onChange={handleChange} />
      </label>
      <label>
        Adresse
        <input name="address" value={form.address} onChange={handleChange} />
      </label>
      <button>Enregistrer</button>
    </form>
  );
};

export default Profile;
