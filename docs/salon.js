(() => {
  const WORKER_URL = "";
  const WORDS = ["Lys", "Olivier", "Aurore", "Cèdre", "Étoile", "Source", "Colombe", "Roseau", "Matin", "Paix"];
  let pseudo = sessionStorage.getItem("pj_pseudo_v1");
  if (!pseudo) {
    pseudo = WORDS[Math.floor(Math.random() * WORDS.length)] + "-" + (100 + Math.floor(Math.random() * 900));
    sessionStorage.setItem("pj_pseudo_v1", pseudo);
  }
  document.getElementById("pseudo-badge").textContent = pseudo;

  const feed = document.getElementById("salon-feed");
  const form = document.getElementById("salon-form");
  const input = document.getElementById("salon-input");
  const sendBtn = document.getElementById("salon-send");
  const netEl = document.getElementById("net-status");
  const noteEl = document.getElementById("salon-note");
  let lastSend = 0;

  const rdlg = document.createElement("dialog");
  rdlg.className = "contact-dialog glass";
  rdlg.innerHTML = '<h3 style="margin:0 0 0.5rem;">Signaler ce message</h3><p class="status-line" style="margin-bottom:0.8rem;">Choisissez un motif :</p><div style="display:flex;gap:0.5rem;flex-wrap:wrap;"><button type="button" data-r="spam" class="btn btn-outline">Spam</button><button type="button" data-r="offensant" class="btn btn-outline">Propos offensants</button></div><div style="text-align:right;margin-top:0.9rem;"><button id="rep-close" type="button" class="btn btn-outline">Annuler</button></div>';
  document.body.appendChild(rdlg);
  let targetId = null;

  rdlg.querySelectorAll("[data-r]").forEach((b) => {
    b.addEventListener("click", () => {
      noteEl.textContent = "Signalement enregistré (" + b.textContent + "). Merci.";
      targetId = null;
      rdlg.close();
    });
  });
  rdlg.querySelector("#rep-close").addEventListener("click", () => rdlg.close());

  function addMsg(m) {
    const row = document.createElement("div");
    row.className = "salon-msg";
    const av = document.createElement("div");
    av.className = "salon-avatar";
    av.textContent = m.pseudo.slice(0, 2).toUpperCase();
    const bub = document.createElement("div");
    bub.className = "salon-bubble";
    const meta = document.createElement("div");
    meta.className = "salon-meta";
    const st = document.createElement("strong");
    st.textContent = m.pseudo;
    const tm = document.createElement("span");
    tm.textContent = m.time;
    const rep = document.createElement("button");
    rep.type = "button";
    rep.className = "salon-report-btn";
    rep.title = "Signaler";
    rep.textContent = "⋮";
    rep.addEventListener("click", () => { targetId = m.id; rdlg.showModal(); });
    meta.append(st, tm, rep);
    const txt = document.createElement("p");
    txt.className = "salon-text";
    txt.textContent = m.text;
    bub.append(meta, txt);
    row.append(av, bub);
    feed.appendChild(row);
    feed.scrollTop = feed.scrollHeight;
  }

  function syncNet() {
    const on = navigator.onLine;
    netEl.innerHTML = `<span class="status-dot ${on ? "" : "off"}"></span>${on ? "En ligne" : "Hors ligne"}`;
    input.disabled = !on;
    sendBtn.disabled = !on;
    if (!on) noteEl.textContent = "Hors ligne — connexion requise pour envoyer ou recevoir.";
    else if (!WORKER_URL) noteEl.textContent = "Aperçu local prêt — en attente du branchement Cloudflare Worker.";
    else noteEl.textContent = "";
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!navigator.onLine) return;
    const val = input.value.trim();
    if (!val) return;
    if (/(https?:\/\/|www\.)/i.test(val)) {
      noteEl.textContent = "Les liens URL ne sont pas autorisés dans le salon.";
      return;
    }
    const now = Date.now();
    if (now - lastSend < 8000) {
      noteEl.textContent = "Veuillez patienter quelques secondes entre deux messages.";
      return;
    }
    lastSend = now;
    const d = new Date();
    const t = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    addMsg({ id: String(now), pseudo, time: t, text: val });
    input.value = "";
    noteEl.textContent = WORKER_URL ? "" : "Aperçu local — message non diffusé sans serveur Cloudflare Worker.";
  });

  window.addEventListener("online", syncNet);
  window.addEventListener("offline", syncNet);
  syncNet();
})();
