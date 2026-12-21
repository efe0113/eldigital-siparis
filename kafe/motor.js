// Bahçe Kahve (ÖRNEK) · fotoğraflı kafe motoru v2. İki tasarım (A, B) aynı motoru kullanır; görünüm sayfanın CSS'inde.
// Ürün sahnesi: bulanıktan netleşerek giriş → ışık süzülür → bardak hafif çöker, tezgâhta dalga → sıçramalı fotoğrafa geçer, donar.
// Ortam: sıcaklarda buhar, soğuklarda buz ışıltısı, ferahlatıcılarda uçuşan nane; arka planda ışık tozları, fareyle hafif derinlik.
// Kendi kahveni yap: adım adım; sıvı bardağa akar, buz tek tek düşer, sos çizilerek akar, toz serpilir; "Hazırla" ile bardak tamamlanır.
(() => {
  const $ = (s, k = document) => k.querySelector(s);
  const TL = (n) => "₺" + n.toLocaleString("tr-TR");
  const malz = (id) => MALZEME[id];
  const urunById = Object.fromEntries(URUNLER.map((u) => [u.id, u]));
  const RAF = { hot: { w: 0.8, t: 0.83 }, cold: { w: 0.84, t: 0.84 }, refresh: { w: 0.84, t: 0.85 }, classic: { w: 0.82, t: 0.8 } };
  const ORAN = { w: 1344 / 756, t: 756 / 1344 };
  const BOYLAR = [["k", "Küçük", -15], ["o", "Orta", 0], ["b", "Büyük", 20]];
  const BOYSUZ = new Set(["espresso", "espresso-macchiato", "cortado", "turkish-coffee", "turkish-tea"]);
  const TOZ = new Set(["cocoa", "cinnamon", "matcha-powder", "pumpkin-spice-toz"]);
  const PARCA = new Set(["chocolate-chips", "white-chocolate-shavings", "coffee-beans", "sugar", "turkish-delight"]);

  const d = { kat: "sicak", urun: null, ekli: new Set(), cikan: new Set(), boy: "o", kur: false, bardak: "buzlu", katman: [], adim: 0, hazir: false, sepet: [], arka: "hot" };
  const params = new URLSearchParams(location.search);
  const SABIT = params.has("sabit");
  const AZ = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const el = {};
  const yap = (cls, ust, etiket = "div") => { const e = document.createElement(etiket); e.className = cls; if (ust) ust.appendChild(e); return e; };

  function baslat(ayar) {
    for (const id of ["sekmeler", "liste", "sahne", "arka", "urun", "fotoN", "fotoS", "isilti", "kur", "ad", "acik", "fiyat", "sabit", "tarif", "ekler", "toplam", "sepetBtn", "sepetSay", "tost", "kurBtn", "kurPanel", "urunPanel", "kurAdim", "kurIcerik", "kurKatman", "kurToplam", "kurSepet", "kurTemizle", "kurHazir", "boy", "sepetAc"])
      el[id] = document.getElementById(id);
    el.ayar = ayar || {};
    sahneKur();
    el.sekmeler.innerHTML = KATEGORI.map((k) => `<button type="button" data-kat="${k.id}">${k.ad}</button>`).join("");
    el.sekmeler.addEventListener("click", (e) => { const b = e.target.closest("[data-kat]"); if (b) { if (d.kur) kurAc(false); kategori(b.dataset.kat, true); } });
    el.liste.addEventListener("click", (e) => { const b = e.target.closest("[data-urun]"); if (b) sec(urunById[b.dataset.urun]); });
    el.urun.addEventListener("click", () => d.urun && !d.kur && oynat());
    el.tarif.addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) tarifDegis(b.dataset.m, b); });
    el.ekler.addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) ekDegis(b.dataset.m, b); });
    el.boy?.addEventListener("click", (e) => { const b = e.target.closest("[data-boy]"); if (b) { d.boy = b.dataset.boy; boyCiz(); fiyatYaz(); zipla(el.urun); } });
    el.sepetBtn.addEventListener("click", () => sepete(d.urun.ad + (BOYSUZ.has(d.urun.id) ? "" : " · " + BOYLAR.find((b) => b[0] === d.boy)[1].toLowerCase()), ozet(), fiyatHesap(), gorunenFoto()));
    el.kurBtn.addEventListener("click", () => kurAc(!d.kur));
    el.kurAdim.addEventListener("click", (e) => { const b = e.target.closest("[data-adim]"); if (b) adimSec(+b.dataset.adim); });
    el.kurIcerik.addEventListener("click", (e) => {
      const c = e.target.closest("[data-bardak]"); if (c) { d.bardak = c.dataset.bardak; d.hazir = false; kurCiz(true); adimCiz(); return; }
      const eksi = e.target.closest("[data-eksi]"); if (eksi) { const id = eksi.closest("[data-m]").dataset.m; return kurCikar(d.katman.lastIndexOf(id)); }
      const b = e.target.closest("[data-m]"); if (b) kurEkle(b.dataset.m, b);
      const ileri = e.target.closest("[data-ileri]"); if (ileri) adimSec(d.adim + 1);
    });
    el.kurIcerik.addEventListener("keydown", (e) => { const k = e.target.closest(".karo"); if (k && e.target === k && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); k.click(); } });
    el.kurKatman.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) kurCikar(+b.dataset.i); });
    el.kurTemizle.addEventListener("click", () => { d.katman = []; d.hazir = false; kurCiz(true); adimSec(1); });
    el.kurHazir.addEventListener("click", () => hazirla());
    el.kurSepet.addEventListener("click", () => d.katman.length ? sepete(kurAdi(), BARDAKLAR.find((b) => b.id === d.bardak).ad, kurFiyat(), null, BARDAKLAR.find((b) => b.id === d.bardak).foto) : tost("Önce bardağa bir şey ekle"));
    sepetKur();
    addEventListener("resize", rafHesap);
    addEventListener("keydown", (e) => {
      if (d.kur || e.target.closest?.("input,textarea")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") komsu(e.key === "ArrowRight" ? 1 : -1);
    });
    kaydirmaKur();
    kategori(params.get("kat") || "sicak", false);
    sec(urunById[params.get("u")] || URUNLER.find((u) => u.kat === d.kat));
    if (params.has("kur")) {
      if (params.get("kur")) d.katman = params.get("kur").split(",");
      if (params.get("bardak")) d.bardak = params.get("bardak");
      kurAc(true);
      if (params.has("hazir")) hazirla();
    }
  }

  // ---------- sahne iskeleti: ikinci arka katman, ışık tozları, gölge, parlama, dalga, ortam ----------
  function sahneKur() {
    el.arka2 = el.arka.cloneNode(); el.arka2.id = "arka2"; el.arka.after(el.arka2);
    el.toz = yap("isik-tozu", null, "canvas"); el.arka2.after(el.toz);
    el.ortam = yap("ortam"); el.toz.after(el.ortam);
    el.golge = yap("taban-golge"); el.urun.before(el.golge);
    el.halka = yap("halka"); el.urun.before(el.halka);
    el.parlama = yap("parlama", el.urun);
    el.damla = yap("damlalar", el.sahne);
    el.kurBaslik = yap("kur-baslik", el.sahne);
    el.kurBaslik.hidden = true;
    tozBaslat();
    if (!AZ) el.sahne.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || el.sahne._bekle) return;
      // fare her kıpırdadığında değil, karede en fazla bir kez güncelle (kasmayı önler)
      el.sahne._bekle = true; const cx = e.clientX, cy = e.clientY;
      requestAnimationFrame(() => {
        el.sahne._bekle = false;
        const r = el.sahne.getBoundingClientRect();
        el.sahne.style.setProperty("--px", ((cx - r.left) / r.width - 0.5).toFixed(2));
        el.sahne.style.setProperty("--py", ((cy - r.top) / r.height - 0.5).toFixed(2));
      });
    });
    el.sahne.addEventListener("pointerleave", () => { el.sahne.style.setProperty("--px", 0); el.sahne.style.setProperty("--py", 0); });
  }
  // arka planda yavaşça süzülen ışık tozları (bokeh); kategoriye göre renk
  function tozBaslat() {
    const c = el.toz, x = c.getContext("2d");
    let W = 0, H = 0, parca = [];
    const boyutla = () => { const r = el.sahne.getBoundingClientRect(); W = c.width = Math.round(r.width * 0.5); H = c.height = Math.round(r.height * 0.5); };
    const yeni = () => ({ x: Math.random(), y: Math.random(), r: 0.004 + Math.random() * 0.012, h: (Math.random() - 0.5) * 0.00012, v: -0.00005 - Math.random() * 0.00016, a: 0.15 + Math.random() * 0.45, f: Math.random() * 6.28 });
    for (let i = 0; i < 18; i++) parca.push(yeni());
    let gorunur = true; new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; }).observe(el.sahne);
    boyutla(); addEventListener("resize", boyutla);
    const RENK = { hot: "255,214,150", cold: "235,248,255", refresh: "255,244,170", classic: "255,240,210" };
    let t0 = performance.now();
    function kare(t) {
      if (t - t0 < 32) { if (!SABIT && !AZ) requestAnimationFrame(kare); return; }
      const dt = Math.min(50, t - t0); t0 = t;
      if (!document.hidden && gorunur) {
        x.clearRect(0, 0, W, H);
        const rk = RENK[d.arka] || RENK.classic;
        for (const p of parca) {
          p.x += p.h * dt; p.y += p.v * dt; p.f += dt * 0.0015;
          if (p.y < -0.05 || p.x < -0.05 || p.x > 1.05) Object.assign(p, yeni(), { y: 1.05 });
          const R = p.r * Math.max(W, H), al = p.a * (0.6 + 0.4 * Math.sin(p.f));
          const g = x.createRadialGradient(p.x * W, p.y * H, 0, p.x * W, p.y * H, R);
          g.addColorStop(0, `rgba(${rk},${al})`); g.addColorStop(1, `rgba(${rk},0)`);
          x.fillStyle = g; x.beginPath(); x.arc(p.x * W, p.y * H, R, 0, 6.29); x.fill();
        }
      }
      if (!SABIT && !AZ) requestAnimationFrame(kare);
    }
    requestAnimationFrame(kare);
  }
  // ortam efekti: sıcak = buhar, soğuk = buz ışıltısı, ferah = nane yaprakları
  function ortamKoy(tur) {
    el.ortam.dataset.tur = tur;
    if (tur === "hot") el.ortam.innerHTML = `<div class="buhar"><span></span><span></span><span></span><span></span></div>`;
    else if (tur === "cold") el.ortam.innerHTML = `<div class="pus"></div>` + Array.from({ length: 12 }, (_, i) => `<i class="kar" style="--x:${(Math.random() * 100).toFixed(1)}%;--s:${(2 + Math.random() * 4).toFixed(1)}px;--t:${(6 + Math.random() * 7).toFixed(1)}s;--g:${(-Math.random() * 12).toFixed(1)}s"></i>`).join("");
    else if (tur === "refresh") el.ortam.innerHTML = Array.from({ length: 5 }, (_, i) => `<img class="yaprak" src="${R}ing-mint.webp" alt="" style="--x:${(5 + Math.random() * 90).toFixed(1)}%;--s:${(26 + Math.random() * 30).toFixed(0)}px;--t:${(9 + Math.random() * 8).toFixed(1)}s;--g:${(-Math.random() * 15).toFixed(1)}s;--r:${(Math.random() * 360).toFixed(0)}deg">`).join("");
    else el.ortam.innerHTML = "";
  }

  // ---------- kategori, liste, kaydırma ----------
  function kategori(k, ilkiSec) {
    d.kat = k;
    for (const b of el.sekmeler.children) b.setAttribute("aria-pressed", b.dataset.kat === k);
    const sat = el.ayar.listeOgesi || ((u) => `<button type="button" data-urun="${u.id}"><img src="${u.foto}" alt="" loading="lazy"><span>${u.ad}</span><b>${TL(u.fiyat)}</b></button>`);
    const liste = URUNLER.filter((u) => u.kat === k);
    el.liste.innerHTML = el.ayar.tumListe ? KATEGORI.map((kt) => `<h3 id="b-${kt.id}">${kt.ad}</h3>` + URUNLER.filter((u) => u.kat === kt.id).map(sat).join("")).join("") : liste.map(sat).join("");
    el.liste.classList.remove("geldi"); void el.liste.offsetWidth; el.liste.classList.add("geldi");
    if (el.ayar.tumListe && ilkiSec) $("#b-" + k, el.liste)?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (ilkiSec && !el.ayar.tumListe) sec(liste[0]);
    else if (d.urun) isaretle();
  }
  function isaretle() {
    for (const b of el.liste.querySelectorAll("[data-urun]")) b.setAttribute("aria-current", b.dataset.urun === d.urun?.id);
    const s = el.liste.querySelector('[aria-current="true"]'), L = el.liste;
    if (s && L.scrollHeight > L.clientHeight + 4) L.scrollTo({ top: s.offsetTop - L.offsetTop - L.clientHeight / 3, behavior: SABIT ? "auto" : "smooth" });
    if (s && L.scrollWidth > L.clientWidth + 4) L.scrollTo({ left: s.offsetLeft - L.clientWidth / 2 + s.clientWidth / 2, behavior: SABIT ? "auto" : "smooth" });
  }
  function komsu(y) {
    const l = URUNLER.filter((u) => u.kat === d.urun.kat), i = l.indexOf(d.urun);
    sec(l[(i + y + l.length) % l.length], y);
  }
  function kaydirmaKur() {
    let x0 = null, y0 = 0;
    el.sahne.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") { x0 = e.clientX; y0 = e.clientY; } });
    el.sahne.addEventListener("pointerup", (e) => {
      if (x0 === null || d.kur) return;
      const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) komsu(dx < 0 ? 1 : -1);
    });
  }

  // ---------- arka plan ve raf ----------
  let arkaUst = 1;
  function arkaKoy(a) {
    const degisti = d.arka !== a || !el.arka.style.backgroundImage;
    d.arka = a;
    rafHesap(degisti);
  }
  function arkaUrl() {
    const r = el.sahne.getBoundingClientRect();
    const dik = r.height > r.width * 1.05;
    return { url: `url(${ARKA}bg-${d.arka}-${dik ? "tall" : "wide"}.webp)`, tip: dik ? "t" : "w", r };
  }
  function rafHesap(gecis) {
    const { url, tip, r } = arkaUrl();
    const [on, arka] = arkaUst ? [el.arka, el.arka2] : [el.arka2, el.arka];
    if (on.style.backgroundImage !== url) {
      if (gecis === true && !SABIT) { arka.style.backgroundImage = url; arka.classList.add("on"); on.classList.remove("on"); arkaUst = 1 - arkaUst; }
      else { on.style.backgroundImage = url; on.classList.add("on"); }
    }
    const gorH = Math.max(r.height, r.width / ORAN[tip]);
    const taban = gorH * (1 - RAF[d.arka][tip]);
    const enaz = parseFloat(getComputedStyle(el.sahne).getPropertyValue("--taban-min")) || 0;
    const enfazla = parseFloat(getComputedStyle(el.sahne).getPropertyValue("--taban-max")) || 1e9;
    el.sahne.style.setProperty("--taban", Math.min(enfazla, Math.max(taban, enaz, r.height * 0.06)) + "px");
    boyut();
  }
  function boyut() {
    const b = d.boy2; if (!b) return;
    const r = el.sahne.getBoundingClientRect(), cs = getComputedStyle(el.sahne);
    const uh = parseFloat(cs.getPropertyValue("--uh")) || 0.5, uw = parseFloat(cs.getPropertyValue("--uw")) || 0.6;
    let k = (r.height * uh * (b.yalniz ? 1.2 : 1)) / b.nh;
    k = Math.min(k, (r.width * uw) / Math.max(b.nw, b.sw));
    el.fotoN.style.width = b.nw * k + "px";
    el.fotoS.style.width = b.sw * k + "px";
    el.sahne.style.setProperty("--uyuk", b.nh * k + "px");
    el.sahne.style.setProperty("--ugen", b.nw * k + "px");
  }

  // ---------- içecek seçimi ve sahne animasyonu ----------
  function sec(u, yon = 0) {
    if (!u) return;
    if (d.kur) kurAc(false, true);
    d.urun = u; d.ekli = new Set(); d.cikan = new Set(); d.boy = "o";
    if (u.kat !== d.kat && !el.ayar.tumListe) kategori(u.kat, false);
    if (el.ayar.tumListe) { d.kat = u.kat; for (const b of el.sekmeler.children) b.setAttribute("aria-pressed", b.dataset.kat === u.kat); }
    isaretle();
    const arka = KATEGORI.find((k) => k.id === u.kat).arka;
    arkaKoy(arka);
    ortamKoy(u.kat === "sicak" ? "hot" : u.kat === "ferah" ? "refresh" : "cold");
    panelCiz();
    const yukle = (src) => new Promise((ok) => { if (!src) return ok(null); const i = new Image(); i.onload = i.onerror = () => ok(i); i.src = src; });
    el.urun.style.setProperty("--yon", yon || 0);
    el.urun.classList.add("cikis"); el.golge.classList.add("cikis");
    Promise.all([yukle(u.foto), yukle(u.sicrama), new Promise((ok) => setTimeout(ok, SABIT ? 0 : 260))]).then(([iN, iS]) => {
      if (d.urun !== u) return;
      d.boy2 = { nw: iN.naturalWidth, nh: iN.naturalHeight, sw: (iS || iN).naturalWidth, sh: (iS || iN).naturalHeight, yalniz: u.yalnizSicrama };
      el.fotoN.src = u.foto; el.fotoS.src = u.sicrama || u.foto;
      boyut();
      el.urun.dataset.yalniz = u.yalnizSicrama ? "1" : "";
      el.urun.classList.remove("cikis"); el.golge.classList.remove("cikis");
      oynat();
    });
  }
  let zaman = [];
  const sonra = (ms, f) => zaman.push(setTimeout(f, ms));
  function oynat() {
    zaman.forEach(clearTimeout); zaman = [];
    const u = d.urun, k = el.urun;
    k.classList.remove("gir", "cok", "sicra", "zipla");
    el.halka.classList.remove("yay");
    if (SABIT || AZ) { if (u.sicrama) k.classList.add("sicra"); return; }
    void k.offsetWidth;
    k.classList.add("gir");
    sonra(650, () => parla(u.yalnizSicrama ? el.fotoS : el.fotoN));
    sonra(1250, () => { k.classList.add("cok"); });
    sonra(1400, () => {
      if (u.sicrama) k.classList.add("sicra");
      k.classList.remove("cok");
      el.halka.classList.remove("yay"); void el.halka.offsetWidth; el.halka.classList.add("yay");
      el.sahne.classList.remove("nabiz"); void el.sahne.offsetWidth; el.sahne.classList.add("nabiz");
      damlalar(urunRengi(u)); isilti();
    });
    sonra(2100, () => parla(el.fotoS));
  }
  function parla(img) {
    if (SABIT || AZ || !img.src) return;
    const p = el.parlama;
    Object.assign(p.style, { left: img.offsetLeft + "px", top: img.offsetTop + "px", width: img.offsetWidth + "px", height: img.offsetHeight + "px" });
    p.style.setProperty("--maske", `url("${img.src}")`);
    p.classList.remove("git"); void p.offsetWidth; p.classList.add("git");
  }
  function urunRengi(u) {
    const id = u.sabit.find((m) => malz(m)[2] === "baz") || u.tarif[0] || "espresso";
    const sut = u.tarif.find((m) => malz(m)[2] === "sut");
    return sut && !u.id.includes("americano") ? karisim([{ renk: malz(id)[3], b: 1 }, { renk: malz(sut)[3], b: 1.2 }]) : malz(id)[3];
  }
  function damlalar(renk) {
    if (SABIT || AZ) return;
    const r = el.urun.getBoundingClientRect(), s = el.sahne.getBoundingClientRect();
    const cx = r.left - s.left + r.width / 2, cy = r.top - s.top + r.height * 0.3;
    for (let i = 0; i < 14; i++) {
      const p = yap("", el.damla, "i");
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, m = 80 + Math.random() * r.width * 0.5;
      p.style.cssText = `left:${cx + (Math.random() - 0.5) * r.width * 0.4}px;top:${cy}px;--x:${Math.cos(a) * m}px;--y:${Math.sin(a) * m}px;--d:${(Math.random() * 0.1).toFixed(2)}s;--b:${(4 + Math.random() * 7).toFixed(1)}px;background:${renk}`;
      setTimeout(() => p.remove(), 1500);
    }
  }
  function isilti(hedef) {
    if (SABIT || AZ) return;
    const r = (hedef || el.urun).getBoundingClientRect(), s = el.sahne.getBoundingClientRect();
    const cx = r.left - s.left + r.width / 2, cy = r.top - s.top + r.height * 0.3;
    for (let i = 0; i < 16; i++) {
      const p = yap("", el.isilti, "i");
      const a = (i / 16) * Math.PI * 2 + Math.random() * 0.4, m = 60 + Math.random() * r.width * 0.45;
      p.style.cssText = `left:${cx}px;top:${cy}px;--x:${Math.cos(a) * m}px;--y:${Math.sin(a) * m * 0.8 - 30}px;animation-delay:${(Math.random() * 0.15).toFixed(2)}s`;
      setTimeout(() => p.remove(), 1400);
    }
  }
  function zipla(z) { z.classList.remove("zipla"); void z.offsetWidth; z.classList.add("zipla"); }
  function gorunenFoto() { return el.urun.classList.contains("sicra") || el.urun.dataset.yalniz ? el.fotoS : el.fotoN; }

  // ---------- panel: boy, tarif, ekler ----------
  function cip(id, durum, isaret) {
    const [ad, dosya, , , f] = malz(id);
    return `<button type="button" class="cip" data-m="${id}" aria-pressed="${durum}"><img src="${R + dosya}.webp" alt="" loading="lazy"><span>${ad}</span>${isaret === "ek" && f ? `<small>+${TL(f)}</small>` : ""}<em aria-hidden="true">${durum ? "×" : "+"}</em></button>`;
  }
  function boyCiz() {
    if (!el.boy) return;
    el.boy.hidden = BOYSUZ.has(d.urun.id);
    el.boy.innerHTML = BOYLAR.map(([id, ad, f], i) => `<button type="button" data-boy="${id}" aria-pressed="${d.boy === id}"><svg viewBox="0 0 24 30" style="height:${16 + i * 5}px" aria-hidden="true"><path d="M4 4h16l-2 24H6z" fill="currentColor" opacity=".25" stroke="currentColor" stroke-width="1.6"/></svg><span>${ad}</span><small>${f ? (f > 0 ? "+" : "−") + TL(Math.abs(f)) : "standart"}</small></button>`).join("");
  }
  function panelCiz() {
    const u = d.urun;
    el.ad.textContent = u.ad; el.acik.textContent = u.acik;
    el.sabit.innerHTML = u.sabit.map((id) => `<span><img src="${R + malz(id)[1]}.webp" alt="">${malz(id)[0]}</span>`).join("");
    el.tarif.innerHTML = u.tarif.length ? u.tarif.map((id) => cip(id, !d.cikan.has(id), "tarif")).join("") : `<p class="bos">Bu içecek olduğu gibi hazırlanır.</p>`;
    el.ekler.innerHTML = u.ekstra.filter((id) => !u.tarif.includes(id) && !u.sabit.includes(id)).map((id) => cip(id, d.ekli.has(id), "ek")).join("");
    boyCiz(); fiyatYaz();
    const p = el.urunPanel; p.classList.remove("geldi"); void p.offsetWidth; p.classList.add("geldi");
  }
  function fiyatHesap() { let f = d.urun.fiyat + (BOYSUZ.has(d.urun.id) ? 0 : BOYLAR.find((b) => b[0] === d.boy)[2]); for (const id of d.ekli) f += malz(id)[4]; return f; }
  let sayac;
  function fiyatYaz() {
    el.fiyat.textContent = TL(d.urun.fiyat);
    sayiAkit(el.toplam, fiyatHesap());
  }
  function sayiAkit(e, hedef) {
    const bas = parseInt((e.textContent || "0").replace(/\D/g, "")) || hedef;
    if (SABIT || AZ || bas === hedef) { e.textContent = TL(hedef); return; }
    cancelAnimationFrame(sayac);
    const t0 = performance.now();
    const adim = (t) => { const k = Math.min(1, (t - t0) / 380); e.textContent = TL(Math.round(bas + (hedef - bas) * (1 - (1 - k) ** 3))); if (k < 1) sayac = requestAnimationFrame(adim); };
    sayac = requestAnimationFrame(adim);
    e.classList.remove("titre"); void e.offsetWidth; e.classList.add("titre");
  }
  function ozet() {
    const p = [...d.ekli].map((id) => "+" + malz(id)[0].toLowerCase()).concat([...d.cikan].map((id) => "−" + malz(id)[0].toLowerCase()));
    return p.join(", ");
  }
  function tarifDegis(id, btn) {
    if (d.cikan.has(id)) { d.cikan.delete(id); uc(btn, "iceri"); } else { d.cikan.add(id); uc(btn, "disari"); }
    btn.setAttribute("aria-pressed", !d.cikan.has(id)); btn.querySelector("em").textContent = d.cikan.has(id) ? "+" : "×";
    fiyatYaz();
  }
  function ekDegis(id, btn) {
    if (d.ekli.has(id)) { d.ekli.delete(id); uc(btn, "disari"); } else { d.ekli.add(id); uc(btn, "iceri"); }
    btn.setAttribute("aria-pressed", d.ekli.has(id)); btn.querySelector("em").textContent = d.ekli.has(id) ? "×" : "+";
    fiyatYaz();
  }
  function uc(btn, yon, bitince) {
    const img = btn.querySelector("img"); if (!img || SABIT || AZ) { bitince?.(); return; }
    const a = img.getBoundingClientRect();
    const h = (d.kur ? el.kur : el.urun).getBoundingClientRect();
    const hx = h.left + h.width / 2 - a.width / 2, hy = h.top + h.height * (d.kur ? 0.12 : 0.32) - a.height / 2;
    const k = img.cloneNode(); k.className = "ucan";
    Object.assign(k.style, { left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px" });
    document.body.appendChild(k);
    const dx = hx - a.left, dy = hy - a.top;
    const kare = yon === "iceri"
      ? [{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) scale(2.2) rotate(-12deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(${dx}px,${dy}px) scale(.35) rotate(8deg)`, opacity: 0 }]
      : [{ transform: `translate(${dx}px,${dy}px) scale(.4)`, opacity: 0 }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 100}px) scale(1.8) rotate(10deg)`, opacity: 1, offset: 0.4 }, { transform: "translate(0,0) scale(1)", opacity: 0.2 }];
    k.animate(kare, { duration: d.kur ? 620 : 820, easing: "cubic-bezier(.3,.7,.3,1)" }).onfinish = () => {
      k.remove();
      if (yon === "iceri" && !d.kur) zipla(el.urun);
      bitince?.();
    };
  }

  // ---------- sepet çekmecesi ----------
  function sepetKur() {
    const c = yap("sepet-cekmece", document.body, "aside");
    c.setAttribute("aria-label", "Sepet"); c.hidden = true;
    c.innerHTML = `<div class="perde" data-kapat></div><div class="cekmece"><header><h2>Sepetin</h2><button type="button" class="kapat" data-kapat aria-label="Kapat">×</button></header><div class="kalemler"></div><footer><div class="tutar"><small>Toplam</small><b class="s-toplam"></b></div><button type="button" class="btn s-tamam">Siparişi tamamla</button><p class="s-not">Örnek sipariş ekranı · ödeme alınmaz</p></footer></div>`;
    el.cekmece = c;
    c.addEventListener("click", (e) => {
      if (e.target.closest("[data-kapat]")) return sepetAc(false);
      const b = e.target.closest("[data-adet]"); if (b) { const i = +b.dataset.i; d.sepet[i].adet += +b.dataset.adet; if (d.sepet[i].adet < 1) d.sepet.splice(i, 1); sepetCiz(); }
      if (e.target.closest(".s-tamam")) { if (!d.sepet.length) return; d.sepet = []; sepetCiz(); sepetAc(false); tost("Örnek sipariş alındı · afiyet olsun"); konfeti(); }
    });
    (el.sepetAc || document.querySelector(".sepet"))?.addEventListener("click", () => sepetAc(true));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !c.hidden) sepetAc(false); });
  }
  function sepetAc(ac) {
    const c = el.cekmece;
    if (ac) { sepetCiz(); c.hidden = false; requestAnimationFrame(() => c.classList.add("acik")); c.querySelector(".kapat").focus(); }
    else { c.classList.remove("acik"); setTimeout(() => (c.hidden = true), 300); }
  }
  function sepetCiz() {
    const k = el.cekmece.querySelector(".kalemler");
    k.innerHTML = d.sepet.length ? d.sepet.map((s, i) => `<div class="kalem">${s.foto ? `<img src="${s.foto}" alt="">` : `<span class="kendi"><svg viewBox="0 0 60 80" width="40" aria-hidden="true"><path d="M8 8h44l-6 66H14z" fill="rgba(217,160,102,.35)" stroke="currentColor" stroke-width="2"/><ellipse cx="30" cy="8" rx="22" ry="4" fill="none" stroke="currentColor" stroke-width="2"/></svg></span>`}<div><b>${s.ad}</b>${s.not ? `<small>${s.not}</small>` : ""}<span>${TL(s.fiyat)}</span></div><div class="adet"><button type="button" data-i="${i}" data-adet="-1" aria-label="Azalt">−</button><output>${s.adet}</output><button type="button" data-i="${i}" data-adet="1" aria-label="Arttır">+</button></div></div>`).join("") : `<p class="bos">Sepetin boş. Bir içecek seç ya da kendi kahveni yap.</p>`;
    el.cekmece.querySelector(".s-toplam").textContent = TL(d.sepet.reduce((t, s) => t + s.fiyat * s.adet, 0));
    const n = d.sepet.reduce((t, s) => t + s.adet, 0);
    el.sepetSay.textContent = n; el.sepetSay.hidden = !n;
  }
  function sepete(ad, not, f, fotoEl, yedekFoto) {
    d.sepet.push({ ad, not, fiyat: f, adet: 1, foto: fotoEl?.src || yedekFoto || null });
    const hedef = el.sepetAc || document.querySelector(".sepet");
    const kaynak = fotoEl || (d.kur ? el.kur : null);
    if (kaynak && hedef && !SABIT && !AZ) {
      const a = kaynak.getBoundingClientRect(), h = hedef.getBoundingClientRect();
      const k = fotoEl ? fotoEl.cloneNode() : yap("ucan-kendi");
      k.classList.add("ucan");
      Object.assign(k.style, { left: a.left + "px", top: a.top + "px", width: a.width + "px", height: (fotoEl ? a.height : a.width) + "px" });
      document.body.appendChild(k);
      k.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${(h.left - a.left) * 0.4}px,${(h.top - a.top) * 0.4 - 80}px) scale(.55)`, opacity: 1, offset: 0.45 }, { transform: `translate(${h.left + h.width / 2 - a.left - a.width / 2}px,${h.top + h.height / 2 - a.top - a.height / 2}px) scale(.06)`, opacity: 0.4 }], { duration: 850, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => { k.remove(); sepetCiz(); zipla(hedef); };
    } else sepetCiz();
    tost("Sepete eklendi · " + ad + " · " + TL(f));
  }
  let tostZ;
  function tost(m) { el.tost.textContent = m; el.tost.classList.add("acik"); clearTimeout(tostZ); tostZ = setTimeout(() => el.tost.classList.remove("acik"), 2800); }
  function konfeti() {
    if (SABIT || AZ) return;
    const k = yap("konfeti", document.body);
    for (let i = 0; i < 26; i++) {
      const img = yap("", k, "img"); img.src = R + (i % 3 ? "ing-coffee-beans" : "ing-sugar") + ".webp"; img.alt = "";
      img.style.cssText = `left:${Math.random() * 100}%;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;--t:${(1.6 + Math.random() * 1.4).toFixed(2)}s;--g:${(Math.random() * 0.5).toFixed(2)}s;width:${(30 + Math.random() * 30).toFixed(0)}px`;
    }
    setTimeout(() => k.remove(), 3600);
  }

  // ---------- kendi kahveni yap ----------
  const ADIMLAR = [{ id: "bardak", ad: "Bardak" }].concat(KUR_GRUP.map((g) => ({ id: g.id, ad: g.ad, liste: g.liste })));
  function kurAc(ac, sessiz) {
    d.kur = ac;
    document.body.classList.toggle("kur-acik", ac);
    el.kurBtn.setAttribute("aria-pressed", ac);
    el.kurPanel.hidden = !ac; el.urunPanel.hidden = ac;
    requestAnimationFrame(() => rafHesap());
    el.urun.hidden = ac; el.golge.hidden = ac; el.kur.hidden = !ac; el.kurBaslik.hidden = !ac;
    if (ac) {
      arkaKoy("classic"); ortamKoy("classic");
      d.adim = d.katman.length ? 1 : 0;
      kurCiz(true); adimCiz();
      el.kur.classList.remove("gir"); void el.kur.offsetWidth; el.kur.classList.add("gir");
    } else if (!sessiz && d.urun) { const a = KATEGORI.find((k) => k.id === d.urun.kat).arka; arkaKoy(a); ortamKoy(d.urun.kat === "sicak" ? "hot" : d.urun.kat === "ferah" ? "refresh" : "cold"); }
  }
  function adimSec(i) { d.adim = Math.max(0, Math.min(ADIMLAR.length - 1, i)); adimCiz(); }
  function adimCiz() {
    el.kurAdim.innerHTML = ADIMLAR.map((a, i) => {
      const say = i === 0 ? 1 : d.katman.filter((m) => a.liste.includes(m)).length;
      return `<button type="button" data-adim="${i}" aria-pressed="${d.adim === i}"><i>${say ? "✓" : i + 1}</i>${a.ad}</button>`;
    }).join("");
    const a = ADIMLAR[d.adim];
    if (a.id === "bardak") {
      el.kurIcerik.innerHTML = `<div class="bardak-sec">${BARDAKLAR.map((b) => `<button type="button" data-bardak="${b.id}" aria-pressed="${d.bardak === b.id}">${b.foto ? `<img src="${b.foto}" alt="">` : `<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M8 8h44l-6 66H14z" fill="rgba(255,255,255,.3)" stroke="currentColor" stroke-width="2"/><ellipse cx="30" cy="8" rx="22" ry="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 14l5 54" stroke="currentColor" stroke-width="3" opacity=".5"/></svg>`}<span>${b.ad}</span><small>${b.id === "buzlu" ? "Katmanlar görünür" : b.id === "porselen" ? "Sıcak, köpük sanatlı" : "Kapaklı, yolda"}</small></button>`).join("")}</div>`;
    } else {
      el.kurIcerik.innerHTML = `<div class="karolar">${a.liste.map((id) => { const [ad, dosya, gr] = malz(id); const f = KUR_UCRET[gr]; const var_ = d.katman.includes(id); const n = d.katman.filter((m) => m === id).length; return `<div class="karo" data-m="${id}" role="button" tabindex="0" aria-pressed="${var_}"><img src="${R + dosya}.webp" alt="" loading="lazy"><span>${ad}</span><small>${f ? "+" + TL(f) : "ücretsiz"}</small><b class="adet-rozet">${n > 1 ? "×" + n : "✓"}</b><button type="button" class="eksi" data-eksi aria-label="${ad} çıkar">−</button></div>`; }).join("")}</div><p class="ipucu-kur">Dokun: ekle (istediğin kadar) · − : bir tane çıkar</p>`;
    }
    el.kurIcerik.insertAdjacentHTML("beforeend", d.adim < ADIMLAR.length - 1 ? `<button type="button" class="ileri" data-ileri>Sonraki: ${ADIMLAR[d.adim + 1].ad} →</button>` : "");
    el.kurIcerik.classList.remove("geldi"); void el.kurIcerik.offsetWidth; el.kurIcerik.classList.add("geldi");
  }
  function kurFiyat() { return d.katman.reduce((t, id) => t + KUR_UCRET[malz(id)[2]], KUR_FIYAT); }
  function kurEkle(id, btn) {
    const gr = malz(id)[2];
    if (sivilar().top >= 5.2 && ["baz", "sut", "surup"].includes(gr)) tost("Bardak ağzına kadar doldu, yine de ekleniyor");
    if (d.hazir) { d.hazir = false; kurCiz(); }
    d.katman.push(id);
    karoDurum(btn);
    uc(btn, "iceri", () => { efekt(id); kurCiz(); adimSayaci(); });
    kurListe();
  }
  function kurCikar(i) {
    const id = d.katman[i]; d.katman.splice(i, 1); d.hazir = false; kurCiz(); adimSayaci();
    const b = el.kurIcerik.querySelector(`[data-m="${id}"]`); if (b) { karoDurum(b); uc(b, "disari"); }
    tost(malz(id)[0] + " çıkarıldı");
  }
  function karoDurum(b) {
    const n = d.katman.filter((m) => m === b.dataset.m).length;
    b.setAttribute("aria-pressed", n > 0);
    b.querySelector(".adet-rozet").textContent = n > 1 ? "×" + n : "✓";
    const f = KUR_UCRET[malz(b.dataset.m)[2]];
    b.querySelector("small").textContent = f ? "+" + TL(f) : "ücretsiz";
  }

  function adimSayaci() {
    ADIMLAR.forEach((a, i) => { if (!i) return; const b = el.kurAdim.querySelector(`[data-adim="${i}"] i`); if (b) b.textContent = d.katman.some((m) => a.liste.includes(m)) ? "✓" : i + 1; });
  }
  function kurListe() {
    el.kurKatman.innerHTML = d.katman.length
      ? d.katman.map((id, i) => `<button type="button" data-i="${i}" title="Çıkar"><img src="${R + malz(id)[1]}.webp" alt="">${malz(id)[0]}<em aria-hidden="true">×</em></button>`).join("")
      : `<p class="bos">Bardak boş. Bir baz seçerek başla.</p>`;
    sayiAkit(el.kurToplam, kurFiyat());
    const ad = kurAdi();
    el.kurBaslik.innerHTML = `<small>${d.hazir ? "Hazır!" : "Senin tarifin"}</small><b>${ad}</b>`;
    el.kurHazir.disabled = !sivilar().s.length;
    el.kurHazir.textContent = d.hazir ? "Hazır ✓" : "Hazırla";
  }
  // tarife göre otomatik isim: "Buzlu Fındıklı Yulaf Latte" gibi
  function kurAdi() {
    const k = new Set(d.katman); if (!k.size) return "Boş bardak";
    const sut = ["milk", "oat", "almond", "coconut", "sweet-cream"].some((m) => k.has(m));
    const kahve = k.has("espresso") || k.has("extra-shot");
    let ana = "Özel karışım";
    if (k.has("lemonade")) ana = "Limonata";
    else if (k.has("fruit-base")) ana = sut ? "Pembe İçecek" : "Meyveli Ferahlatıcı";
    else if (k.has("white-chocolate") && kahve) ana = "Beyaz Mocha";
    else if (k.has("chocolate") && kahve) ana = "Mocha";
    else if (k.has("chocolate") || k.has("white-chocolate")) ana = "Çikolata";
    else if (k.has("matcha")) ana = sut ? "Matcha Latte" : "Matcha";
    else if (k.has("chai")) ana = sut ? "Chai Latte" : "Chai";
    else if (k.has("cold-brew")) ana = sut ? "Kremalı Cold Brew" : "Cold Brew";
    else if (k.has("demleme")) ana = sut ? "Sütlü Filtre" : "Filtre Kahve";
    else if (kahve) ana = sut ? (k.has("milk-foam") && d.bardak === "porselen" ? "Cappuccino" : "Latte") : (k.has("extra-shot") && k.has("espresso") ? "Doppio" : "Espresso");
    else if (sut) ana = "Sıcak Süt";
    const on = [];
    if (k.has("ice")) on.push("Buzlu");
    const SIF = { caramel: "Karamelli", vanilla: "Vanilyalı", hazelnut: "Fındıklı", "brown-sugar": "Esmer Şekerli", "pumpkin-spice": "Balkabaklı" };
    for (const m of d.katman) if (SIF[m] && !on.includes(SIF[m])) on.push(SIF[m]);
    const SUT = { oat: "Yulaflı", almond: "Bademli", coconut: "Hindistan Cevizli" };
    for (const m of d.katman) if (SUT[m]) { on.push(SUT[m]); break; }
    return (on.slice(0, 3).join(" ") + " " + ana).trim();
  }
  function sivilar() {
    const s = []; let top = 0;
    for (const id of d.katman) { const [, , gr, renk] = malz(id); if (gr === "baz" || gr === "sut" || gr === "surup") { const b = gr === "sut" ? 1.4 : gr === "surup" ? 0.35 : 1; s.push({ id, renk, b, gr }); top += b; } }
    return { s, top };
  }
  function karisim(s) {
    if (!s.length) return null;
    let r = 0, g = 0, b = 0, t = 0;
    for (const k of s) { const n = parseInt(k.renk.slice(1), 16); r += (n >> 16) * k.b; g += ((n >> 8) & 255) * k.b; b += (n & 255) * k.b; t += k.b; }
    return `rgb(${Math.round(r / t)},${Math.round(g / t)},${Math.round(b / t)})`;
  }
  // bardak geometrisi (#kur kutusunun %'si): sıvı yüzeyinin y'si, ağız genişliği
  function yuzeyY(dolu) {
    if (d.bardak === "buzlu") return 97.5 - dolu * 0.88 * 91;
    if (d.bardak === "porselen") return 33 + (1 - dolu) * 9;
    return 35;
  }
  const KUPLAR = [[18, 0], [52, 6], [30, 18], [60, 24], [24, 34]];
  function kurCiz(yeniBardak) {
    const { s, top } = sivilar();
    const dolu = Math.min(1, top / 5.2);
    const ust = d.katman.filter((id) => malz(id)[2] === "ust");
    const buz = d.katman.includes("ice");
    const meyve = d.katman.filter((id) => malz(id)[2] === "meyve");
    let yuk = 0;
    const duraklar = s.map((k) => { const a = (yuk / top) * 100; yuk += k.b; return `${k.renk} ${a.toFixed(1)}%, ${k.renk} ${((yuk / top) * 100 - 3).toFixed(1)}%`; });
    const degrade = s.length ? `linear-gradient(to top, ${duraklar.join(", ")})` : "none";
    const kopuk = ust.filter((id) => ["milk-foam", "cold-foam"].includes(id));
    const santi = ust.includes("whipped-cream");
    const sos = ust.filter((id) => ["caramel-sauce", "chocolate-sauce"].includes(id));
    const toz = ust.filter((id) => TOZ.has(id));
    const parca = ust.filter((id) => PARCA.has(id));
    const k = el.kur;
    if (yeniBardak || k.dataset.bardak !== d.bardak) {
      k.dataset.bardak = d.bardak;
      const ortak = `<div class="akis"></div><div class="serpinti"></div>`;
      if (d.bardak === "buzlu") k.innerHTML = `<div class="kb buzlu"><div class="ic"><div class="sivi"><span class="dalga"></span></div><div class="kuplar">${KUPLAR.map(([x, y], i) => `<i style="--x:${x}%;--y:${y}%;--i:${i}"></i>`).join("")}</div><div class="meyveler"></div><svg class="sos-cizgi" viewBox="0 0 100 100" preserveAspectRatio="none"></svg><div class="kopuk"></div></div>
        <svg class="cerceve" viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="parla" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".16" stop-color="#fff" stop-opacity=".07"/><stop offset=".82" stop-color="#fff" stop-opacity=".03"/><stop offset=".93" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient></defs>
        <path d="M14 20 L186 20 L166 292 Q100 300 34 292 Z" fill="url(#parla)" stroke="rgba(255,255,255,.8)" stroke-width="2.2"/><ellipse cx="100" cy="20" rx="86" ry="10" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.95)" stroke-width="2.4"/><path d="M30 40 L44 270" stroke="rgba(255,255,255,.5)" stroke-width="6" stroke-linecap="round"/><path d="M168 46 L156 250" stroke="rgba(255,255,255,.22)" stroke-width="3" stroke-linecap="round"/></svg>
        <div class="bugu"></div><img class="santi" src="${R}ing-whipped-cream.webp" alt=""><svg class="ust-sos" viewBox="0 0 100 30" preserveAspectRatio="none"></svg><div class="parcalar"></div>
        <svg class="pipet" viewBox="0 0 40 300" aria-hidden="true"><defs><linearGradient id="pp" x1="0" x2="1"><stop offset="0" stop-color="#2f5d3a"/><stop offset=".5" stop-color="#4c8a5a"/><stop offset="1" stop-color="#244a2e"/></linearGradient></defs><path d="M14 0h12v300H14z" fill="url(#pp)"/></svg>
        <svg class="kubbe" viewBox="0 0 200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M10 86 Q12 6 100 4 Q188 6 190 86 Z" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.85)" stroke-width="2.2"/><ellipse cx="100" cy="86" rx="92" ry="6" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="3"/><path d="M40 70 Q44 26 92 16" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="5" stroke-linecap="round"/></svg>${ortak}</div>`;
      else if (d.bardak === "porselen") k.innerHTML = `<div class="kb porselen"><img class="fincan" src="${BARDAKLAR[1].foto}" alt="Porselen fincan"><div class="yuzey"><span class="dalga"></span><svg class="sanat" viewBox="0 0 100 34" aria-hidden="true"><path pathLength="1" d="M50 30 C50 22 50 14 50 8 M50 9 C42 4 30 8 34 15 C38 21 50 21 50 30 C50 21 62 21 66 15 C70 8 58 4 50 9"/></svg><svg class="ust-sos" viewBox="0 0 100 34" preserveAspectRatio="none"></svg><div class="toz-kat"></div></div><img class="santi" src="${R}ing-whipped-cream.webp" alt=""><div class="parcalar"></div><div class="buhar kucuk"><span></span><span></span><span></span></div>${ortak}</div>`;
      else k.innerHTML = `<div class="kb karton"><img class="fincan govde" src="${BARDAKLAR[2].foto}" alt="Karton bardak"><div class="yuzey"><span class="dalga"></span><div class="toz-kat"></div></div><img class="santi" src="${R}ing-whipped-cream.webp" alt=""><div class="parcalar"></div><div class="kesit"><div class="sivi"></div><div class="kopuk"></div></div><img class="fincan kapak" src="${BARDAKLAR[2].foto}" alt=""><div class="buhar kucuk"><span></span><span></span><span></span></div>${ortak}</div>`;
    }
    const kb = k.firstElementChild;
    kb.style.setProperty("--dolu", dolu);
    kb.style.setProperty("--yy", yuzeyY(dolu) + "%");
    kb.style.setProperty("--degrade", degrade);
    kb.style.setProperty("--renk", karisim(s) || "transparent");
    kb.classList.toggle("bos", !s.length);
    kb.classList.toggle("buz-var", buz);
    kb.classList.toggle("kopuklu", kopuk.length > 0);
    kb.classList.toggle("santili", santi);
    kb.classList.toggle("tozlu", toz.length > 0);
    kb.classList.toggle("hazir", d.hazir);
    kb.classList.toggle("sicak", !buz);
    kb.classList.toggle("kapaksiz", d.bardak === "karton" && d.katman.length > 0 && !(d.hazir && !santi && !parca.length && !toz.length));
    if (toz.length) kb.style.setProperty("--toz", malz(toz[toz.length - 1])[3]);
    const kp = kb.querySelector(".kopuk"); if (kp) kp.classList.toggle("var", kopuk.length > 0);
    // sos: bardak içinde duvardan akan çizgiler + üstte zikzak
    const sc = kb.querySelector(".sos-cizgi");
    if (sc) sc.innerHTML = sos.map((id, j) => [8, 30, 56, 80].map((x, i) => `<path pathLength="1" d="M${x + j * 4} 0 C${x + 6 + j * 4} 18 ${x - 4 + j * 4} 36 ${x + 3 + j * 4} ${52 + i * 9}" stroke="${malz(id)[3]}" style="--i:${i}"/>`).join("")).join("");
    const us = kb.querySelector(".ust-sos");
    if (us) us.innerHTML = sos.map((id, j) => `<path pathLength="1" d="M8 ${10 + j * 6} L20 ${22 + j * 3} L32 ${8 + j * 6} L44 ${22 + j * 3} L56 ${8 + j * 6} L68 ${22 + j * 3} L80 ${8 + j * 6} L92 ${20 + j * 3}" stroke="${malz(id)[3]}"/>`).join("");
    const mv = kb.querySelector(".meyveler");
    if (mv) mv.innerHTML = meyve.map((id, i) => `<img src="${R + malz(id)[1]}.webp" alt="" style="--i:${i}">`).join("");
    const pr = kb.querySelector(".parcalar");
    if (pr) pr.innerHTML = parca.concat(d.bardak === "buzlu" ? [] : meyve).map((id, i) => `<img src="${R + malz(id)[1]}.webp" alt="" style="--i:${i}">`).join("");
    kurListe();
  }
  // malzemeye özel an: sıvı akar, buz düşer, toz serpilir, sos çizilir
  function efekt(id) {
    if (SABIT || AZ) return;
    const kb = el.kur.firstElementChild; if (!kb) return;
    const [, , gr, renk] = malz(id);
    const { top } = sivilar();
    const y = yuzeyY(Math.min(1, top / 5.2));
    if (gr === "baz" || gr === "sut" || gr === "surup") {
      const a = kb.querySelector(".akis");
      a.style.setProperty("--renk", renk); a.style.setProperty("--yy", y + "%");
      a.style.setProperty("--gen", gr === "sut" ? "9%" : gr === "surup" ? "2.6%" : "5%");
      a.classList.remove("ak"); void a.offsetWidth; a.classList.add("ak");
      setTimeout(() => { const dl = kb.querySelector(".dalga"); dl?.classList.remove("oyna"); void dl?.offsetWidth; dl?.classList.add("oyna"); }, 500);
    } else if (id === "ice") {
      kb.querySelectorAll(".kuplar i").forEach((c) => { c.classList.remove("dus"); void c.offsetWidth; c.classList.add("dus"); });
    } else if (TOZ.has(id)) {
      const sp = kb.querySelector(".serpinti");
      for (let i = 0; i < 46; i++) {
        const p = yap("", sp, "i");
        p.style.cssText = `left:${30 + Math.random() * 40}%;--yy:${y}%;--d:${(Math.random() * 0.6).toFixed(2)}s;background:${renk};--x:${((Math.random() - 0.5) * 30).toFixed(0)}px`;
        setTimeout(() => p.remove(), 1600);
      }
    } else if (id === "whipped-cream") {
      const s = kb.querySelector(".santi"); s.classList.remove("in"); void s.offsetWidth; s.classList.add("in");
    }
    zipla(el.kur);
  }
  function hazirla() {
    if (!sivilar().s.length) return tost("Önce bir baz ekle");
    d.hazir = true; kurCiz();
    if (!SABIT && !AZ) { el.kur.classList.remove("sun"); void el.kur.offsetWidth; el.kur.classList.add("sun"); isilti(el.kur); konfeti(); }
    tost(kurAdi() + " hazır · " + TL(kurFiyat()));
  }

  window.KAFE = { baslat };
})();
