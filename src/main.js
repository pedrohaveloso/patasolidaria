import "./style.css";

const app = document.querySelector("#app");
app.innerHTML = `
  <h1>PataSolidária</h1>
  <p>Status da API: <strong id="status">verificando...</strong></p>
`;

async function checkApi() {
  const status = document.querySelector("#status");
  try {
    const response = await fetch("/api/health");
    const data = await response.json();
    status.textContent = `${data.status} (${data.time})`;
  } catch {
    status.textContent = "API fora do ar";
  }
}

await checkApi();
