import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../api/axios.js";
import statusLabels from "../../statusLabels.js";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const response = await api.get("/orders");
        setOrders(response.data);
      } catch (error) {
        setError(getErrorMessage(error));
      }
    };

    loadOrders();
  }, []);

  const changeStatus = async (orderId, status) => {
    setError("");

    try {
      const response = await api.patch(`/orders/${orderId}/status`, { status });
      setOrders(orders.map((order) => (order._id === orderId ? response.data : order)));
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  return (
    <>
      <h1>Gestion des commandes</h1>
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr><th>Client</th><th>Articles</th><th>Total</th><th>Statut</th><th></th></tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order._id}>
              <td>{order.user?.name || "Compte supprimé"}</td>
              <td>{order.items.map((item) => `${item.quantity} x ${item.name}`).join(", ")}</td>
              <td>{order.totalPrice} DT</td>
              <td>{statusLabels[order.status]}</td>
              <td>
                {order.status === "pending" && (
                  <button onClick={() => changeStatus(order._id, "confirmed")}>Confirmer</button>
                )}
                {order.status === "confirmed" && (
                  <button onClick={() => changeStatus(order._id, "delivered")}>Livrer</button>
                )}{" "}
                {(order.status === "pending" || order.status === "confirmed") && (
                  <button className="danger" onClick={() => changeStatus(order._id, "cancelled")}>Annuler</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
};

export default AdminOrders;
