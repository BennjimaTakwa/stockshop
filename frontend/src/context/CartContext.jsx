import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

const loadSavedCart = () => {
  try {
    const savedItems = JSON.parse(localStorage.getItem("cart"));
    return Array.isArray(savedItems) ? savedItems : [];
  } catch (error) {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  // Each item: { product, name, price, stock, quantity }
  const [items, setItems] = useState(loadSavedCart);

  // Keeps the cart after a page refresh.
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);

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
        // Decreasing stays possible when the stock is now lower than the quantity.
        const tooMany = quantity > item.stock && quantity > item.quantity;

        if (item.product !== productId || quantity < 1 || tooMany) {
          return item;
        }
        return { ...item, quantity };
      })
    );
  };

  const removeFromCart = (productId) => {
    setItems(items.filter((item) => item.product !== productId));
  };

  // Updates the prices and stocks from a fresh list of products.
  const refreshCart = (products) => {
    setItems(
      items.map((item) => {
        const product = products.find((product) => product._id === item.product);
        return product ? { ...item, name: product.name, price: product.price, stock: product.stock } : item;
      })
    );
  };

  const clearCart = () => setItems([]);

  return (
    <CartContext.Provider value={{ items, addToCart, changeQuantity, removeFromCart, refreshCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
