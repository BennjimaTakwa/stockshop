import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { items, clearCart } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    clearCart();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <NavLink to="/" className="brand">StockShop</NavLink>

      {user?.role === "admin" && (
        <>
          <NavLink to="/admin/products">Produits</NavLink>
          <NavLink to="/admin/suppliers">Fournisseurs</NavLink>
          <NavLink to="/admin/orders">Commandes</NavLink>
        </>
      )}

      {user?.role === "user" && (
        <>
          <NavLink to="/cart">Panier ({items.length})</NavLink>
          <NavLink to="/orders">Mes commandes</NavLink>
        </>
      )}

      {user ? (
        <>
          <NavLink to="/profile">Profil</NavLink>
          <button onClick={handleLogout}>Déconnexion</button>
        </>
      ) : (
        <>
          <NavLink to="/login">Connexion</NavLink>
          <NavLink to="/register">Inscription</NavLink>
        </>
      )}
    </nav>
  );
};

export default Navbar;
