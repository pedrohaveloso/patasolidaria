import "dotenv/config";
import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";
import { app } from "../server/app.js";
import { db } from "../server/db.js";

let server;
let baseUrl;
let token;
const createdDonors = [];
const runId = Date.now();

async function call(method, path, body, authorization = token && `Bearer ${token}`) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (authorization) headers.Authorization = authorization;
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  const data = response.status === 204 ? null : await response.json();
  return { status: response.status, data };
}

async function createDonor(fields = {}) {
  const { status, data } = await call("POST", "/api/donors", {
    name: "Doador de teste",
    email: `teste.${runId}.${createdDonors.length}@exemplo.com`,
    ...fields,
  });
  if (status === 201) createdDonors.push(data.id);
  return { status, data };
}

beforeAll(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
  const login = await call("POST", "/api/auth/login", {
    email: "voluntario@exemplo.com",
    password: "patasolidaria123",
  });
  token = login.data.token;
});

afterAll(async () => {
  for (const id of createdDonors) {
    await db.execute("DELETE FROM donation WHERE donor_id = ?", [id]);
    await db.execute("DELETE FROM donor WHERE id = ?", [id]);
  }
  await db.end();
  await new Promise((resolve) => server.close(resolve));
});

describe("health", () => {
  it("reports the database as reachable", async () => {
    const { status, data } = await call("GET", "/api/health");
    expect(status).toBe(200);
    expect(data).toMatchObject({ status: "ok", database: "ok" });
  });
});

describe("authentication", () => {
  it("logs in the demo user and returns a token without the password hash", async () => {
    const { status, data } = await call("POST", "/api/auth/login", {
      email: "voluntario@exemplo.com",
      password: "patasolidaria123",
    });
    expect(status).toBe(200);
    expect(data.token.split(".")).toHaveLength(3);
    expect(data.user).toEqual({ name: "Voluntária Demo", email: "voluntario@exemplo.com" });
  });

  it.each([
    [{ email: "voluntario@exemplo.com", password: "errada" }],
    [{ email: "ninguem@exemplo.com", password: "patasolidaria123" }],
  ])("answers the same 401 for %j", async (credentials) => {
    const { status, data } = await call("POST", "/api/auth/login", credentials, null);
    expect(status).toBe(401);
    expect(data.erro).toBe("E-mail ou senha inválidos");
  });

  it("rejects a login without password with 400", async () => {
    const { status, data } = await call(
      "POST",
      "/api/auth/login",
      { email: "voluntario@exemplo.com" },
      null,
    );
    expect(status).toBe(400);
    expect(data.erro).toBe("Informe e-mail e senha");
  });

  it("refuses protected routes without a token", async () => {
    const { status, data } = await call("POST", "/api/donors", { name: "Sem token" }, null);
    expect(status).toBe(401);
    expect(data.erro).toBe("Token ausente");
    expect((await call("GET", "/api/donations", undefined, null)).status).toBe(401);
  });

  it("refuses a tampered token", async () => {
    const { status, data } = await call("GET", "/api/donors", undefined, `Bearer ${token}x`);
    expect(status).toBe(401);
    expect(data.erro).toBe("Token inválido ou expirado");
  });

  it("refuses a token signed with another secret", async () => {
    const { default: jwt } = await import("jsonwebtoken");
    const forged = jwt.sign({ id: 1, name: "Intruso" }, "outro-segredo");
    expect((await call("GET", "/api/donors", undefined, `Bearer ${forged}`)).status).toBe(401);
  });

  it("refuses an expired token", async () => {
    const { default: jwt } = await import("jsonwebtoken");
    const expired = jwt.sign({ id: 1, name: "Demo" }, process.env.JWT_SECRET, { expiresIn: -10 });
    expect((await call("GET", "/api/donors", undefined, `Bearer ${expired}`)).status).toBe(401);
  });

  it("keeps the health check public", async () => {
    expect((await call("GET", "/api/health", undefined, null)).status).toBe(200);
  });
});

describe("donors", () => {
  it("creates, reads, updates and deletes a donor", async () => {
    const created = await createDonor({ name: "  Lúcia Prado  ", phone: "(14) 99000-0000" });
    expect(created.status).toBe(201);
    expect(created.data.name).toBe("Lúcia Prado");

    const read = await call("GET", `/api/donors/${created.data.id}`);
    expect(read.status).toBe(200);
    expect(read.data.phone).toBe("(14) 99000-0000");

    const updated = await call("PUT", `/api/donors/${created.data.id}`, {
      name: "Lúcia Prado Lima",
      email: "",
    });
    expect(updated.status).toBe(200);
    expect(updated.data).toMatchObject({ name: "Lúcia Prado Lima", email: null, phone: null });

    const listed = await call("GET", "/api/donors");
    expect(listed.data.some((donor) => donor.name === "Lúcia Prado Lima")).toBe(true);

    const removed = await call("DELETE", `/api/donors/${created.data.id}`);
    expect(removed.status).toBe(204);
    expect((await call("GET", `/api/donors/${created.data.id}`)).status).toBe(404);
  });

  it("rejects invalid data with 400", async () => {
    const { status, data } = await call("POST", "/api/donors", { email: "x@exemplo.com" });
    expect(status).toBe(400);
    expect(data.erro).toBe("Nome é obrigatório");
  });

  it("rejects malformed JSON with 400", async () => {
    const { status, data } = await call("POST", "/api/donors", "{ nome: ");
    expect(status).toBe(400);
    expect(data.erro).toBe("JSON inválido no corpo da requisição");
  });

  it("rejects a repeated e-mail with 409 on create and update", async () => {
    const first = await createDonor();
    const repeated = await createDonor({ email: first.data.email });
    expect(repeated.status).toBe(409);

    const other = await createDonor();
    const update = await call("PUT", `/api/donors/${other.data.id}`, {
      name: "Outro",
      email: first.data.email,
    });
    expect(update.status).toBe(409);
  });

  it("answers 404 for a donor that does not exist", async () => {
    expect((await call("GET", "/api/donors/999999")).status).toBe(404);
    expect((await call("PUT", "/api/donors/999999", { name: "Ninguém" })).status).toBe(404);
    expect((await call("DELETE", "/api/donors/999999")).status).toBe(404);
  });

  it("refuses to delete a donor with donations", async () => {
    const { status, data } = await call("DELETE", "/api/donors/1");
    expect(status).toBe(409);
    expect(data.erro).toBe("Este doador tem doações registradas e não pode ser excluído");
  });
});

describe("supplies", () => {
  it("lists the catalog with categories", async () => {
    const { status, data } = await call("GET", "/api/supplies");
    expect(status).toBe(200);
    expect(data.length).toBeGreaterThan(0);
    expect(data[0]).toHaveProperty("category");
  });
});

describe("donations", () => {
  it("registers a donation with several supplies and lists it grouped", async () => {
    const donor = await createDonor();
    const created = await call("POST", "/api/donations", {
      donor_id: donor.data.id,
      donated_on: "2026-12-01",
      notes: "  Feira de adoção  ",
      items: [
        { supply_id: 1, quantity: 3 },
        { supply_id: 5, quantity: 10 },
      ],
    });
    expect(created.status).toBe(201);
    expect(created.data.notes).toBe("Feira de adoção");

    const { data } = await call("GET", "/api/donations");
    const listed = data.find((donation) => donation.id === created.data.id);
    expect(listed.donor.name).toBe("Doador de teste");
    expect(listed.items).toHaveLength(2);
  });

  it("rolls back everything when one supply does not exist", async () => {
    const donor = await createDonor();
    const { status, data } = await call("POST", "/api/donations", {
      donor_id: donor.data.id,
      donated_on: "2026-12-01",
      items: [
        { supply_id: 1, quantity: 1 },
        { supply_id: 999999, quantity: 1 },
      ],
    });
    expect(status).toBe(400);
    expect(data.erro).toBe("Doador ou insumo não encontrado");
    const [rows] = await db.execute("SELECT COUNT(*) AS total FROM donation WHERE donor_id = ?", [
      donor.data.id,
    ]);
    expect(rows[0].total).toBe(0);
  });

  it("rejects an unknown donor with 400", async () => {
    const { status } = await call("POST", "/api/donations", {
      donor_id: 999999,
      donated_on: "2026-12-01",
      items: [{ supply_id: 1, quantity: 1 }],
    });
    expect(status).toBe(400);
  });

  it("rejects an invalid donation with 400", async () => {
    const { status, data } = await call("POST", "/api/donations", { donor_id: 1, items: [] });
    expect(status).toBe(400);
    expect(data.erro).toBe("Data da doação inválida (use AAAA-MM-DD)");
  });
});

describe("unknown routes", () => {
  it("answers 404 in JSON", async () => {
    const { status, data } = await call("GET", "/api/nada");
    expect(status).toBe(404);
    expect(data.erro).toBe("Rota não encontrada");
  });
});
