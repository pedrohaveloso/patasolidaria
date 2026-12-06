import { Router } from "express";
import { db } from "../db.js";

export const supplies = Router();

supplies.get("/", async (req, res) => {
  const [rows] = await db.execute(`
    SELECT s.id, s.name, s.unit, c.name AS category
    FROM supply s
    JOIN category c ON c.id = s.category_id
    ORDER BY c.name, s.name
  `);
  res.json(rows);
});
