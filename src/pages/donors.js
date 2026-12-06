import { createDonor, deleteDonor, listDonors, updateDonor } from "../api.js";
import { el, hideMessage, placeholderItem, showMessage } from "../ui.js";

export async function donorsScreen(app) {
  app.innerHTML = `
    <h1 class="display">Doadores</h1>
    <div class="donors-layout">
      <form id="donor-form" class="panel">
        <h2 id="form-title">Novo doador</h2>
        <label>
          Nome
          <input name="name" required maxlength="150" autocomplete="name" />
        </label>
        <label>
          E-mail <span class="optional">(opcional)</span>
          <input name="email" type="email" maxlength="100" autocomplete="email" />
        </label>
        <label>
          Telefone <span class="optional">(opcional)</span>
          <input name="phone" type="tel" maxlength="20" autocomplete="tel" />
        </label>
        <div class="actions">
          <button type="submit">Cadastrar doador</button>
          <button type="button" id="cancel-edit" class="secondary" hidden>Cancelar edição</button>
        </div>
        <p id="form-message" class="message" role="status" hidden></p>
      </form>

      <section aria-labelledby="list-title">
        <h2 id="list-title">Cadastrados</h2>
        <p id="list-message" class="message" role="status" hidden></p>
        <ul id="donor-list" class="record-list"></ul>
      </section>
    </div>

    <dialog id="confirm-delete" aria-labelledby="confirm-title">
      <form method="dialog">
        <h2 id="confirm-title">Excluir doador?</h2>
        <p id="confirm-text"></p>
        <div class="actions">
          <button value="cancel" class="secondary">Manter</button>
          <button value="confirm" class="danger">Excluir</button>
        </div>
      </form>
    </dialog>
  `;

  const form = app.querySelector("#donor-form");
  const title = app.querySelector("#form-title");
  const submitButton = form.querySelector('button[type="submit"]');
  const cancelButton = app.querySelector("#cancel-edit");
  const formMessage = app.querySelector("#form-message");
  const listMessage = app.querySelector("#list-message");
  const list = app.querySelector("#donor-list");
  const dialog = app.querySelector("#confirm-delete");
  let editingId = null;

  async function load() {
    list.replaceChildren(placeholderItem("Carregando doadores..."));
    try {
      const donors = await listDonors();
      if (donors.length === 0) {
        list.replaceChildren(
          placeholderItem(
            "Nenhum doador cadastrado ainda. Use o formulário para cadastrar o primeiro.",
          ),
        );
        return;
      }
      list.replaceChildren(...donors.map(donorItem));
    } catch (error) {
      list.replaceChildren();
      showMessage(listMessage, error.message, "error");
    }
  }

  function donorItem(donor) {
    return el(
      "li",
      { class: "record" },
      el(
        "div",
        { class: "record-body" },
        el("strong", {}, donor.name),
        el("span", { class: donor.email ? "" : "muted" }, donor.email ?? "sem e-mail"),
        el("span", { class: donor.phone ? "" : "muted" }, donor.phone ?? "sem telefone"),
      ),
      el(
        "div",
        { class: "actions" },
        el(
          "button",
          { type: "button", class: "secondary", onclick: () => startEditing(donor) },
          "Editar",
          el("span", { class: "visually-hidden" }, ` ${donor.name}`),
        ),
        el(
          "button",
          { type: "button", class: "danger", onclick: () => confirmDelete(donor) },
          "Excluir",
          el("span", { class: "visually-hidden" }, ` ${donor.name}`),
        ),
      ),
    );
  }

  function startEditing(donor) {
    editingId = donor.id;
    form.elements.name.value = donor.name;
    form.elements.email.value = donor.email ?? "";
    form.elements.phone.value = donor.phone ?? "";
    title.textContent = `Editar ${donor.name}`;
    submitButton.textContent = "Salvar alterações";
    cancelButton.hidden = false;
    hideMessage(formMessage);
    form.scrollIntoView({ block: "start" });
    form.elements.name.focus();
  }

  function resetForm() {
    editingId = null;
    form.reset();
    title.textContent = "Novo doador";
    submitButton.textContent = "Cadastrar doador";
    cancelButton.hidden = true;
  }

  function confirmDelete(donor) {
    hideMessage(listMessage);
    app.querySelector("#confirm-text").textContent =
      `${donor.name} sai da lista de doadores. Isso não pode ser desfeito.`;
    dialog.returnValue = "";
    dialog.onclose = async () => {
      if (dialog.returnValue !== "confirm") return;
      try {
        await deleteDonor(donor.id);
        showMessage(listMessage, `${donor.name} foi excluído.`);
        if (editingId === donor.id) resetForm();
        await load();
      } catch (error) {
        showMessage(listMessage, error.message, "error");
      }
    };
    dialog.showModal();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const donor = Object.fromEntries(new FormData(form));
    submitButton.disabled = true;
    hideMessage(formMessage);
    try {
      if (editingId) {
        await updateDonor(editingId, donor);
        showMessage(formMessage, `Alterações de ${donor.name.trim()} salvas.`);
      } else {
        const created = await createDonor(donor);
        showMessage(formMessage, `${created.name} foi cadastrado.`);
      }
      resetForm();
      await load();
    } catch (error) {
      showMessage(formMessage, error.message, "error");
    } finally {
      submitButton.disabled = false;
    }
  });

  cancelButton.addEventListener("click", () => {
    resetForm();
    hideMessage(formMessage);
  });

  await load();
}
