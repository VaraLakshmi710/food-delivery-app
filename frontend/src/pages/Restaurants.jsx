import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

export default function Restaurants() {
  const [list, setList] = useState([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/restaurants").then(setList).catch((e) => setError(e.message));
  }, []);

  const shown = list.filter((r) =>
    (r.name + " " + r.cuisine).toLowerCase().includes(q.toLowerCase())
  );

  return (
    <>
      <h2>Restaurants near you</h2>
      <input className="input" placeholder="Search restaurant or cuisine..." value={q} onChange={(e) => setQ(e.target.value)} />
      {error && <p className="error">{error} — is the backend running on port 5000?</p>}
      <div className="grid">
        {shown.map((r) => (
          <Link to={`/restaurant/${r.id}`} key={r.id} className="card">
            <img src={r.image_url} alt={r.name} />
            <div className="card-body">
              <h3>{r.name}</h3>
              <p className="muted">{r.cuisine}</p>
              <p>⭐ {r.rating} · {r.delivery_time_min} min</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
