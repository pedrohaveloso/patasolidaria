import "@fontsource-variable/atkinson-hyperlegible-next";
import "@fontsource-variable/big-shoulders-display";
import "./style.css";
import { checkHealth, logout, readToken, readUserName } from "./api.js";
import { donationsScreen, newDonationScreen } from "./pages/donations.js";
import { donorsScreen } from "./pages/donors.js";
import { loginScreen } from "./pages/login.js";

const app = document.querySelector("#app");
const topbar = document.querySelector(".topbar");
const tabs = document.querySelector(".tabs");

const routes = {
  "#/doadores": { screen: donorsScreen, title: "Doadores" },
  "#/doacoes/nova": { screen: newDonationScreen, title: "Registrar doação" },
  "#/doacoes": { screen: donationsScreen, title: "Doações" },
};

function setChromeVisible(visible) {
  topbar.hidden = !visible;
  tabs.hidden = !visible;
  document.body.classList.toggle("signed-in", visible);
}

function showLogin(notice) {
  setChromeVisible(false);
  document.title = "Entrar · PataSolidária";
  loginScreen(app, navigate, notice);
}

async function navigate() {
  if (!readToken()) {
    showLogin();
    return;
  }
  setChromeVisible(true);
  document.querySelector("#user-name").textContent = readUserName();

  const hash = routes[location.hash] ? location.hash : "#/doadores";
  for (const link of tabs.querySelectorAll("a")) {
    if (link.getAttribute("href") === hash) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  document.title = `${routes[hash].title} · PataSolidária`;
  await routes[hash].screen(app);
}

document.querySelector("#logout").addEventListener("click", () => {
  logout();
  showLogin();
});

window.addEventListener("session-expired", () => {
  showLogin("Sua sessão expirou. Entre de novo para continuar.");
});

window.addEventListener("hashchange", async () => {
  await navigate();
  app.focus();
});

await navigate();

const apiStatus = document.querySelector("#api-status");
try {
  const health = await checkHealth();
  apiStatus.textContent = `${health.status}, banco: ${health.database}`;
} catch {
  apiStatus.textContent = "fora do ar";
}
