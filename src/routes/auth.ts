import {Router} from "express";
import dotenv from "dotenv";
import { ObjectId } from "mongodb";
import {getDB} from "../mongo";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();

const router = Router();
const SECRET = process.env.SECRET;

type User = {
    _id?: ObjectId,
    username: string,
    email: string,
    passwordHash: string,
    createdAt?: Date
};
//register
const coleccion = () => getDB().collection<User>("users");
router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const users = coleccion();

        if (!username || !email || !password) {
            return res.status(400).json({ message: "Missing fields" });
        }

        if (!email.includes("@") || !email.includes(".")) {
            return res.status(400).json({ message: "Email inválido" });
        }

        const existing = await users.findOne({ email });
        if (existing) {
            return res.status(409).json({ message: "Ya está registrado este email" });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        await users.insertOne({
            username,
            email,
            passwordHash,
            createdAt: new Date()
        });

        return res.status(201).json({ message: "User created" });

    } catch (err) {
        console.error("Error en REGISTER:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
});

//login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const users = coleccion();

        if (!email || !password) {
            return res.status(400).json({ message: "Missing fields" });
        }
        const user = await users.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const passOk = await bcrypt.compare(password, user.passwordHash);
        if (!passOk) {
            return res.status(401).json({ message: "Token inválido" });
        }
        const token = jwt.sign(
            { id: user._id?.toString(), email },
            SECRET as string,
            { expiresIn: "1h" }
        );

        return res.status(200).json({ token });

    } catch (err) {
        console.error("Error en login:", err);
    }
});

export default router;