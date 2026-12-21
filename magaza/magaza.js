// Mağaza: işler listesi, süzgeç, sipariş çekmecesi.
// Sipariş önce /api/magaza-talep adresine gider (Telegram botu kurulunca); o yoksa WhatsApp'ta hazır mesaj açılır.
(function () {
  const liste = document.getElementById("islerListe");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  liste.innerHTML = ISLER.map(([id, ad, acik, tur, url, canli]) => {
    const gorsel = `<div class="is-gorsel"><img src="img/is-${id}.jpg" alt="${esc(ad)} sitesinin görünümü" loading="lazy"><span class="durum ${canli ? "canli" : "kapali"}">${canli ? "● Yayında" : "Yayında değil"}</span></div>`;
    const yazi = `<div class="is-yazi"><h3>${esc(ad)}</h3><p>${esc(acik)}</p></div>`;
    return canli && url
      ? `<a class="is" data-tur="${tur}" href="${url}" target="_blank" rel="noopener">${gorsel}${yazi}</a>`
      : `<div class="is" data-tur="${tur}">${gorsel}${yazi}</div>`;
  }).join("");

  document.querySelectorAll(".filtre button").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".filtre button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    const f = b.dataset.f;
    liste.querySelectorAll(".is").forEach((k) => { k.hidden = f !== "hepsi" && k.dataset.tur !== f; });
  }));

  // çekmece
  const perde = document.getElementById("perde"), cek = document.getElementById("cekmece");
  const form = document.getElementById("form"), tamam = document.getElementById("tamam");
  let sonOdak = null;
  function ac(urun, fiyat) {
    sonOdak = document.activeElement;
    document.getElementById("sUrun").textContent = urun;
    document.getElementById("sFiyat").textContent = fiyat;
    form.dataset.urun = urun; form.dataset.fiyat = fiyat;
    form.style.display = ""; tamam.classList.remove("acik");
    perde.classList.add("acik"); cek.classList.add("acik"); cek.setAttribute("aria-hidden", "false");
    document.body.classList.add("kilit");
    setTimeout(() => form.ad.focus(), 300);
  }
  function kapat() {
    perde.classList.remove("acik"); cek.classList.remove("acik"); cek.setAttribute("aria-hidden", "true");
    document.body.classList.remove("kilit");
    if (sonOdak) sonOdak.focus();
  }
  document.querySelectorAll("[data-siparis]").forEach((b) => b.addEventListener("click", () => ac(b.dataset.siparis, b.dataset.fiyat)));
  perde.addEventListener("click", kapat);
  document.getElementById("kapat").addEventListener("click", kapat);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && cek.classList.contains("acik")) kapat(); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(form));
    const telTemiz = (v.tel || "").replace(/\D/g, "");
    if (!v.ad.trim()) return form.ad.focus();
    if (telTemiz.length < 10) { form.tel.setCustomValidity("Geçerli bir numara yazın"); form.tel.reportValidity(); form.tel.setCustomValidity(""); return; }
    const veri = { ...v, urun: form.dataset.urun, fiyat: form.dataset.fiyat };
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Gönderiliyor…";
    let gitti = false;
    try {
      const r = await fetch("/eldigital-siparis/api/magaza-talep", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(veri) });
      gitti = r.ok;
    } catch (_) {}
    if (!gitti) {
      const m = `Merhaba, mağazanızdan sipariş vermek istiyorum.\nÜrün: ${veri.urun} (${veri.fiyat})\nAd: ${veri.ad}\nTelefon: ${veri.tel}` +
        (veri.isletme ? `\nİşletme: ${veri.isletme}` : "") + (veri.sehir ? `\nŞehir: ${veri.sehir}` : "") + (veri.not ? `\nNot: ${veri.not}` : "");
      window.open("https://wa.me/905411479771?text=" + encodeURIComponent(m), "_blank", "noopener");
    }
    btn.disabled = false; btn.textContent = "Siparişi gönder";
    form.reset(); form.style.display = "none"; tamam.classList.add("acik");
  });
})();
