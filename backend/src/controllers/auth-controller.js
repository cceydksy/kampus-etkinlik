import bcrypt from "bcryptjs";
import { User } from "../models/user-model.js";

// POST /auth/register
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};
    if (!name || !email || !password) {
      return res.status(400)
        .json({ error: { message: "Name, email and password are required" } });
    }
    if (String(password).length < 6) {
      return res.status(400)
        .json({ error: { message: "Password must be at least 6 characters" } });
    }
    const varMi = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (varMi) {
      return res.status(409).json({ error: { message: "Email is already registered" } });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) {
      // aynı anda iki kayıt: unique index yakaladı
      return res.status(409).json({ error: { message: "Email is already registered" } });
    }
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}
