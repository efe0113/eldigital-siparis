// EL Digital 3D Sipariş · cam bardak görünümü (kafe ve kahvehane). katman.js / sahne.js ile aynı arayüz.
// Sıvılar (espresso, süt, matcha…) bardağın içinde alttan üste bantlar hâlinde durur; her sıvının görseli bardağın iç
// şeklinde tam bir sütundur, bandı clip-path ile kesilir (kenarlar bardağa birebir oturur). Şuruplar en altta ince bant.
// Üst ekstralar (köpük, krema, sos, toz) sıvının üstüne sırayla oturur. Buz sıvının içinde görünür.
// Kat tanımında yer: "sivi" (varsayılan) | "dip" (şurup) | "ust" | "buz" | "tek" (fincan/çay: bardaksız tek görsel).
// pay: sıvının bardaktaki payı (varsayılan 1); seviye (1-4, 2 normal) payı çarpar. degistir: "<id>" -> o sıvının yerine geçer (yulaf sütü).

const CARP = [0, 0.5, 1, 1.5, 2.1];
export function bardakKur(kap, urun, resimOf) {
  const kok = document.createElement("div"); kok.className = "bardak-sahne";
  kok.innerHTML = `<div class="b-golge"></div><div class="b-bardak"><div class="b-ic"></div><img class="b-cam" alt="" draggable="false"></div><div class="b-tek"></div>`;
  kap.appendChild(kok);
  const bardak = kok.querySelector(".b-bardak"), ic = kok.querySelector(".b-ic"), cam = kok.querySelector(".b-cam"), tekKap = kok.querySelector(".b-tek");
  const katlar = new Map(); // anahtar -> { el, it }
  let tutulan = null, tutBas = null, hover = null, sonListe = [], camId = null;

  const yer = (it) => it.veri?.yer || (it.tur === "sos" ? "dip" : "sivi");
  function yerlestir() {
    const W = kok.clientWidth, H = kok.clientHeight; if (!W || !H) return;
    const tek = sonListe.find((it) => yer(it) === "tek");
    kok.classList.toggle("tek-modu", !!tek);
    if (tek) {
      const k = katlar.get(tek.anahtar); if (!k) return;
      const g = Math.min(W * 0.78, H * 0.62, 460); k.el.style.width = g + "px"; k.el.style.height = "auto";
      return;
    }
    // bardak: yükseklik ekranın %74'ü; üst ekstralar için üstte pay bırakılır
    const bh = Math.min(H * 0.74, W * 1.45, 640), bw = bh / 2.18;
    bardak.style.width = bw + "px"; bardak.style.height = bh + "px";
    const iw = bw * 0.95, ih = bh * 0.885, alt = bh * 0.07; // iç hacim: kalın cam taban + ince kenar
    ic.style.width = iw + "px"; ic.style.height = ih + "px"; ic.style.bottom = alt + "px";
    const sirali = sonListe.slice().sort((a, b) => (a.sira ?? 0) - (b.sira ?? 0));
    const dip = sirali.filter((it) => yer(it) === "dip"), sivi = sirali.filter((it) => yer(it) === "sivi"), ust = sirali.filter((it) => yer(it) === "ust"), buz = sirali.filter((it) => yer(it) === "buz");
    const pay = (it) => (it.veri?.pay ?? 1) * CARP[Math.max(1, Math.min(4, it.seviye || 2))];
    const dipH = dip.map((it) => ih * 0.055 * CARP[Math.max(1, Math.min(4, it.seviye || 2))]);
    const doluluk = ih * (ust.length ? 0.86 : 0.93); // bardak ne kadar dolu
    const siviToplam = Math.max(0, doluluk - dipH.reduce((a, b) => a + b, 0));
    const topPay = sivi.reduce((a, it) => a + pay(it), 0) || 1;
    let y = 0; // iç hacmin altından yukarı (px)
    // tam boy sütun görselinden h yüksekliğinde bir parça alıp bardakta [y, y+h] aralığına koyar.
    // En üstteki sıvı görselin üst kısmını (yüzey, kaymak) gösterir; alttakiler görselin ortasını (yüzey çizgisi karışmasın).
    const bant = (it, h, enUst) => {
      const k = katlar.get(it.anahtar); if (!k) return;
      const a = enUst ? Math.max(0, ih * 0.985 - h) : Math.max(0, Math.min(ih * 0.1, ih * 0.84 - h)); // görseldeki parçanın alt ucu
      k.el.style.width = iw + "px"; k.el.style.height = ih + "px"; k.el.style.bottom = y - a + "px";
      k.el.style.clipPath = `inset(${Math.max(0, (ih - a - h) / ih * 100)}% 0 ${a / ih * 100}% 0)`;
      y += h;
    };
    dip.forEach((it, i) => bant(it, dipH[i], false));
    sivi.forEach((it, i) => bant(it, (pay(it) / topPay) * siviToplam, i === sivi.length - 1));
    const siviUst = y;
    // buz: sıvının üst yarısında üç sıra küp (görsel dikey buz sütunu; üç kopya yan yana, farklı yükseklikte)
    buz.forEach((it) => { const k = katlar.get(it.anahtar); if (!k) return; const h = Math.min(siviUst * 0.92, ih * 0.5); k.el.style.height = h + "px"; k.el.style.width = iw * 0.92 + "px"; k.el.style.bottom = siviUst - h * 0.97 + "px"; k.el.style.clipPath = "none"; });
    // üst ekstralar: her biri bir öncekinin üstüne oturur (genişlik = bardak ağzı)
    let ustY = siviUst;
    ust.forEach((it) => {
      const k = katlar.get(it.anahtar); if (!k) return;
      const oran = it.veri?.boyOran ?? 0.75, g = iw * (it.veri?.olcek || 1), h = g * oran;
      const bat = h * (it.veri?.bat ?? 0.35); // ne kadarı alttakinin içine gömülür
      k.el.style.width = g + "px"; k.el.style.height = h + "px"; k.el.style.bottom = alt + ustY - bat + "px"; k.el.style.clipPath = "none";
      ustY += h - bat;
    });
  }
  new ResizeObserver(yerlestir).observe(kok);

  function kur(liste) {
    // yerine geçen sıvı (ör. yulaf sütü): asıl sıvının görselini değiştirir, kendisi ayrı kat olmaz
    const deg = new Map(liste.filter((it) => it.veri?.degistir && it.resim).map((it) => [it.veri.degistir, it]));
    sonListe = liste.filter((it) => it.resim && !it.veri?.degistir).map((it) => { const d = deg.get(it.resimId); return d ? { ...it, resim: d.resim, imza: it.imza + ">" + d.resimId } : it; });
    // bardak türü: buz varsa buğulu bardak
    const yeniCam = sonListe.some((it) => yer(it) === "buz") ? "bardak-buzlu" : "bardak";
    if (yeniCam !== camId) { camId = yeniCam; cam.src = resimOf(camId) || resimOf("bardak") || ""; }
    const yeni = new Set(sonListe.map((x) => x.anahtar));
    for (const [a, k] of katlar) if (!yeni.has(a)) { k.el.classList.add("cikiyor"); k.el.style.pointerEvents = "none"; setTimeout(() => k.el.remove(), 450); katlar.delete(a); }
    sonListe.forEach((it, i) => {
      let k = katlar.get(it.anahtar);
      if (k && k.it.imza !== it.imza) { k.it = it; k.el.querySelectorAll("img").forEach((im) => (im.src = it.resim)); }
      if (!k) {
        const y = yer(it), el = document.createElement("div");
        el.className = `b-kat b-${y} giriyor`; el.dataset.anahtar = it.anahtar; el.style.setProperty("--faz", (i * 0.37) % 3 + "s");
        el.innerHTML = y === "buz" ? [0, 1, 2].map(() => `<img src="${it.resim}" alt="" draggable="false" decoding="async">`).join("") : `<img src="${it.resim}" alt="" draggable="false" decoding="async">`;
        (y === "tek" ? tekKap : y === "ust" ? bardak : ic).appendChild(el); katlar.set(it.anahtar, { el, it });
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("giriyor")));
      } else k.it = it;
      k = katlar.get(it.anahtar); k.el.style.zIndex = 10 + (yer(it) === "buz" ? 50 : i);
    });
    yerlestir();
  }
  function vur(x, y) { const el = document.elementFromPoint(x, y)?.closest?.(".b-kat"); return el && kok.contains(el) && !el.classList.contains("cikiyor") ? el.dataset.anahtar : null; }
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
    // sipariş verilince: bardak sırayla dolar (alttan üste)
    birlestir() {
      return new Promise((bitti) => {
        const els = sonListe.map((it) => katlar.get(it.anahtar)?.el).filter(Boolean);
        kok.classList.add("birlesiyor"); els.forEach((el) => el.classList.add("bos")); void kok.offsetWidth;
        const ARA = 170; els.forEach((el, i) => setTimeout(() => el.classList.remove("bos"), 80 + i * ARA));
        setTimeout(bitti, 80 + els.length * ARA + 450);
      });
    },
    ayir() { kok.classList.remove("birlesiyor"); for (const [, x] of katlar) x.el.classList.remove("bos"); yerlestir(); },
  };
}
