import { Router } from "express";
import { getDB } from "../mongo";
import { verifyToken } from "../middlewares/verifyToken";
import { ObjectId } from "mongodb";

const router = Router();

const carts = () => getDB().collection("carts");
const products = () => getDB().collection("products");

router.get("/", verifyToken, async (req, res) => {
  const userId = new ObjectId((req as any).user.id);

  const cart = await carts().findOne({ userId });
  if (!cart) return res.json({ userId, items: [] });

  res.json(cart);
});

router.put("/add", verifyToken, async (req, res) => {
  const { productId, quantity } = req.body;
  const userId = new ObjectId((req as any).user.id);

  if (!productId || !quantity)
    return res.status(400).json({ message: "Missing fields" });

  const product = await products().findOne({ _id: new ObjectId(productId) });
  if (!product)
    return res.status(404).json({ message: "Producto not found" });

  if (quantity > product.stock)
    return res.status(400).json({ message: "Insufficient stock" });

  let cart: any = await carts().findOne({ userId });

  if (!cart) {
    cart = {
      userId,
      items: [],
    };

    await carts().insertOne(cart as any);
  }

  const existing = cart.items.find(
    (i: any) => String(i.productId) === String(productId)
  );

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.items.push({
      productId: new ObjectId(productId),
      quantity,
    });
  }

  await carts().updateOne(
    { userId },
    { $set: { items: cart.items } }
  );

  res.json(cart);
});

export default router;
