import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";
import { Fuel } from "lucide-react";
import { Home, Auth, Customer, Partner, Admin } from "./pages.jsx";

const getUser = () => JSON.parse(localStorage.getItem("user") || "null");

function Protected({ role, children }) {
  const u = getUser();
  if (!u) return <Navigate to="/login" />;
  if (u.role !== role) return <Navigate to={"/" + u.role} />;
  return children;
}

function Navbar() {
  const u = getUser();
  const logout = () => { localStorage.clear(); window.location.href = "/"; };
  return (
    <nav className="bg-slate-900 text-white px-4 py-3 flex justify-between items-center">
      <Link to="/" className="flex items-center gap-2 text-xl font-bold">
        <Fuel className="text-green-400" /> EMER<span className="text-green-400">FUL</span>
      </Link>
      <div className="flex gap-4 items-center text-sm">
        {u ? (<>
          <Link to={"/" + u.role}>Dashboard</Link>
          <span className="hidden sm:inline text-slate-400">{u.name}</span>
          <button onClick={logout} className="border border-green-400 px-3 py-1 rounded">Logout</button>
        </>) : (<>
          <Link to="/login">Login</Link>
          <Link to="/register" className="bg-green-500 px-3 py-1 rounded">Register</Link>
        </>)}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-100">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route path="/customer" element={<Protected role="customer"><Customer /></Protected>} />
          <Route path="/partner" element={<Protected role="partner"><Partner /></Protected>} />
          <Route path="/admin" element={<Protected role="admin"><Admin /></Protected>} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
