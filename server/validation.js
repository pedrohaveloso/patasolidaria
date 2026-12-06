const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value) {
  if (typeof value !== "string" || !DATE_FORMAT.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function validateDonor(data = {}) {
  const { name, email, phone } = data;
  if (typeof name !== "string" || name.trim() === "") return "Nome é obrigatório";
  if (name.trim().length > 150) return "Nome deve ter no máximo 150 caracteres";
  if (email !== undefined && email !== null && email !== "") {
    if (typeof email !== "string" || !EMAIL_FORMAT.test(email)) return "E-mail inválido";
    if (email.length > 100) return "E-mail deve ter no máximo 100 caracteres";
  }
  if (phone !== undefined && phone !== null && String(phone).length > 20) {
    return "Telefone deve ter no máximo 20 caracteres";
  }
  return null;
}

export function validateDonation(data = {}) {
  const { donor_id, donated_on, notes, items } = data;
  if (!Number.isInteger(donor_id)) return "Escolha o doador";
  if (!isRealDate(donated_on)) return "Data da doação inválida (use AAAA-MM-DD)";
  if (notes !== undefined && notes !== null && String(notes).length > 255) {
    return "Observação deve ter no máximo 255 caracteres";
  }
  if (!Array.isArray(items) || items.length === 0) return "Informe pelo menos um insumo";
  for (const item of items) {
    if (!Number.isInteger(item?.supply_id)) return "Escolha o insumo de cada linha";
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      return "A quantidade de cada insumo deve ser um número inteiro maior que zero";
    }
  }
  const ids = items.map((item) => item.supply_id);
  if (new Set(ids).size !== ids.length) return "O mesmo insumo aparece em mais de uma linha";
  return null;
}

export function validateLogin(data = {}) {
  const { email, password } = data;
  if (typeof email !== "string" || email.trim() === "") return "Informe e-mail e senha";
  if (typeof password !== "string" || password === "") return "Informe e-mail e senha";
  return null;
}
