const LANG_CATALOG = [
  { code: "fr", label: "Français", url: "data/petit_journal_fr.json" },
  { code: "mg", label: "Malagasy", url: "data/petit_journal_mg.json" }
];

const EDITORIAL_THEMES = [
  { label: "Miséricorde divine", keys: ["miséricorde", "misericordieux", "miséricordieux"] },
  { label: "Confiance en Dieu", keys: ["confiance", "abandon", "abandonne", "volonté"] },
  { label: "Prière et contemplation", keys: ["prière", "prier", "contemplation", "adoration", "silence"] },
  { label: "Pardon, conversion et réconciliation", keys: ["pardon", "conversion", "repentir", "péché", "réconciliation"] },
  { label: "Amour du prochain et œuvres de miséricorde", keys: ["prochain", "charité", "amour", "pauvres", "aumône"] },
  { label: "Souffrance, épreuves et espérance", keys: ["souffrance", "épreuve", "croix", "douleur", "espérance"], note: "Lecture contextualisée : la souffrance n’est pas à rechercher sans aide." },
  { label: "Passion du Christ et Eucharistie", keys: ["passion", "eucharistie", "hostie", "sang", "calvaire"] },
  { label: "Sacrements", keys: ["sacrement", "confession", "communion", "pénitence", "absolution"] },
  { label: "Marie et les saints", keys: ["marie", "vierge", "mère de dieu", "saint", "anges"] },
  { label: "Humilité, obéissance et discernement", keys: ["humilité", "humble", "obéissance", "discernement", "orgueil"] },
  { label: "Vocation", keys: ["vocation", "congrégation", "couvent", "appel", "quotidien"] },
  { label: "Mort, jugement et espérance éternelle", keys: ["mort", "jugement", "éternité", "éternelle", "ciel", "purgatoire"] }
];

const state = {
  lang: "fr",
  datasets: {},
  entries: [],
  filtered: [],
  index: 0,
  pics: [],
  lastPic: "",
  themeNote: ""
};

const el = {
  search: document.getElementById("search-input"),
  chapter: document.getElementById("chapter-select"),
  lang: document.getElementById("lang-select"),
  prev: document.getElementById("prev-btn"),
  random: document.getElementById("random-btn"),
  next: document.getElementById("next-btn"),
  status: document.getElementById("status-line"),
  picWrap: document.getElementById("pic-wrap"),
  pic: document.getElementById("excerpt-pic"),
  refBadge: document.getElementById("ref-badge"),
  langBadge: document.getElementById("lang-badge"),
  text: document.getElementById("excerpt-text"),
  copy: document.getElementById("copy-btn"),
  share: document.getElementById("share-btn"),
  toast: document.getElementById("toast"),
  offline: document.getElementById("offline-badge")
};

function flattenDataset(data) {
  const list = [];
  (data.chapitres || []).forEach((ch) => {
    (ch.entrees || []).forEach((item) => {
      list.push({
        chapitreNum: ch.numero,
        chapitreTitre: ch.titre,
        numero: String(item.numero),
        paragraphes: item.paragraphes || []
      });
    });
  });
  return list;
}

function populateChapters(data) {
  el.chapter.innerHTML = '<option value="all">Tous les cahiers</option>';
  (data.chapitres || []).forEach((ch) => {
    const opt = document.createElement("option");
    opt.value = String(ch.numero);
    opt.textContent = ch.titre || `Cahier ${ch.numero}`;
    el.chapter.appendChild(opt);
  });
}

function pickRandomPic() {
  if (!state.pics.length) return "";
  if (state.pics.length === 1) return state.pics[0];
  let chosen = state.lastPic;
  while (chosen === state.lastPic) {
    chosen = state.pics[Math.floor(Math.random() * state.pics.length)];
  }
  state.lastPic = chosen;
  return chosen;
}

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.remove("hidden");
  setTimeout(() => el.toast.classList.add("hidden"), 2200);
}

function render() {
  const total = state.filtered.length;
  const prefix = state.themeNote ? `${state.themeNote} · ` : "";
  el.status.textContent = total
    ? `${prefix}${state.index + 1} / ${total} extrait(s)`
    : `${prefix}Aucun extrait trouvé.`;

  if (!total) {
    el.refBadge.textContent = "—";
    el.text.innerHTML = "<p>Aucun extrait ne correspond à votre recherche.</p>";
    el.picWrap.classList.add("hidden");
    return;
  }

  const item = state.filtered[state.index];
  el.refBadge.textContent = `${item.chapitreTitre} · § ${item.numero}`;
  el.langBadge.textContent = state.lang.toUpperCase();

  el.text.innerHTML = "";
  item.paragraphes.forEach((p) => {
    const pEl = document.createElement("p");
    pEl.textContent = p;
    el.text.appendChild(pEl);
  });

  const picUrl = pickRandomPic();
  if (picUrl) {
    el.pic.src = picUrl;
    el.picWrap.classList.remove("hidden");
  } else {
    el.picWrap.classList.add("hidden");
  }

  history.replaceState(null, "", `#${state.lang}-${item.numero}`);
  document.dispatchEvent(new CustomEvent("pj:render", { detail: { item, lang: state.lang } }));
}

function applyFilters(targetNumero) {
  const q = el.search.value.trim().toLowerCase();
  const ch = el.chapter.value;
  const matchedTheme = q ? EDITORIAL_THEMES.find((th) => th.label.toLowerCase().includes(q) || th.keys.some((k) => q === k)) : null;
  const terms = matchedTheme ? matchedTheme.keys : (q ? [q] : []);
  state.themeNote = matchedTheme ? (matchedTheme.note ? `Classification éditoriale non officielle — ${matchedTheme.note}` : "Classification éditoriale non officielle") : "";

  state.filtered = state.entries.filter((e) => {
    if (ch !== "all" && String(e.chapitreNum) !== ch) return false;
    if (!q) return true;
    if (e.numero.toLowerCase() === q) return true;
    return e.paragraphes.some((p) => {
      const low = p.toLowerCase();
      return terms.some((term) => low.includes(term));
    });
  });

  if (targetNumero) {
    const found = state.filtered.findIndex((e) => e.numero === targetNumero);
    state.index = found >= 0 ? found : 0;
  } else {
    state.index = 0;
  }
  render();
}

function loadLanguage(code, targetNumero) {
  state.lang = code;
  const data = state.datasets[code];
  state.entries = flattenDataset(data);
  populateChapters(data);
  applyFilters(targetNumero);
}

function detectPreferredLang(available) {
  const codes = available.map((l) => l.code);
  const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "fr"]).map((l) => l.toLowerCase().split("-")[0]);
  for (const l of langs) {
    if (codes.includes(l)) return l;
  }
  const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").toLowerCase();
  if (tz.includes("antananarivo") && codes.includes("mg")) return "mg";
  return codes.includes("fr") ? "fr" : (codes[0] || "fr");
}

async function init() {
  try {
    const picsRes = await fetch("data/pics.json");
    if (picsRes.ok) state.pics = await picsRes.json();
  } catch (_) {}

  for (const item of LANG_CATALOG) {
    try {
      const res = await fetch(item.url);
      if (res.ok) state.datasets[item.code] = await res.json();
    } catch (_) {}
  }

  const available = LANG_CATALOG.filter((l) => state.datasets[l.code]);
  if (available.length > 1) {
    available.forEach((l) => {
      const opt = document.createElement("option");
      opt.value = l.code;
      opt.textContent = l.label;
      el.lang.appendChild(opt);
    });
    el.lang.classList.remove("hidden");
  }

  const hash = location.hash.replace("#", "");
  const parts = hash.split("-");
  const initLang = state.datasets[parts[0]] ? parts[0] : detectPreferredLang(available);
  const initNum = parts.length > 1 ? parts.slice(1).join("-") : (parts[0] && !state.datasets[parts[0]] ? parts[0] : "");

  if (state.datasets[initLang]) {
    el.lang.value = initLang;
    loadLanguage(initLang, initNum);
    if (!initNum && state.filtered.length) {
      state.index = Math.floor(Math.random() * state.filtered.length);
      render();
    }
  } else {
    el.text.innerHTML = "<p>Impossible de charger les extraits.</p>";
  }
}

el.prev.addEventListener("click", () => {
  if (!state.filtered.length) return;
  state.index = (state.index - 1 + state.filtered.length) % state.filtered.length;
  render();
});

el.next.addEventListener("click", () => {
  if (!state.filtered.length) return;
  state.index = (state.index + 1) % state.filtered.length;
  render();
});

el.random.addEventListener("click", () => {
  if (!state.filtered.length) return;
  state.index = Math.floor(Math.random() * state.filtered.length);
  render();
});

el.search.addEventListener("input", () => applyFilters());
el.chapter.addEventListener("change", () => applyFilters());
el.lang.addEventListener("change", () => loadLanguage(el.lang.value));

el.copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    showToast("Lien copié !");
  } catch (_) {
    showToast("Copiez l'adresse depuis la barre du navigateur.");
  }
});

el.share.addEventListener("click", async () => {
  const item = state.filtered[state.index];
  if (!item) return;
  if (navigator.share) {
    try {
      await navigator.share({
        title: `Petit Journal — § ${item.numero}`,
        text: item.paragraphes[0] || "",
        url: location.href
      });
      return;
    } catch (_) {}
  }
  el.copy.click();
});

function updateOnline() {
  el.offline.classList.toggle("hidden", navigator.onLine);
}
window.addEventListener("online", updateOnline);
window.addEventListener("offline", updateOnline);
updateOnline();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

init();

window.pjJumpTo = (num) => { el.search.value = ""; el.chapter.value = "all"; applyFilters(num); render(); };
