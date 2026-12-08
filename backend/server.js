import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import routes from "./routes.js";
import { User, FuelPrice } from "./models.js";

import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", routes);

// Demo data: created only if the database is empty
async function seed() {
  if (!(await User.findOne({ role: "admin" }))) {
    await User.create({ name: "Admin", email: "admin@emerful.com", role: "admin", password: await bcrypt.hash("admin123", 10) });
    await User.create({ name: "Ravi Kumar", email: "partner@emerful.com", phone: "9000000001", role: "partner", password: await bcrypt.hash("partner123", 10) });
    await User.create({ name: "Demo Customer", email: "customer@emerful.com", phone: "9000000002", password: await bcrypt.hash("customer123", 10) });
  }
  if (!(await FuelPrice.findOne())) await FuelPrice.insertMany([{ fuelType: "petrol", pricePerLitre: 105 }, { fuelType: "diesel", pricePerLitre: 95 }]);
}

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log("MongoDB connected");
  await seed();
  app.listen(process.env.PORT || 5000, () => console.log("Server running"));
}).catch((e) => console.log("DB error:", e.message));
