import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();
  const { addToCart } = useCart();

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await api.get("/products");
        setProducts(response.data);
      } catch (error) {
        setError(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  // Calculated at each render, so it does not need its own state.
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <p>Chargement...</p>;
  }

  return (
    <>
      <h1>Catalogue</h1>
      {error && <p className="error">{error}</p>}

      <input
        aria-label="Rechercher un produit"
        placeholder="Rechercher un produit"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {filteredProducts.length === 0 && !error && <p>Aucun produit trouvé.</p>}

      <div className="grid">
        {filteredProducts.map((product) => (
          <article key={product._id} className="card">
            <h2>{product.name}</h2>
            <p>{product.description}</p>
            <p className="price">{product.price} DT</p>
            <p>{product.stock > 0 ? `En stock : ${product.stock}` : "Rupture de stock"}</p>
            <p className="muted">
              Fournisseurs : {product.suppliers.map((supplier) => supplier.name).join(", ") || "aucun"}
            </p>
            {user?.role === "user" && (
              <button onClick={() => addToCart(product)} disabled={product.stock === 0}>
                Ajouter au panier
              </button>
            )}
          </article>
        ))}
      </div>
    </>
  );
};

export default Products;
