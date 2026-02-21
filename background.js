// Background - Badge Controller

function updateBadge() {
  chrome.storage.sync.get(["enabled", "counter"], data => {
    if (data.enabled === false) {
      chrome.action.setBadgeText({ text: "OFF" });
      chrome.action.setBadgeBackgroundColor({ color: "#6b7280" });
      return;
    }

    const text = data.counter > 0 ? String(data.counter) : "ON";
    chrome.action.setBadgeText({ text });
    chrome.action.setBadgeBackgroundColor({ color: "#22c55e" });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(["enabled"], data => {
    if (data.enabled !== undefined) return;

    // Detecta idioma do navegador
    const uiLang = chrome.i18n.getUILanguage(); // ex: pt-BR, en-US
    const lang = uiLang.split("-")[0];

    // Defaults inteligentes
    let languages = { en: true };

    if (lang === "pt") languages = { pt: true, en: true };
    else if (lang === "es") languages = { es: true, en: true };
    else if (lang === "fr") languages = { fr: true, en: true };
    else if (lang === "de") languages = { de: true, en: true };

    chrome.storage.sync.set({
      enabled: true,
      counter: 0,
      languages
    });
  });

  updateBadge();
});

chrome.storage.onChanged.addListener(() => {
  updateBadge();
});