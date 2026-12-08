import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User, Order, FuelPrice } from "./models.js";
import { protect } from "./middleware.js";

const r = Router();
const sign = (u) => jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
const send = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

// ---------- AUTH ----------
r.post("/auth/register", async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password || password.length < 6)
    return res.status(400).json({ message: "Name, email and password (min 6 chars) required" });
  if (await User.findOne({ email })) return res.status(400).json({ message: "Email already registered" });
  const user = await User.create({ name, email, phone, password: await bcrypt.hash(password, 10) });
  res.json({ token: sign(user), user: send(user) });
});

r.post("/auth/login", async (req, res) => {
  const user = await User.findOne({ email: req.body.email?.toLowerCase() });
  if (!user || !(await bcrypt.compare(req.body.password || "", user.password)))
    return res.status(400).json({ message: "Wrong email or password" });
  res.json({ token: sign(user), user: send(user) });
});

// ---------- PRICES ----------
r.get("/prices", async (req, res) => res.json(await FuelPrice.find()));

// ---------- CUSTOMER ORDERS ----------
r.post("/orders", protect("customer"), async (req, res) => {
  try {
    const { fuelType, quantity, vehicleNumber, address } = req.body;
    const price = await FuelPrice.findOne({ fuelType });
    if (!price) return res.status(400).json({ message: "Invalid fuel type" });
    const order = await Order.create({
      customer: req.user.id, fuelType, quantity, vehicleNumber, address,
      totalAmount: quantity * price.pricePerLitre,
    });
    res.json(order);
  } catch (e) { res.status(400).json({ message: "Please fill all fields (1-20 litres)" }); }
});

r.get("/orders/my", protect("customer"), async (req, res) => {
  res.json(await Order.find({ customer: req.user.id }).populate("partner", "name phone").sort("-createdAt"));
});

r.put("/orders/:id/cancel", protect("customer"), async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, customer: req.user.id });
  if (!o) return res.status(404).json({ message: "Order not found" });
  if (!["Pending", "Assigned"].includes(o.status)) return res.status(400).json({ message: "Cannot cancel now" });
  o.status = "Cancelled";
  await o.save();
  res.json(o);
});

// ---------- PARTNER ----------
r.get("/partner/orders", protect("partner"), async (req, res) => {
  res.json(await Order.find({ partner: req.user.id }).populate("customer", "name phone").sort("-updatedAt"));
});

r.put("/partner/orders/:id", protect("partner"), async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, partner: req.user.id });
  if (!o) return res.status(404).json({ message: "Order not found" });
  const a = req.body.action;
  if (a === "accept" && o.status === "Assigned") o.status = "Accepted";
  else if (a === "reject" && o.status === "Assigned") { o.status = "Pending"; o.partner = null; }
  else if (a === "start" && o.status === "Accepted") o.status = "On the Way";
  else if (a === "deliver" && o.status === "On the Way") { o.status = "Delivered"; o.paymentStatus = "Paid (simulated)"; }
  else return res.status(400).json({ message: "Invalid action" });
  await o.save();
  res.json(o);
});

// ---------- ADMIN ----------
r.get("/admin/stats", protect("admin"), async (req, res) => {
  const orders = await Order.find();
  res.json({
    totalOrders: orders.length,
    pending: orders.filter((o) => o.status === "Pending").length,
    delivered: orders.filter((o) => o.status === "Delivered").length,
    revenue: orders.filter((o) => o.status === "Delivered").reduce((s, o) => s + o.totalAmount, 0),
    customers: await User.countDocuments({ role: "customer" }),
    partners: await User.countDocuments({ role: "partner" }),
  });
});

r.get("/admin/orders", protect("admin"), async (req, res) => {
  res.json(await Order.find().populate("customer", "name").populate("partner", "name").sort("-createdAt"));
});

r.get("/admin/users", protect("admin"), async (req, res) => {
  res.json(await User.find({ role: { $ne: "admin" } }).select("-password").sort("role"));
});

r.post("/admin/partners", protect("admin"), async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: "All fields required" });
  if (await User.findOne({ email })) return res.status(400).json({ message: "Email already exists" });
  await User.create({ name, email, phone, role: "partner", password: await bcrypt.hash(password, 10) });
  res.json({ message: "Partner created" });
});

r.delete("/admin/users/:id", protect("admin"), async (req, res) => {
  await User.deleteOne({ _id: req.params.id, role: { $ne: "admin" } });
  res.json({ message: "Deleted" });
});

r.put("/admin/orders/:id/assign", protect("admin"), async (req, res) => {
  const o = await Order.findById(req.params.id);
  const partner = await User.findOne({ _id: req.body.partnerId, role: "partner" });
  if (!o || !partner) return res.status(404).json({ message: "Order or partner not found" });
  if (!["Pending", "Assigned"].includes(o.status)) return res.status(400).json({ message: "Order already in progress" });
  o.partner = partner._id;
  o.status = "Assigned";
  await o.save();
  res.json(o);
});

r.put("/admin/prices/:fuel", protect("admin"), async (req, res) => {
  const p = await FuelPrice.findOneAndUpdate({ fuelType: req.params.fuel }, { pricePerLitre: Number(req.body.pricePerLitre) }, { new: true });
  res.json(p);
});

export default r;
