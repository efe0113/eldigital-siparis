// EL Digital 3D Sipariş · pizza dilimi görünümü: üstten fotoğraf dilim, malzeme parçaları dilimin üstüne düşerek eklenir, çıkarınca dağılır.
// sahne.js ile aynı arayüz (kur, vur, ekranKonumu, tutBasla/tutTasi/tutBitir...), böylece uygulama.js değişmeden çalışır.
// Görseller: motor/resim/pizza/ dilim-hamur, dilim-sos, dilim-peynir, dilim-margarita, p-<malzeme>.

// dilimin içi (görsele göre oransal üçgen: üst kenar = kabuk, alt = sivri uç); parçalar bunun içine dağılır
const UCGEN = [[0.16, 0.2], [0.84, 0.2], [0.5, 0.92]];
function icindeMi(x, y) {
  const [[ax, ay], [bx, by], [cx, cy]] = UCGEN;
  const d = (x1, y1, x2, y2, x3, y3) => (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
  const d1 = d(x, y, ax, ay, bx, by), d2 = d(x, y, bx, by, cx, cy), d3 = d(x, y, cx, cy, ax, ay);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}
function tohumlu(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }
function noktalar(anahtar, adet) {
  const r = tohumlu(anahtar), l = [];
  let deneme = 0;
  while (l.length < adet && deneme++ < adet * 60) {
    const x = 0.2 + r() * 0.6, y = 0.24 + r() * 0.62;
    if (!icindeMi(x, y)) continue;
    if (l.some((p) => Math.hypot(p[0] - x, p[1] - y) < 0.055)) continue;
    l.push([x, y, r() * 360, 0.9 + r() * 0.25]);
  }
  return l;
}
const ADET = { feslegen: 6, sucuk: 10, pepperoni: 9, mantar: 10, zeytin: 12, misir: 10, biber: 7, roka: 8, "ekstra-peynir": 9 };
const BOY = { feslegen: 7, sucuk: 9, pepperoni: 10, mantar: 9, zeytin: 5.5, misir: 5, biber: 8, roka: 8, "ekstra-peynir": 8 }; // dilim genişliğinin yüzdesi

export function dilimKur(kap, urun, resimOf) {
  const kok = document.createElement("div"); kok.className = "dilim-sahne";
  kok.innerHTML = `<div class="dilim-golge"></div><div class="dilim" id="dilim"><img class="dilim-taban" alt=""><div class="parcalar"></div></div>`;
  kap.appendChild(kok);
  const dilim = kok.querySelector(".dilim"), taban = kok.querySelector(".dilim-taban"), kutu = kok.querySelector(".parcalar");
  const gruplar = new Map(); // anahtar -> { elemanlar:[], imza }
  let tutulan = null, tutBas = null, hover = null, tutDx = 0;

  function tabanSec(liste) {
    const sos = liste.some((x) => x.anahtar === "k:domates-sos"), peynir = liste.some((x) => x.anahtar === "k:mozzarella");
    const ad = sos && peynir ? "dilim-margarita" : sos ? "dilim-sos" : peynir ? "dilim-peynir" : "dilim-hamur";
    const url = resimOf(ad) || resimOf("dilim-margarita");
    if (url && taban.getAttribute("src") !== url) { taban.classList.remove("degis"); void taban.offsetWidth; taban.src = url; taban.classList.add("degis"); }
  }
  function parcaUrl(it) { const id = it.veri.id; return resimOf("p-" + (id === "ekstra-peynir" ? "mozzarella" : id)); }

  function kur(liste) {
    tabanSec(liste);
    const yeni = new Set();
    let z = 10;
    for (const it of liste) {
      if (it.anahtar === "k:hamur" || it.anahtar === "k:domates-sos" || it.anahtar === "k:mozzarella") continue;
      const url = parcaUrl(it); if (!url) continue;
      yeni.add(it.anahtar);
      const sos = it.tur === "sos", adet = sos ? Math.max(1, it.seviye) * 2 : ADET[it.veri.id] || 8;
      const imza = it.anahtar + ":" + adet;
      let g = gruplar.get(it.anahtar);
      if (g && g.imza !== imza) { g.elemanlar.forEach((e) => e.remove()); gruplar.delete(it.anahtar); g = null; }
      if (!g) {
        g = { elemanlar: [], imza };
        noktalar(it.anahtar, adet).forEach(([x, y, a, s], i) => {
          const e = document.createElement("img"); e.src = url; e.alt = ""; e.className = "parca" + (sos ? " cizgi" : "");
          e.dataset.anahtar = it.anahtar; e.draggable = false;
          e.style.left = x * 100 + "%"; e.style.top = y * 100 + "%"; if (!sos) e.style.width = (BOY[it.veri.id] || 9) + "%"; e.style.setProperty("--a", a + "deg"); e.style.setProperty("--s", s); e.style.setProperty("--g", i * 45 + "ms");
          kutu.appendChild(e); g.elemanlar.push(e);
          requestAnimationFrame(() => requestAnimationFrame(() => e.classList.add("indi"))); // yukarıdan dilimin üstüne düşer
        });
        gruplar.set(it.anahtar, g);
      }
      g.elemanlar.forEach((e) => (e.style.zIndex = z)); z++;
    }
    for (const [a, g] of gruplar) if (!yeni.has(a)) { // çıkarılan: parçalar dağılıp kaybolur
      g.elemanlar.forEach((e, i) => { e.style.setProperty("--g", i * 30 + "ms"); e.classList.remove("indi"); e.classList.add("gitti"); setTimeout(() => e.remove(), 900); });
      gruplar.delete(a);
    }
  }
  function vur(x, y) {
    const el = document.elementFromPoint(x, y);
    if (el?.classList?.contains("parca")) return el.dataset.anahtar;
    if (el === taban || dilim.contains(el)) return taban.src.includes("margarita") || taban.src.includes("peynir") ? "k:mozzarella" : taban.src.includes("sos") ? "k:domates-sos" : null;
    return null;
  }
  function ekranKonumu(anahtar) {
    const g = gruplar.get(anahtar); const el = g?.elemanlar[0] || dilim; const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function vurgula() {
    for (const [a, g] of gruplar) g.elemanlar.forEach((e) => { e.classList.toggle("secili", a === tutulan); e.classList.toggle("soluk", !!tutulan && a !== tutulan); e.classList.toggle("ustunde", !tutulan && a === hover); });
    taban.classList.toggle("soluk", !!tutulan && !tutulan.startsWith("k:"));
  }
  return {
    kur, vur, ekranKonumu, tuval: kok, resimModu: true,
    hover(a) { hover = a; kok.style.cursor = a ? "grab" : "default"; vurgula(); },
    tutBasla(a, x, y) { tutulan = a; tutBas = { x, y }; kok.classList.add("tutuyor"); vurgula(); },
    tutTasi(x, y) { if (!tutBas) return; const dx = x - tutBas.x, dy = y - tutBas.y; tutDx = dx; const g = gruplar.get(tutulan); if (g) g.elemanlar.forEach((e) => (e.style.translate = `${dx}px ${dy}px`)); else if (tutulan) taban.style.translate = `${dx * 0.3}px 0`; },
    tutMesafe() { return tutDx; },
    tutBitir() { const g = gruplar.get(tutulan); if (g) g.elemanlar.forEach((e) => (e.style.translate = "")); taban.style.translate = ""; tutDx = 0; tutulan = null; tutBas = null; kok.classList.remove("tutuyor"); vurgula(); },
    donmeBasla() {}, donmeSur() {}, donmeBitir() {},
  };
}
