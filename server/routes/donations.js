import { Router } from "express";
import { db } from "../db.js";
import { validateDonation } from "../validation.js";

export const donations = Router();

donations.get("/", async (req, res) => {
  const [rows] = await db.execute(`
    SELECT d.id, d.donated_on, d.notes,
           dr.id AS donor_id, dr.name AS donor_name,
           s.id AS supply_id, s.name AS supply_name, s.unit, ds.quantity
    FROM donation d
    JOIN donor dr ON dr.id = d.donor_id
    JOIN donation_supply ds ON ds.donation_id = d.id
    JOIN supply s ON s.id = ds.supply_id
    ORDER BY d.donated_on DESC, d.id DESC, s.name
  `);

  const grouped = new Map();
  for (const row of rows) {
    if (!grouped.has(row.id)) {
      grouped.set(row.id, {
        id: row.id,
        donated_on: row.donated_on,
        notes: row.notes,
        donor: { id: row.donor_id, name: row.donor_name },
        items: [],
      });
    }
    grouped.get(row.id).items.push({
      supply_id: row.supply_id,
      name: row.supply_name,
      unit: row.unit,
      quantity: row.quantity,
    });
  }
  res.json([...grouped.values()]);
});

donations.post("/", async (req, res) => {
  const error = validateDonation(req.body);
  if (error) return res.status(400).json({ erro: error });

  const { donor_id, donated_on, items } = req.body;
  const notes = req.body.notes?.trim() || null;

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute(
      "INSERT INTO donation (donor_id, donated_on, notes) VALUES (?, ?, ?)",
      [donor_id, donated_on, notes],
    );
    for (const item of items) {
      await connection.execute(
        "INSERT INTO donation_supply (donation_id, supply_id, quantity) VALUES (?, ?, ?)",
        [result.insertId, item.supply_id, item.quantity],
      );
    }
    await connection.commit();
    res.status(201).json({ id: result.insertId, donor_id, donated_on, notes, items });
  } catch (e) {
    await connection.rollback();
    if (e.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ erro: "Doador ou insumo não encontrado" });
    }
    throw e;
  } finally {
    connection.release();
  }
});
