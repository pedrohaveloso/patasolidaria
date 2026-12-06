import express from "express";
import { auth, authenticate } from "./auth.js";
import { db } from "./db.js";
import { donations } from "./routes/donations.js";
import { donors } from "./routes/donors.js";
import { supplies } from "./routes/supplies.js";

export const app = express();
app.use(express.json());

app.get("/api/health", async (req, res) => {
  let database = "ok";
  try {
    await db.query("SELECT 1");
  } catch {
    database = "sem conexão";
  }
  res.json({ status: "ok", database, app: "PataSolidária", time: new Date().toISOString() });
});

app.use("/api/auth", auth);

app.use("/api", authenticate);
app.use("/api/donors", donors);
app.use("/api/supplies", supplies);
app.use("/api/donations", donations);

app.use("/api", (req, res) => {
  res.status(404).json({ erro: "Rota não encontrada" });
});

app.use((error, req, res, _next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido no corpo da requisição" });
  }
  console.error(error);
  res.status(500).json({ erro: "Erro interno no servidor" });
});
