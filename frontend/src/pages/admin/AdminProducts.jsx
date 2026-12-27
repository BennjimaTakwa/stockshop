import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../api/axios.js";

const emptyForm = { name: "", description: "", price: "", stock: "", suppliers: [] };

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [initialStock, setInitialStock] = useState(null);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    const response = await api.get("/products");
    setProducts(response.data);
  };

  const loadSuppliers = async () => {
    const response = await api.get("/suppliers");
    setSuppliers(response.data);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        await loadProducts();
        await loadSuppliers();
      } catch (error) {
        setError(getErrorMessage(error));
      }
    };

    loadData();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  // Checked: add the id to the array. Unchecked: remove it.
  const handleSupplierChange = (event) => {
    const { value, checked } = event.target;
    const newSuppliers = checked
      ? [...form.suppliers, value]
      : form.suppliers.filter((supplierId) => supplierId !== value);
    setForm({ ...form, suppliers: newSuppliers });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setInitialStock(null);
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      suppliers: product.suppliers.map((supplier) => supplier._id),
    });
    setEditingId(product._id);
    setInitialStock(product.stock);
  };

  // After a conflict: put the current stock in the form, keep the other changes.
  const refreshStock = async () => {
    const response = await api.get(`/products/${editingId}`);
    setForm((currentForm) => ({ ...currentForm, stock: response.data.stock }));
    setInitialStock(response.data.stock);
    await loadProducts();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    // Inputs give strings, the API expects numbers.
    const data = { ...form, price: Number(form.price), stock: Number(form.stock) };

    if (editingId) {
      if (data.stock === initialStock) {
        // Not modified: an order may have changed it since the form was opened.
        delete data.stock;
      } else {
        data.expectedStock = initialStock;
      }
    }

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, data);
      } else {
        await api.post("/products", data);
      }
      resetForm();
      await loadProducts();
    } catch (error) {
      setError(getErrorMessage(error));

      if (editingId && error.response?.status === 409) {
        await refreshStock().catch((error) => setError(getErrorMessage(error)));
      }
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm("Supprimer ce produit ?")) {
      return;
    }

    setError("");

    try {
      await api.delete(`/products/${productId}`);

      // The form must not keep editing something that no longer exists.
      if (productId === editingId) {
        resetForm();
      }

      await loadProducts();
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  return (
    <>
      <h1>Gestion des produits</h1>
      {error && <p className="error">{error}</p>}

      <form className="form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Modifier" : "Ajouter"} un produit</h2>
        <label>
          Nom
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>
        <label>
          Description
          <input name="description" value={form.description} onChange={handleChange} />
        </label>
        <label>
          Prix (DT)
          <input name="price" type="number" min="0" step="0.001" value={form.price} onChange={handleChange} required />
        </label>
        <label>
          Stock
          <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} required />
        </label>
        <fieldset>
          <legend>Fournisseurs</legend>
          {suppliers.map((supplier) => (
            <label key={supplier._id} className="checkbox">
              <input
                type="checkbox"
                value={supplier._id}
                checked={form.suppliers.includes(supplier._id)}
                onChange={handleSupplierChange}
              />
              {supplier.name}
            </label>
          ))}
        </fieldset>
        <button>Enregistrer</button>
        {editingId && <button type="button" onClick={resetForm}>Abandonner</button>}
      </form>

      <table>
        <thead>
          <tr><th>Nom</th><th>Prix</th><th>Stock</th><th>Fournisseurs</th><th></th></tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product._id}>
              <td>{product.name}</td>
              <td>{product.price} DT</td>
              <td>{product.stock}</td>
              <td>{product.suppliers.map((supplier) => supplier.name).join(", ")}</td>
              <td>
                <button onClick={() => handleEdit(product)}>Modifier</button>{" "}
                <button className="danger" onClick={() => handleDelete(product._id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
};

export default AdminProducts;
