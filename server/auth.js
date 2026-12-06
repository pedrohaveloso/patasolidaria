import bcrypt from "bcryptjs";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { db } from "./db.js";
import { validateLogin } from "./validation.js";

export const auth = Router();

auth.post("/login", async (req, res) => {
  const error = validateLogin(req.body);
  if (error) return res.status(400).json({ erro: error });

  const [rows] = await db.execute(
    "SELECT id, name, email, password_hash FROM app_user WHERE email = ?",
    [req.body.email],
  );
  const user = rows[0];
  const passwordMatches = user && (await bcrypt.compare(req.body.password, user.password_hash));
  if (!passwordMatches) return res.status(401).json({ erro: "E-mail ou senha inválidos" });

  const token = jwt.sign({ id: user.id, name: user.name }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "8h",
  });
  res.json({ token, user: { name: user.name, email: user.email } });
});

export function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) return res.status(401).json({ erro: "Token ausente" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ erro: "Token inválido ou expirado" });
  }
}
