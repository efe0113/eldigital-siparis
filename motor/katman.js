// EL Digital 3D Sipariş · fotoğraf katman görünümü (burger, sandviç, döner, çiğ köfte).
// 3D motor yok: katlar doğrudan sayfada <img>; hafif, net, akıcı. sahne.js ile aynı arayüz.
// Soslar altındaki malzemenin üstüne dökülmüş gibi oturur; diğer katlar arasında boşluk vardır.

export function katmanKur(kap, urun, resimOf, oranlar) {
  const kok = document.createElement("div"); kok.className = "katman-sahne";
  kok.innerHTML = `<div class="k-golge"></div><div class="k-yigin"></div>`;
  kap.appendChild(kok);
  const yigin = kok.querySelector(".k-yigin"), golge = kok.querySelector(".k-golge");
  const katlar = new Map(); // anahtar -> { el, it }
  let tutulan = null, tutBas = null, hover = null, sonListe = [], sikisik = false;
  const BASIK = urun.basiklik ?? 0.72;

  function yerlestir() {
    const W = kok.clientWidth, Hs = kok.clientHeight; if (!W || !Hs) return;
    const genislik = Math.min(W * 0.62, Hs * (BASIK < 0.6 ? 0.8 : 0.66), 430);
    // önce doğal yükseklikleri hesapla
    const satir = sonListe.map((it) => {
      const oran = oranlar[it.resimId] || 0.6, sos = it.tur === "sos";
      const g = genislik * (it.olcek || 1) * (sos ? 0.94 : 1);
      const h = g * oran * BASIK * (sos ? 0.55 + it.seviye * 0.08 : 1);
      // bir sonraki kata kadar boşluk: sos altındakinin üstüne oturur
      const kalin = sos ? h * 0.45 : h * (it.katKalinlik ?? 0.66);
      return { it, g, h, kalin, sos };
    });
    const bosluk = sikisik ? -Math.min(Hs * 0.012, 6) : Math.min(Hs * 0.075, 52); // sipariş sonrası katlar birleşir
    let toplam = 0;
    const adim = (s, sonraki) => s.kalin + (sonraki?.sos ? -s.h * 0.08 : bosluk); // sos altındakine yapışık, üstündekiyle arası boşluk
    satir.forEach((s, i) => { toplam += i === satir.length - 1 ? s.h : adim(s, satir[i + 1]); });
    // önce aralıkları sıkıştır (en fazla %55), yetmezse ürünü küçült (en az %72): ürün incelip sıkışmasın
    const hedefH = Hs * 0.9; let sikis = 1;
    if (toplam > hedefH && satir.length > 1) { const son = satir[satir.length - 1].h; const adimlar = toplam - son; sikis = Math.max(0.75, (hedefH - son) / Math.max(1, adimlar)); toplam = son + adimlar * sikis; }
    const olcek = Math.min(1, hedefH / Math.max(1, toplam)); // aralar kapanmasın: gerekirse ürün küçülür, taşmaz
    let y = Math.max(Hs * 0.02, (Hs - toplam * olcek) / 2 + Hs * 0.02); // alttan
    satir.forEach((s, i) => {
      const k = katlar.get(s.it.anahtar); if (!k) return;
      const sonraki = satir[i + 1];
      k.el.style.width = s.g * olcek + "px"; k.el.style.height = s.h * olcek + "px";
      k.el.style.setProperty("--y", y + "px"); k.el.style.zIndex = 10 + i;
      y += adim(s, sonraki) * olcek * sikis;
    });
    golge.style.width = genislik * 0.85 * olcek + "px";
    golge.style.bottom = Math.max(0, (Hs - toplam * olcek) / 2 - Hs * 0.03) + "px";
  }
  new ResizeObserver(yerlestir).observe(kok);

  function kur(liste) {
    sonListe = liste.filter((it) => it.resim);
    const yeni = new Set(sonListe.map((x) => x.anahtar));
    for (const [a, k] of katlar) if (!yeni.has(a)) { // çıkan kat kayarak kaybolur
      k.el.classList.add("cikiyor"); k.el.style.pointerEvents = "none"; setTimeout(() => k.el.remove(), 450); katlar.delete(a);
    }
    sonListe.forEach((it, i) => {
      let k = katlar.get(it.anahtar);
      if (k && k.it.imza !== it.imza) { k.it = it; k.el.querySelector("img").src = it.resim; }
      if (!k) {
        const el = document.createElement("div"); el.className = "k-kat giriyor" + (it.tur === "sos" ? " sos" : "");
        el.dataset.anahtar = it.anahtar; el.style.setProperty("--faz", (i * 0.37) % 3 + "s");
        el.innerHTML = `<img src="${it.resim}" alt="" draggable="false" decoding="async">`;
        yigin.appendChild(el); katlar.set(it.anahtar, { el, it });
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("giriyor")));
      } else k.it = it;
    });
    yerlestir();
  }
  function vur(x, y) { const el = document.elementFromPoint(x, y)?.closest?.(".k-kat"); return el && kok.contains(el) && !el.classList.contains("cikiyor") ? el.dataset.anahtar : null; }
  function ekranKonumu(a) { const k = katlar.get(a); if (!k) return null; const r = k.el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function durum() { for (const [a, k] of katlar) { k.el.classList.toggle("secili", a === tutulan); k.el.classList.toggle("soluk", !!tutulan && a !== tutulan); k.el.classList.toggle("ustunde", !tutulan && a === hover); } }
  return {
    kur, vur, ekranKonumu, tuval: kok, resimModu: true,
    hover(a) { if (a === hover) return; hover = a; kok.style.cursor = a ? "grab" : "default"; durum(); },
    tutBasla(a, x, y) { tutulan = a; tutBas = { x, y }; kok.classList.add("tutuyor"); kok.style.cursor = "grabbing"; durum(); },
    tutTasi(x, y) { const k = katlar.get(tutulan); if (!k || !tutBas) return; k.el.style.setProperty("--dx", x - tutBas.x + "px"); k.el.style.setProperty("--dy", y - tutBas.y + "px"); },
    tutMesafe() { const k = katlar.get(tutulan); return k ? parseFloat(k.el.style.getPropertyValue("--dx")) || 0 : 0; },
    tutBitir() { const k = katlar.get(tutulan); if (k) { k.el.style.removeProperty("--dx"); k.el.style.removeProperty("--dy"); } tutulan = null; tutBas = null; kok.classList.remove("tutuyor"); kok.style.cursor = "default"; durum(); },
    donmeBasla() {}, donmeSur() {}, donmeBitir() {},
    // sipariş verilince: malzemeler sırayla yukarıdan düşer, alt ekmeğin üstüne oturur
    birlestir() {
      return new Promise((bitti) => {
        const els = sonListe.map((it) => katlar.get(it.anahtar)?.el).filter(Boolean);
        sikisik = true; kok.classList.add("birlesiyor"); yerlestir();
        els.forEach((el, i) => { if (i) el.classList.add("havada"); });
        void kok.offsetWidth;
        const ARA = 150;
        els.forEach((el, i) => { if (!i) return; setTimeout(() => { el.classList.add("dus"); el.classList.remove("havada"); setTimeout(() => el.classList.add("kondu"), 380); }, 120 + (i - 1) * ARA); });
        setTimeout(bitti, 120 + Math.max(0, els.length - 1) * ARA + 520);
      });
    },
    ayir() { sikisik = false; kok.classList.remove("birlesiyor"); for (const [, x] of katlar) x.el.classList.remove("dus", "kondu", "havada"); yerlestir(); },
  };
}
