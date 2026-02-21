document.addEventListener("DOMContentLoaded", () => {
  // ===== i18n =====
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    el.textContent = chrome.i18n.getMessage(key);
  });

  // ===== Elementos =====
  const enabledEl = document.getElementById("enabled");
  const counterEl = document.getElementById("counter");
  const resetBtn = document.getElementById("resetCounter");
  const langCheckboxes = document.querySelectorAll("[data-lang]");

  // ===== Load =====
  chrome.storage.sync.get(
    ["enabled", "counter", "languages"],
    data => {
      enabledEl.checked = data.enabled !== false;
      counterEl.textContent = data.counter || 0;

      const languages = data.languages || {};
      langCheckboxes.forEach(cb => {
        cb.checked = !!languages[cb.dataset.lang];
      });
    }
  );

  // ===== Events =====
  enabledEl.addEventListener("change", () => {
    chrome.storage.sync.set({ enabled: enabledEl.checked });
  });

  resetBtn.addEventListener("click", () => {
    chrome.storage.sync.set({ counter: 0 });
    counterEl.textContent = 0;
  });

  langCheckboxes.forEach(cb => {
    cb.addEventListener("change", () => {
      const languages = {};
      langCheckboxes.forEach(c => {
        languages[c.dataset.lang] = c.checked;
      });
      chrome.storage.sync.set({ languages });
    });
  });
});

// ===== Tema automático (light / dark) =====
function applyTheme() {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.body.dataset.theme = prefersDark ? "dark" : "light";
}

// Aplica ao carregar
applyTheme();

// Escuta mudança do sistema
window.matchMedia("(prefers-color-scheme: dark)").addEventListener(
  "change",
  applyTheme
);