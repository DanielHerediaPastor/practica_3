import { Router } from "express";
import { getDB } from "../mongo";
import { verifyToken } from "../middlewares/verifyToken";
import { ObjectId } from "mongodb";

const router = Router();
const products = () => getDB().collection("products");

router.get("/", async (_req, res) => {
  const list = await products().find().toArray();
  res.json(list);
});

router.post("/", verifyToken, async (req, res) => {
  const { name, description, price, stock } = req.body;

  if (!name || price == null || stock == null)
    return res.status(400).json({ message: "Missing fields" });

  if (price <= 0) return res.status(400).json({ message: "Precio inválido" });
  if (stock < 0) return res.status(400).json({ message: "Insufficient stock" });

  const product = {
    name,
    description,
    price,
    stock,
    createdAt: new Date(),
  };

  await products().insertOne(product);

  res.status(201).json(product);
});

export default router;
