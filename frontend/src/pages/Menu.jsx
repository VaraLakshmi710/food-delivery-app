import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api.js";
import { useApp } from "../context.jsx";

export default function Menu() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const { addToCart, cart, changeQty } = useApp();

  useEffect(() => {
    api(`/restaurants/${id}/menu`).then(setData).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Loading...</p>;

  const { restaurant, items } = data;
  const qtyOf = (itemId) => (cart.restaurantId === restaurant.id ? cart.items[itemId]?.qty || 0 : 0);

  return (
    <>
      <h2>{restaurant.name}</h2>
      <p className="muted">{restaurant.cuisine} · ⭐ {restaurant.rating} · {restaurant.delivery_time_min} min</p>
      <div className="list">
        {items.map((m) => (
          <div className="row" key={m.id}>
            <div>
              <h4><span className={m.is_veg ? "dot veg" : "dot nonveg"} /> {m.name}</h4>
              <p className="muted">{m.description}</p>
              <strong>₹{m.price}</strong>
            </div>
            {qtyOf(m.id) === 0 ? (
              <button className="btn" onClick={() => addToCart(restaurant, m)}>Add</button>
            ) : (
              <div className="qty">
                <button onClick={() => changeQty(m.id, -1)}>−</button>
                <span>{qtyOf(m.id)}</span>
                <button onClick={() => changeQty(m.id, 1)}>+</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
