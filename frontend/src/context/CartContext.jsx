import { createContext, useContext, useState } from "react";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  // Each item: { product, name, price, stock, quantity }
  const [items, setItems] = useState([]);

  const addToCart = (product) => {
    const existingItem = items.find((item) => item.product === product._id);

    if (existingItem) {
      changeQuantity(product._id, existingItem.quantity + 1);
      return;
    }

    const newItem = {
      product: product._id,
      name: product.name,
      price: product.price,
      stock: product.stock,
      quantity: 1,
    };
    setItems([...items, newItem]);
  };

  const changeQuantity = (productId, quantity) => {
    setItems(
      items.map((item) => {
        if (item.product !== productId || quantity < 1 || quantity > item.stock) {
          return item;
        }
        return { ...item, quantity };
      })
    );
  };

  const removeFromCart = (productId) => {
    setItems(items.filter((item) => item.product !== productId));
  };

  const clearCart = () => setItems([]);

  return (
    <CartContext.Provider value={{ items, addToCart, changeQuantity, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
