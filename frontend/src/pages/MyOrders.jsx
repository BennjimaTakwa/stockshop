import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/axios.js";
import statusLabels from "../statusLabels.js";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const response = await api.get("/orders/mine");
        setOrders(response.data);
      } catch (error) {
        setError(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const handleCancel = async (orderId) => {
    setError("");

    try {
      const response = await api.patch(`/orders/${orderId}/cancel`);
      setOrders(orders.map((order) => (order._id === orderId ? response.data : order)));
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  if (loading) {
    return <p>Chargement...</p>;
  }

  return (
    <>
      <h1>Mes commandes</h1>
      {error && <p className="error">{error}</p>}
      {orders.length === 0 && !error && <p>Aucune commande.</p>}

      {orders.map((order) => (
        <article key={order._id} className="card">
          <h2>{new Date(order.createdAt).toLocaleDateString("fr-FR")} - {statusLabels[order.status]}</h2>
          <ul>
            {order.items.map((item) => (
              <li key={item.product}>{item.quantity} x {item.name} ({item.price} DT)</li>
            ))}
          </ul>
          <p className="price">Total : {order.totalPrice} DT</p>
          {order.status === "pending" && (
            <button className="danger" onClick={() => handleCancel(order._id)}>Annuler</button>
          )}
        </article>
      ))}
    </>
  );
};

export default MyOrders;
