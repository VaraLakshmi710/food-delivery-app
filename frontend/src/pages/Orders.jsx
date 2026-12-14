import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useApp } from "../context.jsx";

export default function Orders() {
  const { token } = useApp();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("/orders", { token }).then(setOrders).catch((e) => setError(e.message));
  }, [token]);

  useEffect(load, [load]);

  const cancel = async (id) => {
    try {
      await api(`/orders/${id}/cancel`, { method: "POST", token });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <h2>My orders</h2>
      {error && <p className="error">{error}</p>}
      {orders.length === 0 && <p className="muted">No orders yet.</p>}
      {orders.map((o) => (
        <div className="order" key={o.id}>
          <div className="order-head">
            <strong>#{o.id} · {o.restaurant_name}</strong>
            <span className={`badge ${o.status}`}>{o.status.replaceAll("_", " ")}</span>
          </div>
          <ul>
            {o.items.map((i, idx) => (
              <li key={idx}>{i.quantity} × {i.name} — ₹{(i.quantity * i.price).toFixed(2)}</li>
            ))}
          </ul>
          <p className="muted">{new Date(o.created_at).toLocaleString()} · {o.address}</p>
          <strong>Total: ₹{o.total.toFixed(2)}</strong>
          {o.status === "PLACED" && (
            <button className="btn small danger" onClick={() => cancel(o.id)}>Cancel order</button>
          )}
        </div>
      ))}
    </>
  );
}
