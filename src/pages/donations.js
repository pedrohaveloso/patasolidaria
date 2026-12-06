import { createDonation, listDonations, listDonors, listSupplies } from "../api.js";
import {
  el,
  formatDate,
  hideMessage,
  placeholderItem,
  quantityTag,
  showMessage,
  today,
} from "../ui.js";

export async function newDonationScreen(app) {
  app.innerHTML = `
    <h1 class="display">Registrar doação</h1>
    <form id="donation-form" class="panel donation-form">
      <div class="field-row">
        <label>
          Doador
          <select name="donor_id" required>
            <option value="">Carregando...</option>
          </select>
        </label>
        <label>
          Data da doação
          <input name="donated_on" type="date" required />
        </label>
      </div>
      <fieldset>
        <legend>Insumos recebidos</legend>
        <div id="supply-rows"></div>
        <button type="button" id="add-row" class="secondary">Adicionar outro insumo</button>
      </fieldset>
      <label>
        Observação <span class="optional">(opcional)</span>
        <textarea name="notes" maxlength="255" rows="2"></textarea>
      </label>
      <div class="actions">
        <button type="submit">Registrar doação</button>
        <a href="#/doacoes">Ver doações registradas</a>
      </div>
      <p id="donation-message" class="message" role="status" hidden></p>
    </form>
  `;

  const form = app.querySelector("#donation-form");
  const donorSelect = form.elements.donor_id;
  const rows = app.querySelector("#supply-rows");
  const submitButton = form.querySelector('button[type="submit"]');
  const message = app.querySelector("#donation-message");
  let catalog = [];

  form.elements.donated_on.value = today();
  form.elements.donated_on.max = today();

  function addRow() {
    const groups = new Map();
    for (const supply of catalog) {
      if (!groups.has(supply.category)) {
        groups.set(supply.category, el("optgroup", { label: supply.category }));
      }
      groups
        .get(supply.category)
        .append(el("option", { value: supply.id }, `${supply.name} (${supply.unit})`));
    }
    const row = el(
      "div",
      { class: "supply-row" },
      el(
        "label",
        {},
        "Insumo",
        el(
          "select",
          { required: true },
          el("option", { value: "" }, "Escolha o insumo"),
          ...groups.values(),
        ),
      ),
      el(
        "label",
        {},
        "Quantidade",
        el("input", {
          type: "number",
          min: "1",
          step: "1",
          value: "1",
          required: true,
          inputmode: "numeric",
        }),
      ),
      el(
        "button",
        { type: "button", class: "secondary", onclick: () => removeRow(row) },
        "Remover",
      ),
    );
    rows.append(row);
    return row;
  }

  function removeRow(row) {
    if (rows.children.length === 1) {
      showMessage(message, "A doação precisa de pelo menos um insumo.", "error");
      return;
    }
    row.remove();
    rows.querySelector("select")?.focus();
  }

  app.querySelector("#add-row").addEventListener("click", () => {
    addRow().querySelector("select").focus();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const donation = {
      donor_id: Number(donorSelect.value),
      donated_on: form.elements.donated_on.value,
      notes: form.elements.notes.value.trim(),
      items: [...rows.querySelectorAll(".supply-row")].map((row) => ({
        supply_id: Number(row.querySelector("select").value),
        quantity: Number(row.querySelector("input").value),
      })),
    };
    submitButton.disabled = true;
    hideMessage(message);
    try {
      const created = await createDonation(donation);
      const donorName = donorSelect.selectedOptions[0].textContent;
      const count = created.items.length;
      showMessage(
        message,
        `Doação de ${donorName} registrada com ${count} ${count === 1 ? "insumo" : "insumos"}.`,
      );
      form.reset();
      form.elements.donated_on.value = today();
      rows.replaceChildren();
      addRow();
    } catch (error) {
      showMessage(message, error.message, "error");
    } finally {
      submitButton.disabled = false;
    }
  });

  try {
    const [donors, supplies] = await Promise.all([listDonors(), listSupplies()]);
    catalog = supplies;
    if (donors.length === 0) {
      donorSelect.replaceChildren(el("option", { value: "" }, "Nenhum doador cadastrado"));
      message.replaceChildren(
        "Cadastre um doador antes de registrar uma doação. ",
        el("a", { href: "#/doadores" }, "Ir para doadores"),
      );
      message.className = "message error";
      message.hidden = false;
      submitButton.disabled = true;
      return;
    }
    donorSelect.replaceChildren(
      el("option", { value: "" }, "Escolha o doador"),
      ...donors.map((donor) => el("option", { value: donor.id }, donor.name)),
    );
    addRow();
  } catch (error) {
    showMessage(message, error.message, "error");
    submitButton.disabled = true;
  }
}

export async function donationsScreen(app) {
  app.innerHTML = `
    <div class="screen-title">
      <h1 class="display">Doações</h1>
      <a class="button" href="#/doacoes/nova">Registrar doação</a>
    </div>
    <p id="summary" class="muted"></p>
    <p id="list-message" class="message" role="status" hidden></p>
    <ul id="donation-list" class="donation-list"></ul>
  `;
  const list = app.querySelector("#donation-list");
  const summary = app.querySelector("#summary");
  const message = app.querySelector("#list-message");

  list.replaceChildren(placeholderItem("Carregando doações..."));
  try {
    const donations = await listDonations();
    if (donations.length === 0) {
      list.replaceChildren(
        placeholderItem(
          "Nenhuma doação registrada ainda. Quando chegar a primeira, registre por aqui.",
        ),
      );
      return;
    }
    summary.textContent =
      donations.length === 1 ? "1 doação registrada" : `${donations.length} doações registradas`;
    list.replaceChildren(...donations.map(donationItem));
  } catch (error) {
    list.replaceChildren();
    showMessage(message, error.message, "error");
  }
}

function donationItem(donation) {
  return el(
    "li",
    { class: "donation" },
    el(
      "div",
      { class: "donation-head" },
      el("strong", {}, donation.donor.name),
      el("time", { datetime: donation.donated_on }, formatDate(donation.donated_on)),
    ),
    el(
      "ul",
      { class: "donation-items" },
      ...donation.items.map((item) =>
        el("li", {}, quantityTag(item.quantity, item.unit), el("span", {}, item.name)),
      ),
    ),
    donation.notes ? el("p", { class: "notes" }, donation.notes) : null,
  );
}
