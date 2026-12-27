import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../api/axios.js";
import { useCart } from "../context/CartContext.jsx";

const Cart = () => {
  const { items, changeQuantity, removeFromCart, refreshCart, clearCart } = useCart();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  // Only for display: the backend calculates the real total.
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleOrder = async () => {
    setError("");
    setSending(true);

    try {
      const orderItems = items.map((item) => ({
        product: item.product,
        quantity: item.quantity,
        price: item.price,
      }));
      await api.post("/orders", { items: orderItems });
      clearCart();
      navigate("/orders");
    } catch (error) {
      setError(getErrorMessage(error));

      // A price or a stock has changed: display the current values.
      if (error.response?.status === 409) {
        await api.get("/products").then((response) => refreshCart(response.data)).catch(() => {});
      }

      setSending(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <h1>Panier</h1>
        <p>Votre panier est vide.</p>
      </>
    );
  }

  return (
    <>
      <h1>Panier</h1>
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr><th>Produit</th><th>Prix</th><th>Quantité</th><th></th></tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.product}>
              <td>{item.name}</td>
              <td>{item.price} DT</td>
              <td>
                <button aria-label="Diminuer" onClick={() => changeQuantity(item.product, item.quantity - 1)}>-</button>
                <span className="quantity">{item.quantity}</span>
                <button aria-label="Augmenter" onClick={() => changeQuantity(item.product, item.quantity + 1)}>+</button>
              </td>
              <td><button className="danger" onClick={() => removeFromCart(item.product)}>Retirer</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="price">Total : {total.toFixed(3)} DT</p>
      <button onClick={handleOrder} disabled={sending}>Commander</button>
    </>
  );
};

export default Cart;
