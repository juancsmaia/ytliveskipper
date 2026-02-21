// YouTube Music - Skip Live Tracks
console.log("🚀 Skip Live iniciado");

const LANGUAGE_PATTERNS = {
  pt: ["ao vivo", "ao-vivo", "acustico", "acústico"],
  en: ["live", "live at", "concert"],
  es: ["en vivo", "directo"],
  fr: ["en direct", "concert"],
  de: ["live", "konzert"]
};

let lastTitle = "";

// Monta regex a partir dos idiomas
function buildRegexFromLanguages(languages) {
  const patterns = [];

  if (languages?.pt) patterns.push(...LANGUAGE_PATTERNS.pt);
  if (languages?.en) patterns.push(...LANGUAGE_PATTERNS.en);

  if (patterns.length === 0) {
    patterns.push(...LANGUAGE_PATTERNS.pt, ...LANGUAGE_PATTERNS.en);
  }

  const escaped = patterns.map(p =>
    p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );

  return new RegExp(`(${escaped.join("|")})`, "i");
}

function getCurrentTitle() {
  const el = document.querySelector("ytmusic-player-bar yt-formatted-string");
  return el ? el.textContent.trim() : null;
}

function incrementCounter() {
  chrome.storage.sync.get(["counter"], data => {
    chrome.storage.sync.set({ counter: (data.counter || 0) + 1 });
  });
}

function skipTrack() {
  const btn = document.querySelector(
    "ytmusic-player-bar yt-icon-button:nth-of-type(5) button"
  );
  if (!btn) return;
  btn.click();
  incrementCounter();
}

function shouldSkip(title, settings) {
  const regex = buildRegexFromLanguages(settings.languages || { pt: true, en: true });
  return regex.test(title);
}

function handleTrackChange() {
  const title = getCurrentTitle();
  if (!title || title === lastTitle) return;

  lastTitle = title;
  console.log("🎵 Tocando:", title);

  chrome.storage.sync.get(["enabled", "languages"], settings => {
    if (settings.enabled === false) return;
    if (shouldSkip(title, settings)) {
      setTimeout(skipTrack, 400);
    }
  });
}

function observeTitle() {
  const el = document.querySelector("ytmusic-player-bar yt-formatted-string");
  if (!el) {
    setTimeout(observeTitle, 1000);
    return;
  }

  const observer = new MutationObserver(handleTrackChange);
  observer.observe(el, {
    childList: true,
    subtree: true,
    characterData: true
  });
}

setInterval(handleTrackChange, 2000);
observeTitle();