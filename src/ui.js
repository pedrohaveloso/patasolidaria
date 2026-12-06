export function el(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (name.startsWith("on")) element.addEventListener(name.slice(2), value);
    else if (value === true) element.setAttribute(name, "");
    else if (value !== false && value !== null && value !== undefined) {
      element.setAttribute(name, value);
    }
  }
  element.append(...children.filter((child) => child !== null && child !== undefined));
  return element;
}

export function showMessage(box, text, kind = "success") {
  box.textContent = text;
  box.className = `message ${kind}`;
  box.hidden = false;
}

export function hideMessage(box) {
  box.hidden = true;
}

export const placeholderItem = (text) => el("li", { class: "placeholder" }, text);

export function formatDate(isoDate) {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

export function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

const IRREGULAR_PLURALS = { galão: "galões" };

export function pluralizeUnit(unit, quantity) {
  if (quantity === 1) return unit;
  return IRREGULAR_PLURALS[unit] ?? `${unit}s`;
}

export function quantityTag(quantity, unit) {
  return el(
    "span",
    { class: "tag" },
    el("strong", {}, String(quantity)),
    " ",
    pluralizeUnit(unit, quantity),
  );
}
