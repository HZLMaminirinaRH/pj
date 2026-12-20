(function () {
  const EMAIL = "hzlmaminirinarh@duck.com";
  const KEY = "pj-font-size";
  let size = parseFloat(localStorage.getItem(KEY) || "1.08");

  function applySize(val) {
    size = Math.min(1.85, Math.max(0.88, Math.round(val * 100) / 100));
    document.documentElement.style.setProperty("--excerpt-size", size + "rem");
    localStorage.setItem(KEY, String(size));
  }
  applySize(size);

  document.querySelectorAll(".auto-year").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  const zoomIn = document.getElementById("zoom-in-btn");
  const zoomOut = document.getElementById("zoom-out-btn");
  if (zoomIn) zoomIn.addEventListener("click", () => applySize(size + 0.12));
  if (zoomOut) zoomOut.addEventListener("click", () => applySize(size - 0.12));

  const dlg = document.createElement("dialog");
  dlg.className = "contact-dialog glass";
  dlg.innerHTML = `
    <h3 style="margin:0 0 0.5rem;">Contacter l’auteur</h3>
    <p style="margin:0 0 0.9rem;text-indent:0;">Adresse e-mail : <strong>${EMAIL}</strong></p>
    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;">
      <button type="button" id="dlg-copy" class="btn btn-primary">Copier l’adresse</button>
      <a href="mailto:${EMAIL}" class="btn btn-outline" style="text-decoration:none;">Ouvrir mail</a>
      <button type="button" id="dlg-close" class="btn btn-outline">Fermer</button>
      <span id="dlg-status" class="toast hidden"></span>
    </div>`;
  document.body.appendChild(dlg);

  const dlgStatus = dlg.querySelector("#dlg-status");
  dlg.querySelector("#dlg-copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      dlgStatus.textContent = "Adresse copiée !";
    } catch (_) {
      dlgStatus.textContent = EMAIL;
    }
    dlgStatus.classList.remove("hidden");
  });
  dlg.querySelector("#dlg-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  document.querySelectorAll(".contact-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      dlgStatus.classList.add("hidden");
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "");
    });
  });
})();

(() => {
  const FKEY = "pj_favs_v1";
  const favBtn = document.getElementById("fav-btn");
  const listBtn = document.getElementById("fav-list-btn");
  const countEl = document.getElementById("fav-count");
  if (!favBtn || !listBtn) return;

  const load = () => { try { return JSON.parse(localStorage.getItem(FKEY) || "[]"); } catch { return []; } };
  const save = (arr) => localStorage.setItem(FKEY, JSON.stringify(arr));
  let current = null;

  const sync = () => {
    const favs = load();
    if (countEl) countEl.textContent = String(favs.length);
    const on = current && favs.some((f) => f.numero === current.numero);
    favBtn.textContent = on ? "★" : "☆";
    favBtn.classList.toggle("is-fav", Boolean(on));
    favBtn.title = on ? "Retirer des favoris" : "Ajouter aux favoris";
  };

  document.addEventListener("pj:render", (e) => {
    const it = e.detail && e.detail.item;
    if (!it) return;
    current = {
      numero: it.numero,
      chapitre: it.chapitreTitre,
      snippet: (it.paragraphes && it.paragraphes[0] ? it.paragraphes[0].slice(0, 85) : "") + "…"
    };
    sync();
  });

  favBtn.addEventListener("click", () => {
    if (!current) return;
    const favs = load();
    const idx = favs.findIndex((f) => f.numero === current.numero);
    if (idx >= 0) favs.splice(idx, 1);
    else favs.unshift(current);
    save(favs);
    sync();
  });

  const fdlg = document.createElement("dialog");
  fdlg.className = "contact-dialog glass";
  fdlg.innerHTML = '<h3 style="margin:0 0 0.4rem;">Extraits favoris</h3><ul id="fav-ul" class="fav-list"></ul><p id="fav-empty" class="status-line hidden">Aucun extrait enregistré.</p><div style="text-align:right;margin-top:0.8rem;"><button id="fav-close" type="button" class="btn btn-outline">Fermer</button></div>';
  document.body.appendChild(fdlg);

  const renderDlg = () => {
    const favs = load();
    const ul = fdlg.querySelector("#fav-ul");
    const empty = fdlg.querySelector("#fav-empty");
    ul.innerHTML = "";
    empty.classList.toggle("hidden", favs.length > 0);
    favs.forEach((f) => {
      const li = document.createElement("li");
      li.className = "fav-item";
      const j = document.createElement("button");
      j.type = "button";
      j.className = "fav-jump";
      const st=document.createElement("strong");st.textContent=`§ ${f.numero}`;const sm=document.createElement("small");sm.textContent=f.snippet||"";j.append(st,` · ${f.chapitre||""}`,sm);
      j.addEventListener("click", () => { if (window.pjJumpTo) window.pjJumpTo(f.numero); fdlg.close(); });
      const del = document.createElement("button");
      del.type = "button";
      del.className = "btn btn-outline btn-zoom";
      del.textContent = "✕";
      del.addEventListener("click", () => { save(load().filter((x) => x.numero !== f.numero)); sync(); renderDlg(); });
      li.append(j, del);
      ul.appendChild(li);
    });
  };

  listBtn.addEventListener("click", () => { renderDlg(); fdlg.showModal(); });
  fdlg.querySelector("#fav-close").addEventListener("click", () => fdlg.close());
  sync();
})();

(() => {
  const el = document.getElementById("online-count");
  if (!el) return;
  let sid = sessionStorage.getItem("pj_sid_v1");
  if (!sid) {
    sid = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2));
    sessionStorage.setItem("pj_sid_v1", sid);
  }
  const ping = async () => {
    if (!navigator.onLine) { el.textContent = ""; return; }
    try {
      const r = await fetch("https://pj-salon-worker.rahajarisonahmaminirina.workers.dev/presence?sid=" + encodeURIComponent(sid));
      const d = await r.json();
      if (typeof d.online === "number") el.textContent = "· " + d.online;
    } catch {}
  };
  ping();
  setInterval(ping, 45000);
  window.addEventListener("online", ping);
  window.addEventListener("offline", () => { el.textContent = ""; });
})();

(() => {
  const play = document.getElementById("speak-btn");
  const stop = document.getElementById("stop-speak-btn");
  const chainBtn = document.getElementById("chain-speak-btn");
  const nextBtn = document.getElementById("next-btn");
  const txt = document.getElementById("excerpt-text");
  const lb = document.getElementById("lang-badge");
  if (!play || !stop || !txt) return;

  let chain = false;
  let autoNext = false;
  let gen = 0;

  const setChain = (on) => {
    chain = !!on;
    if (chainBtn) {
      chainBtn.classList.toggle("is-active", chain);
      chainBtn.setAttribute("aria-pressed", String(chain));
    }
  };

  const halt = () => {
    gen += 1;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    play.classList.remove("is-speaking");
  };

  const speakCurrent = () => {
    if (!("speechSynthesis" in window)) return;
    halt();
    const content = (txt.innerText || "").trim();
    if (!content) return;
    const myGen = ++gen;
    const u = new SpeechSynthesisUtterance(content);
    const code = (lb ? lb.textContent : "FR").trim().toLowerCase();
    u.lang = code === "en" ? "en-US" : code === "pl" ? "pl-PL" : "fr-FR";
    u.rate = 0.98;
    u.onstart = () => { if (myGen === gen) play.classList.add("is-speaking"); };
    u.onend = () => {
      if (myGen !== gen) return;
      play.classList.remove("is-speaking");
      if (chain && nextBtn && !nextBtn.disabled) {
        autoNext = true;
        nextBtn.click();
      } else if (chain) {
        setChain(false);
      }
    };
    u.onerror = () => { if (myGen === gen) play.classList.remove("is-speaking"); };
    window.speechSynthesis.speak(u);
  };

  play.addEventListener("click", speakCurrent);
  stop.addEventListener("click", () => { autoNext = false; setChain(false); halt(); });
  if (chainBtn) {
    chainBtn.addEventListener("click", () => {
      setChain(!chain);
      if (chain && ("speechSynthesis" in window) && !window.speechSynthesis.speaking) {
        speakCurrent();
      }
    });
  }
  document.addEventListener("pj:render", () => {
    if (autoNext) {
      autoNext = false;
      if (chain) setTimeout(speakCurrent, 120);
      return;
    }
    halt();
  });
})();
