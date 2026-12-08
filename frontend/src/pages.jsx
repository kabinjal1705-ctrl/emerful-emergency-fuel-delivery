import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "./api";

const card = "bg-white rounded-lg shadow p-5";
const btn = "bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2 rounded";
const inp = "border border-slate-300 rounded px-3 py-2 w-full";
const colors = { Pending: "bg-yellow-100 text-yellow-800", Assigned: "bg-blue-100 text-blue-800", Accepted: "bg-indigo-100 text-indigo-800", "On the Way": "bg-orange-100 text-orange-800", Delivered: "bg-green-100 text-green-800", Cancelled: "bg-red-100 text-red-800" };
const Badge = ({ s }) => <span className={"text-xs px-2 py-1 rounded " + colors[s]}>{s}</span>;

export function Home() {
  return (
    <div>
      <section className="bg-slate-900 text-white text-center py-20 px-4">
        <h1 className="text-4xl md:text-5xl font-bold">Out of Fuel? <span className="text-green-400">We've Got You Covered.</span></h1>
        <p className="mt-4 text-slate-300">Request petrol or diesel at your location in a few clicks.</p>
        <Link to="/register" className={btn + " inline-block mt-6"}>Get Started</Link>
      </section>
      <section className="max-w-4xl mx-auto grid md:grid-cols-3 gap-4 p-6">
        {["Choose fuel type and litres", "Enter your vehicle and location", "A delivery partner reaches you"].map((t, i) => (
          <div key={t} className={card}><b className="text-green-600">Step {i + 1}</b><p className="mt-1">{t}</p></div>
        ))}
      </section>
      <p className="text-center text-sm text-slate-500 pb-8 px-4 max-w-2xl mx-auto">
        Student project: all orders, fuel stock and deliveries are simulated. Real fuel delivery requires authorized suppliers, licensed vehicles and compliance with applicable safety regulations.
      </p>
    </div>
  );
}

export function Auth({ mode }) {
  const [f, setF] = useState({});
  const [err, setErr] = useState("");
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    try {
      const { data } = await api.post("/auth/" + mode, f);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.href = "/" + data.user.role;
    } catch (x) { setErr(x.response?.data?.message || "Server not reachable"); }
  }
  return (
    <form onSubmit={submit} className={card + " max-w-sm mx-auto mt-10 space-y-3"}>
      <h2 className="text-2xl font-bold text-slate-900">{mode === "login" ? "Login" : "Create account"}</h2>
      {mode === "register" && <>
        <input name="name" placeholder="Full name" className={inp} onChange={set} />
        <input name="phone" placeholder="Phone" className={inp} onChange={set} />
      </>}
      <input name="email" type="email" placeholder="Email" className={inp} onChange={set} />
      <input name="password" type="password" placeholder="Password" className={inp} onChange={set} />
      {err && <p className="text-red-600 text-sm">{err}</p>}
      <button className={btn + " w-full"}>{mode === "login" ? "Login" : "Register"}</button>
    </form>
  );
}

export function Customer() {
  const [prices, setPrices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [f, setF] = useState({ fuelType: "petrol", quantity: 5, vehicleNumber: "", address: "" });
  const [msg, setMsg] = useState("");
  const load = () => api.get("/orders/my").then((r) => setOrders(r.data));
  useEffect(() => { api.get("/prices").then((r) => setPrices(r.data)); load(); }, []);
  const price = prices.find((p) => p.fuelType === f.fuelType)?.pricePerLitre || 0;
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });
  async function book(e) {
    e.preventDefault();
    try { await api.post("/orders", f); setMsg("Order placed!"); load(); }
    catch (x) { setMsg(x.response?.data?.message || "Error"); }
  }
  const cancel = (id) => api.put(`/orders/${id}/cancel`).then(load);
  return (
    <div className="max-w-5xl mx-auto p-4 grid md:grid-cols-2 gap-6">
      <form onSubmit={book} className={card + " space-y-3"}>
        <h2 className="text-xl font-bold">Book emergency fuel</h2>
        <select name="fuelType" className={inp} onChange={set}><option value="petrol">Petrol</option><option value="diesel">Diesel</option></select>
        <input name="quantity" type="number" min="1" max="20" value={f.quantity} className={inp} onChange={set} />
        <input name="vehicleNumber" placeholder="Vehicle number (TN 37 AB 1234)" className={inp} onChange={set} />
        <textarea name="address" placeholder="Delivery location / landmark" className={inp} onChange={set} />
        <p className="font-semibold">Estimated cost: <span className="text-green-600">₹{price * f.quantity}</span> <span className="text-xs text-slate-500">(₹{price}/litre)</span></p>
        {msg && <p className="text-sm text-blue-700">{msg}</p>}
        <button className={btn}>Place order</button>
      </form>
      <div className="space-y-3">
        <h2 className="text-xl font-bold">My orders</h2>
        {orders.length === 0 && <p className="text-slate-500">No orders yet.</p>}
        {orders.map((o) => (
          <div key={o._id} className={card}>
            <div className="flex justify-between"><b className="capitalize">{o.quantity} L {o.fuelType}</b><Badge s={o.status} /></div>
            <p className="text-sm text-slate-600">{o.vehicleNumber} · {o.address}</p>
            <p className="text-sm">₹{o.totalAmount} · Payment: {o.paymentStatus}</p>
            <p className="text-sm">Partner: {o.partner ? `${o.partner.name} (${o.partner.phone || "no phone"})` : "Not assigned yet"}</p>
            {["Pending", "Assigned"].includes(o.status) && <button onClick={() => cancel(o._id)} className="mt-2 text-sm text-red-600 underline">Cancel order</button>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Partner() {
  const [orders, setOrders] = useState([]);
  const load = () => api.get("/partner/orders").then((r) => setOrders(r.data));
  useEffect(() => { load(); }, []);
  const act = (id, action) => api.put("/partner/orders/" + id, { action }).then(load);
  const Btn = ({ o, a, t }) => <button onClick={() => act(o._id, a)} className={btn + " mr-2 text-sm"}>{t}</button>;
  return (
    <div className="max-w-3xl mx-auto p-4 space-y-3">
      <h2 className="text-xl font-bold">My deliveries</h2>
      {orders.length === 0 && <p className="text-slate-500">No orders assigned yet.</p>}
      {orders.map((o) => (
        <div key={o._id} className={card}>
          <div className="flex justify-between"><b className="capitalize">{o.quantity} L {o.fuelType}</b><Badge s={o.status} /></div>
          <p className="text-sm">Customer: {o.customer?.name} ({o.customer?.phone})</p>
          <p className="text-sm">Vehicle: {o.vehicleNumber}</p>
          <p className="text-sm">Location: {o.address}</p>
          <div className="mt-2">
            {o.status === "Assigned" && <><Btn o={o} a="accept" t="Accept" /><button onClick={() => act(o._id, "reject")} className="text-sm text-red-600 underline">Reject</button></>}
            {o.status === "Accepted" && <Btn o={o} a="start" t="Start trip" />}
            {o.status === "On the Way" && <Btn o={o} a="deliver" t="Mark delivered" />}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Admin() {
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [prices, setPrices] = useState([]);
  const [np, setNp] = useState({});
  const load = () => {
    api.get("/admin/stats").then((r) => setStats(r.data));
    api.get("/admin/orders").then((r) => setOrders(r.data));
    api.get("/admin/users").then((r) => setUsers(r.data));
    api.get("/prices").then((r) => setPrices(r.data));
  };
  useEffect(() => { load(); }, []);
  const partners = users.filter((u) => u.role === "partner");
  const assign = (id, partnerId) => partnerId && api.put(`/admin/orders/${id}/assign`, { partnerId }).then(load);
  const setPrice = (fuel, v) => api.put("/admin/prices/" + fuel, { pricePerLitre: v }).then(load);
  const addPartner = async (e) => { e.preventDefault(); try { await api.post("/admin/partners", np); e.target.reset(); load(); } catch (x) { alert(x.response?.data?.message); } };
  const del = (id) => window.confirm("Delete this user?") && api.delete("/admin/users/" + id).then(load);
  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {[["Orders", stats.totalOrders], ["Pending", stats.pending], ["Delivered", stats.delivered], ["Revenue ₹", stats.revenue], ["Customers", stats.customers], ["Partners", stats.partners]].map(([l, v]) => (
          <div key={l} className={card + " text-center"}><p className="text-2xl font-bold text-green-600">{v ?? 0}</p><p className="text-xs text-slate-500">{l}</p></div>
        ))}
      </div>
      <div className={card}>
        <h3 className="font-bold mb-2">Fuel prices (₹ per litre)</h3>
        {prices.map((p) => (
          <label key={p.fuelType} className="inline-block mr-6 capitalize">{p.fuelType}: <input type="number" defaultValue={p.pricePerLitre} onBlur={(e) => setPrice(p.fuelType, e.target.value)} className="border rounded w-24 px-2 py-1" /></label>
        ))}
      </div>
      <div className={card + " overflow-x-auto"}>
        <h3 className="font-bold mb-2">All orders</h3>
        <table className="w-full text-sm text-left"><thead><tr><th>Customer</th><th>Fuel</th><th>Amount</th><th>Status</th><th>Partner</th></tr></thead>
          <tbody>{orders.map((o) => (
            <tr key={o._id} className="border-t">
              <td className="py-2">{o.customer?.name}</td><td className="capitalize">{o.quantity} L {o.fuelType}</td><td>₹{o.totalAmount}</td><td><Badge s={o.status} /></td>
              <td>{["Pending", "Assigned"].includes(o.status)
                ? <select value={o.partner?._id || ""} onChange={(e) => assign(o._id, e.target.value)} className="border rounded px-1"><option value="">Assign...</option>{partners.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}</select>
                : o.partner?.name || "-"}</td>
            </tr>))}</tbody></table>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className={card}>
          <h3 className="font-bold mb-2">Customers and partners</h3>
          {users.map((u) => <p key={u._id} className="text-sm flex justify-between border-t py-1"><span>{u.name} <i className="text-slate-500">({u.role})</i></span><button onClick={() => del(u._id)} className="text-red-600">Delete</button></p>)}
        </div>
        <form onSubmit={addPartner} className={card + " space-y-2"} onChange={(e) => setNp({ ...np, [e.target.name]: e.target.value })}>
          <h3 className="font-bold">Add delivery partner</h3>
          <input name="name" placeholder="Name" className={inp} /><input name="email" placeholder="Email" className={inp} />
          <input name="phone" placeholder="Phone" className={inp} /><input name="password" type="password" placeholder="Password" className={inp} />
          <button className={btn}>Add partner</button>
        </form>
      </div>
    </div>
  );
}
