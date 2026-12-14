import { createContext, useContext, useState } from "react";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"));
  // cart = { restaurantId, restaurantName, items: { [menuItemId]: {id,name,price,qty} } }
  const [cart, setCart] = useState({ restaurantId: null, restaurantName: "", items: {} });

  const login = (t, u) => {
    localStorage.setItem("token", t);
    localStorage.setItem("user", JSON.stringify(u));
    setToken(t);
    setUser(u);
  };
  const logout = () => {
    localStorage.clear();
    setToken(null);
    setUser(null);
    clearCart();
  };

  const clearCart = () => setCart({ restaurantId: null, restaurantName: "", items: {} });

  const addToCart = (restaurant, item) => {
    setCart((c) => {
      // one restaurant per order: switching restaurants starts a fresh cart
      const base = c.restaurantId === restaurant.id ? c : { restaurantId: restaurant.id, restaurantName: restaurant.name, items: {} };
      const existing = base.items[item.id];
      return {
        ...base,
        items: { ...base.items, [item.id]: { id: item.id, name: item.name, price: item.price, qty: (existing?.qty || 0) + 1 } },
      };
    });
  };

  const changeQty = (id, delta) => {
    setCart((c) => {
      const it = c.items[id];
      if (!it) return c;
      const items = { ...c.items };
      if (it.qty + delta <= 0) delete items[id];
      else items[id] = { ...it, qty: it.qty + delta };
      return { ...c, items };
    });
  };

  const cartCount = Object.values(cart.items).reduce((s, i) => s + i.qty, 0);
  const cartTotal = Object.values(cart.items).reduce((s, i) => s + i.qty * i.price, 0);

  return (
    <Ctx.Provider value={{ token, user, login, logout, cart, addToCart, changeQty, clearCart, cartCount, cartTotal }}>
      {children}
    </Ctx.Provider>
  );
}
