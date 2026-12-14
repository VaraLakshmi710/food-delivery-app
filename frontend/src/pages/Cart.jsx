import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useApp } from "../context.jsx";

export default function Cart() {
  const { cart, changeQty, cartTotal, clearCart, token, user } = useApp();
  const [address, setAddress] = useState(user?.address || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const items = Object.values(cart.items);

  if (items.length === 0)
    return (
      <>
        <h2>Your cart is empty</h2>
        <Link to="/" className="btn">Browse restaurants</Link>
      </>
    );

  const placeOrder = async () => {
    if (!token) return nav("/login");
    if (!address.trim()) return setError("Please enter a delivery address");
    setBusy(true);
    setError("");
    try {
      await api("/orders", {
        method: "POST",
        token,
        body: {
          address,
          items: items.map((i) => ({ menu_item_id: i.id, quantity: i.qty })),
        },
      });
      clearCart();
      nav("/orders");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h2>Your cart — {cart.restaurantName}</h2>
      <div className="list">
        {items.map((i) => (
          <div className="row" key={i.id}>
            <div>
              <h4>{i.name}</h4>
              <span className="muted">₹{i.price} each</span>
            </div>
            <div className="qty">
              <button onClick={() => changeQty(i.id, -1)}>−</button>
              <span>{i.qty}</span>
              <button onClick={() => changeQty(i.id, 1)}>+</button>
            </div>
            <strong>₹{(i.qty * i.price).toFixed(2)}</strong>
          </div>
        ))}
      </div>
      <h3>Total: ₹{cartTotal.toFixed(2)}</h3>
      <textarea className="input" rows="3" placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={busy} onClick={placeOrder}>
        {busy ? "Placing order..." : token ? "Place order (Cash on delivery)" : "Login to place order"}
      </button>
    </>
  );
}
