import { login } from "../api.js";
import { hideMessage, showMessage } from "../ui.js";

export function loginScreen(root, onLogin, notice) {
  root.innerHTML = `
    <section class="login">
      <h1 class="display">
        <img src="/favicon.svg" alt="" width="56" height="56" />
        PataSolidária
      </h1>
      <p class="lead">Doações do abrigo, registradas na hora em que chegam.</p>
      <form id="login-form" class="panel" novalidate>
        <label>
          E-mail
          <input name="email" type="email" required autocomplete="username" />
        </label>
        <label>
          Senha
          <input name="password" type="password" required autocomplete="current-password" />
        </label>
        <p id="login-message" class="message" role="status" hidden></p>
        <button type="submit">Entrar</button>
      </form>
    </section>
  `;
  const form = root.querySelector("#login-form");
  const message = root.querySelector("#login-message");
  const button = form.querySelector("button");

  if (notice) showMessage(message, notice, "error");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    button.disabled = true;
    hideMessage(message);
    try {
      await login(form.elements.email.value.trim(), form.elements.password.value);
      onLogin();
    } catch (error) {
      showMessage(message, error.message, "error");
      form.elements.password.value = "";
      form.elements.password.focus();
    } finally {
      button.disabled = false;
    }
  });

  form.elements.email.focus();
}
