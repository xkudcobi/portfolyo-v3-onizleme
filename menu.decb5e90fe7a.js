const button = document.querySelector(".burger-button");
const menu = document.querySelector(".burger-mobile");
const mobileLayout = matchMedia("(max-width: 768px)");

function toggleMenu(open) {
  button.classList.toggle("is-open", open);
  button.setAttribute("aria-expanded", String(open));
  button.setAttribute("aria-label", open ? button.dataset.openLabel : button.dataset.closedLabel);
  menu.classList.toggle("is-open", open);
  menu.inert = !open;
  document.body.classList.toggle("menu-open", open);
}

button.addEventListener("click", () => toggleMenu(menu.inert));
menu.querySelector(".burger-mobile-overlay").addEventListener("click", () => toggleMenu(false));
mobileLayout.addEventListener("change", () => toggleMenu(false));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !menu.inert) {
    toggleMenu(false);
    button.focus();
  }
});
