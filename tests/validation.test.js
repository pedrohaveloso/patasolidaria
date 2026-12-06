import { describe, expect, it } from "vite-plus/test";
import { validateDonation, validateDonor, validateLogin } from "../server/validation.js";

describe("validateDonor", () => {
  it("accepts a donor with only a name", () => {
    expect(validateDonor({ name: "Rafael Toledo" })).toBeNull();
  });

  it("accepts empty optional fields", () => {
    expect(validateDonor({ name: "Ana", email: "", phone: "" })).toBeNull();
  });

  it.each([
    [undefined, "Nome é obrigatório"],
    [{}, "Nome é obrigatório"],
    [{ name: "   " }, "Nome é obrigatório"],
    [{ name: 42 }, "Nome é obrigatório"],
    [{ name: "a".repeat(151) }, "Nome deve ter no máximo 150 caracteres"],
    [{ name: "Ana", email: "ana@" }, "E-mail inválido"],
    [{ name: "Ana", email: 12 }, "E-mail inválido"],
    [{ name: "Ana", email: `${"a".repeat(95)}@x.com` }, "E-mail deve ter no máximo 100 caracteres"],
    [{ name: "Ana", phone: "1".repeat(21) }, "Telefone deve ter no máximo 20 caracteres"],
  ])("rejects %j", (data, message) => {
    expect(validateDonor(data)).toBe(message);
  });

  it("accepts the maximum name length", () => {
    expect(validateDonor({ name: "a".repeat(150) })).toBeNull();
  });
});

describe("validateDonation", () => {
  const valid = {
    donor_id: 1,
    donated_on: "2026-11-30",
    items: [
      { supply_id: 1, quantity: 2 },
      { supply_id: 2, quantity: 1 },
    ],
  };

  it("accepts a valid donation", () => {
    expect(validateDonation(valid)).toBeNull();
  });

  it("accepts a leap day", () => {
    expect(validateDonation({ ...valid, donated_on: "2028-02-29" })).toBeNull();
  });

  it.each([
    [{ ...valid, donor_id: "1" }, "Escolha o doador"],
    [{ ...valid, donated_on: "30/11/2026" }, "Data da doação inválida (use AAAA-MM-DD)"],
    [{ ...valid, donated_on: "2026-02-30" }, "Data da doação inválida (use AAAA-MM-DD)"],
    [{ ...valid, donated_on: "2027-02-29" }, "Data da doação inválida (use AAAA-MM-DD)"],
    [{ ...valid, donated_on: undefined }, "Data da doação inválida (use AAAA-MM-DD)"],
    [{ ...valid, notes: "x".repeat(256) }, "Observação deve ter no máximo 255 caracteres"],
    [{ ...valid, items: [] }, "Informe pelo menos um insumo"],
    [{ ...valid, items: "1" }, "Informe pelo menos um insumo"],
    [{ ...valid, items: [null] }, "Escolha o insumo de cada linha"],
    [{ ...valid, items: [{ supply_id: "1", quantity: 1 }] }, "Escolha o insumo de cada linha"],
    [
      { ...valid, items: [{ supply_id: 1, quantity: 0 }] },
      "A quantidade de cada insumo deve ser um número inteiro maior que zero",
    ],
    [
      { ...valid, items: [{ supply_id: 1, quantity: 1.5 }] },
      "A quantidade de cada insumo deve ser um número inteiro maior que zero",
    ],
    [
      {
        ...valid,
        items: [
          { supply_id: 1, quantity: 1 },
          { supply_id: 1, quantity: 3 },
        ],
      },
      "O mesmo insumo aparece em mais de uma linha",
    ],
  ])("rejects %j", (data, message) => {
    expect(validateDonation(data)).toBe(message);
  });

  it("rejects a missing body", () => {
    expect(validateDonation()).toBe("Escolha o doador");
  });
});

describe("validateLogin", () => {
  it("accepts e-mail and password", () => {
    expect(validateLogin({ email: "a@exemplo.com", password: "x" })).toBeNull();
  });

  it.each([
    [undefined],
    [{}],
    [{ email: " ", password: "x" }],
    [{ email: "a@exemplo.com" }],
    [{ email: "a@exemplo.com", password: 1 }],
  ])("rejects %j", (data) => {
    expect(validateLogin(data)).toBe("Informe e-mail e senha");
  });
});
