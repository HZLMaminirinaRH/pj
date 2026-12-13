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
