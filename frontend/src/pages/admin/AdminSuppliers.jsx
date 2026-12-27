import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../api/axios.js";

const emptyForm = { name: "", email: "", phone: "" };

const AdminSuppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadSuppliers = async () => {
    try {
      const response = await api.get("/suppliers");
      setSuppliers(response.data);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleEdit = (supplier) => {
    setForm({ name: supplier.name, email: supplier.email, phone: supplier.phone });
    setEditingId(supplier._id);
  };

  // editingId decides between an update and a creation.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      if (editingId) {
        await api.put(`/suppliers/${editingId}`, form);
      } else {
        await api.post("/suppliers", form);
      }
      resetForm();
      await loadSuppliers();
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  const handleDelete = async (supplierId) => {
    if (!window.confirm("Supprimer ce fournisseur ?")) {
      return;
    }

    setError("");

    try {
      await api.delete(`/suppliers/${supplierId}`);

      // The form must not keep editing something that no longer exists.
      if (supplierId === editingId) {
        resetForm();
      }

      await loadSuppliers();
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  return (
    <>
      <h1>Gestion des fournisseurs</h1>
      {error && <p className="error">{error}</p>}

      <form className="form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Modifier" : "Ajouter"} un fournisseur</h2>
        <label>
          Nom
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} required />
        </label>
        <label>
          Téléphone
          <input name="phone" value={form.phone} onChange={handleChange} />
        </label>
        <button>Enregistrer</button>
        {editingId && <button type="button" onClick={resetForm}>Abandonner</button>}
      </form>

      <table>
        <thead>
          <tr><th>Nom</th><th>Email</th><th>Téléphone</th><th></th></tr>
        </thead>
        <tbody>
          {suppliers.map((supplier) => (
            <tr key={supplier._id}>
              <td>{supplier.name}</td>
              <td>{supplier.email}</td>
              <td>{supplier.phone}</td>
              <td>
                <button onClick={() => handleEdit(supplier)}>Modifier</button>{" "}
                <button className="danger" onClick={() => handleDelete(supplier._id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
};

export default AdminSuppliers;
