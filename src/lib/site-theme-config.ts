export const SITE_THEME_STORAGE_KEY = "field-notes-theme";

export const initializeSiteTheme = `
(() => {
  const root = document.documentElement;
  const key = ${JSON.stringify(SITE_THEME_STORAGE_KEY)};
  const system = window.matchMedia("(prefers-color-scheme: dark)");

  function apply(preference) {
    if (preference === "light" || preference === "dark") {
      root.dataset.themePreference = preference;
    } else {
      delete root.dataset.themePreference;
    }
    root.dataset.theme =
      root.dataset.themePreference || (system.matches ? "dark" : "light");
  }

  let saved;
  try {
    saved = localStorage.getItem(key);
  } catch {}

  apply(saved);
  system.addEventListener("change", () => apply(root.dataset.themePreference));
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) {
      apply(event.newValue);
    }
  });
})();
`;
