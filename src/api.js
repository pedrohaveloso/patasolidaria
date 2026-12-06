const TOKEN_KEY = "patasolidaria_token";
const USER_KEY = "patasolidaria_user";

export const readToken = () => localStorage.getItem(TOKEN_KEY);
export const readUserName = () => localStorage.getItem(USER_KEY);

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request(method, path, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  const token = readToken();
  if (token) options.headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    throw new Error("Sem conexão com o servidor. Confira se o frontend está rodando.");
  }

  if (response.status === 401 && token) {
    logout();
    window.dispatchEvent(new Event("session-expired"));
  }
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.erro ?? `A API não respondeu (erro ${response.status}). Ela está rodando?`,
    );
  }
  return data;
}

export async function login(email, password) {
  const data = await request("POST", "/auth/login", { email, password });
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USER_KEY, data.user.name);
  return data.user;
}

export const checkHealth = () => request("GET", "/health");
export const listDonors = () => request("GET", "/donors");
export const createDonor = (donor) => request("POST", "/donors", donor);
export const updateDonor = (id, donor) => request("PUT", `/donors/${id}`, donor);
export const deleteDonor = (id) => request("DELETE", `/donors/${id}`);
export const listSupplies = () => request("GET", "/supplies");
export const listDonations = () => request("GET", "/donations");
export const createDonation = (donation) => request("POST", "/donations", donation);
