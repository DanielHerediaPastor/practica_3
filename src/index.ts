import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectToMongoDB } from "./mongo";

import authRoutes from "./routes/auth";
import productRoutes from "./routes/products";
import cartRoutes from "./routes/cart";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

connectToMongoDB();

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);

app.use("*", (_req, res) => {
  res.status(404).json({ message: "Not Found" });
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Servidor activo en puerto " + (process.env.PORT || 3000));
});
