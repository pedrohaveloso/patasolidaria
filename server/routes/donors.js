import { Router } from "express";
import { db } from "../db.js";
import { validateDonor } from "../validation.js";

export const donors = Router();
const FIELDS = "id, name, email, phone, created_at";

function donorFromBody(body) {
  return {
    name: body.name.trim(),
    email: body.email?.trim() || null,
    phone: body.phone?.trim() || null,
  };
}

donors.get("/", async (req, res) => {
  const [rows] = await db.execute(`SELECT ${FIELDS} FROM donor ORDER BY name`);
  res.json(rows);
});

donors.get("/:id", async (req, res) => {
  const [rows] = await db.execute(`SELECT ${FIELDS} FROM donor WHERE id = ?`, [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ erro: "Doador não encontrado" });
  res.json(rows[0]);
});

donors.post("/", async (req, res) => {
  const error = validateDonor(req.body);
  if (error) return res.status(400).json({ erro: error });
  const { name, email, phone } = donorFromBody(req.body);
  try {
    const [result] = await db.execute("INSERT INTO donor (name, email, phone) VALUES (?, ?, ?)", [
      name,
      email,
      phone,
    ]);
    res.status(201).json({ id: result.insertId, name, email, phone });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") return res.status(409).json({ erro: "E-mail já cadastrado" });
    throw e;
  }
});

donors.put("/:id", async (req, res) => {
  const error = validateDonor(req.body);
  if (error) return res.status(400).json({ erro: error });
  const { name, email, phone } = donorFromBody(req.body);
  try {
    const [result] = await db.execute(
      "UPDATE donor SET name = ?, email = ?, phone = ? WHERE id = ?",
      [name, email, phone, req.params.id],
    );
    if (result.affectedRows === 0) return res.status(404).json({ erro: "Doador não encontrado" });
    res.json({ id: Number(req.params.id), name, email, phone });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") return res.status(409).json({ erro: "E-mail já cadastrado" });
    throw e;
  }
});

donors.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.execute("DELETE FROM donor WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ erro: "Doador não encontrado" });
    res.status(204).end();
  } catch (e) {
    if (e.code === "ER_ROW_IS_REFERENCED_2") {
      return res
        .status(409)
        .json({ erro: "Este doador tem doações registradas e não pode ser excluído" });
    }
    throw e;
  }
});
