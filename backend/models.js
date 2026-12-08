import mongoose from "mongoose";
const ref = { type: mongoose.Schema.Types.ObjectId, ref: "User" };

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: String,
  password: { type: String, required: true }, // stored as bcrypt hash
  role: { type: String, enum: ["customer", "partner", "admin"], default: "customer" },
}, { timestamps: true });

const orderSchema = new mongoose.Schema({
  customer: ref,
  partner: { ...ref, default: null },
  fuelType: { type: String, enum: ["petrol", "diesel"], required: true },
  quantity: { type: Number, min: 1, max: 20, required: true },
  totalAmount: Number,
  vehicleNumber: { type: String, required: true },
  address: { type: String, required: true },
  paymentStatus: { type: String, default: "Pending" },
  status: { type: String, enum: ["Pending", "Assigned", "Accepted", "On the Way", "Delivered", "Cancelled"], default: "Pending" },
}, { timestamps: true });

const priceSchema = new mongoose.Schema({ fuelType: { type: String, unique: true }, pricePerLitre: Number });

export const User = mongoose.model("User", userSchema);
export const Order = mongoose.model("Order", orderSchema);
export const FuelPrice = mongoose.model("FuelPrice", priceSchema);
