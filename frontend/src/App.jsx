import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useApp } from "./context.jsx";
import Restaurants from "./pages/Restaurants.jsx";
import Menu from "./pages/Menu.jsx";
import Cart from "./pages/Cart.jsx";
import Orders from "./pages/Orders.jsx";
import Auth from "./pages/Auth.jsx";

function Navbar() {
  const { user, logout, cartCount } = useApp();
  const nav = useNavigate();
  return (
    <header className="navbar">
      <Link to="/" className="brand">🍔 FoodieExpress</Link>
      <nav>
        <Link to="/cart">Cart ({cartCount})</Link>
        {user ? (
          <>
            <Link to="/orders">My Orders</Link>
            <span className="muted">Hi, {user.name}</span>
            <button className="btn small" onClick={() => { logout(); nav("/"); }}>Logout</button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </nav>
    </header>
  );
}

function Protected({ children }) {
  const { token } = useApp();
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Restaurants />} />
          <Route path="/restaurant/:id" element={<Menu />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<Protected><Orders /></Protected>} />
          <Route path="/login" element={<Auth />} />
        </Routes>
      </main>
    </>
  );
}
