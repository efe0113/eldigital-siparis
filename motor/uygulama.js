// EL Digital 3D Sipariş · müşteri ekranı (A): sürükle-çıkar, sürükle-ekle, soslar 1-4, içindekiler, en çok tercih edilenler, sipariş formu ve takip.
import { dilimKur } from "./dilim.js";
import { katmanKur } from "./katman.js";
import { bardakKur } from "./bardak.js";
import { URUNLER, ALERJEN } from "./urunler.js";
import { VERI, siparisDurumu, yeniResimUrl } from "./veri.js";

const kok = document.getElementById("uygulama");
const urun = URUNLER[kok.dataset.urun];
// gerçek restoran: ?r=<ad> (örn. /burger/?r=kardesler -> işletme "burger-kardesler"); yoksa demo
const RQ = (new URLSearchParams(location.search).get("r") || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 24);
const ISL = urun.id + (RQ.length >= 2 ? "-" + RQ : "");
const q = new URLSearchParams(location.search);
let dil = q.get("dil") === "en" || (localStorage.getItem("eld3d:dil") === "en" && !q.get("dil")) ? "en" : "tr";
const masaQR = (q.get("masa") || "").replace(/\D/g, "").slice(0, 3);
const masaKod = (q.get("k") || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 16); // imzalı masa QR kodu (sunucu doğrular)
// çeşitli ürün (tantuni): ?c=<çeşit> ya da ilk çeşit; çeşit adı, taban fiyatı, katları ve sosları ürüne uygulanır
let cesit = urun.cesitler ? urun.cesitler.find((c) => c.id === q.get("c")) || urun.cesitler[0] : null;
function cesitUygula() { if (!cesit) return; urun.urun = cesit.urun; urun.taban = cesit.taban; urun.katlar = cesit.katlar.slice(); urun.soslar = cesit.soslar.slice(); urun.ekstralar = (cesit.ekstralar || []).slice(); urun.kap = cesit.kap; urun.kucuk = cesit.kucuk; }
cesitUygula();

const M = {
  tr: { ekstralar: "Eklenenler", ekstraAlt: "Ekstralar · basılı tut, ürüne sürükle", soslar: "Soslar", cikarilanlar: "Çıkarılanlar", cikAlt: "Bir katı basılı tutup buraya sürükle", bos: "Henüz bir şey çıkarmadın", icindekiler: "İçindekiler", alerjen: "Alerjenler", populer: "En çok tercih edilenler", ornek: "örnek", buHafta: "son 24 saat", toplam: "Toplam", siparis: "Siparişi tamamla", ipucu: "Basılı tut, sağa kaydır: çıkar · soldan sürükle: ekle · dokun: ayarla", ipucuMob: "Basılı tut, sağa kaydır: çıkar · dokun: ayarla", birak: "Bırak: çıkar", birakEkle: "Bırak: ekle", cikar: "Çıkar", geriAl: "Geri ekle", kaldir: "Kaldır", seviyeler: ["Yok", "Az", "Normal", "Bol", "Çok bol"], tukendi: "Tükendi", sifirla: "Baştan başla", masa: "Masa numarası", ad: "Ad soyad", not: "Not (isteğe bağlı)", notOrnek: "Örn. az pişmiş olsun", gonder: "Siparişi gönder", vazgec: "Vazgeç", ozet: "Sipariş özeti", taban: "Tarif", eklendi: "eklendi", cikarildi: "çıkarıldı", hata: "Lütfen masa numarası ve adınızı yazın.", durumBaslik: "Siparişin alındı", durumlar: { yeni: "Alındı", onay: "Onaylandı", hazirlaniyor: "Hazırlanıyor", hazir: "Hazır, geliyor", servis: "Afiyet olsun!", red: "Kasaya danışın" }, ekleK: "Ekle", cikarK: "Çıkar", ayarlaK: "Dokun: ayarla", birakK: "Bırak", r1: "Sağa kaydır", r2: "Soldan sürükle", r2Mob: "Aşağıdan + ile", anladim: "Anladım", siparisNo: "Sipariş no", yeniSiparis: "Yeni sipariş", puanBas: "Siparişini değerlendir", puanAlt: "Adın, yıldızın ve notun işletmeye iletilir.", isimYer: "Adın", googlePaylas: "Google Haritalar'da da paylaş", kopyalandi: "Yorumun kopyalandı. Açılan Google sayfasında yıldızı seç, yorum kutusuna yapıştır.", yorumYer: "İstersen birkaç kelime yaz (isteğe bağlı)", puanGonder: "Değerlendir", tesekkur: "Teşekkürler!", googleYaz: "Google'da da yorum yaz", googleYok: "Demo: işletmenin Google yorum bağlantısı burada açılır.", demo: "Konsept demo · EL Digital Design · örnek fiyatlar", masaKilit: "Masanın QR'ı", adet: "adet", ekle: "Ekle", seviyeYaz: "Miktar" },
  en: { ekstralar: "Add-ons", ekstraAlt: "Extras · press, hold and drag onto it", soslar: "Sauces", cikarilanlar: "Removed", cikAlt: "Press and hold a layer, drag it here", bos: "Nothing removed yet", icindekiler: "Ingredients", alerjen: "Allergens", populer: "Most popular", ornek: "sample", buHafta: "last 24 h", toplam: "Total", siparis: "Checkout", ipucu: "Hold & slide right to remove · drag from left to add · tap to adjust", ipucuMob: "Hold & slide right to remove · tap to adjust", birak: "Drop: remove", birakEkle: "Drop: add", cikar: "Remove", geriAl: "Add back", kaldir: "Remove", seviyeler: ["None", "Light", "Normal", "Extra", "Loads"], tukendi: "Sold out", sifirla: "Start over", masa: "Table number", ad: "Full name", not: "Note (optional)", notOrnek: "e.g. well done please", gonder: "Place order", vazgec: "Cancel", ozet: "Order summary", taban: "Recipe", eklendi: "added", cikarildi: "removed", hata: "Please enter your table number and name.", durumBaslik: "Order received", durumlar: { yeni: "Received", onay: "Confirmed", hazirlaniyor: "Preparing", hazir: "Ready, on its way", servis: "Enjoy!", red: "Please ask the counter" }, ekleK: "Add", cikarK: "Remove", ayarlaK: "Tap: adjust", birakK: "Drop", r1: "Slide right", r2: "Drag from the left", r2Mob: "Use + below", anladim: "Got it", siparisNo: "Order no", yeniSiparis: "New order", puanBas: "Rate your order", puanAlt: "Your name, stars and note go to the restaurant.", isimYer: "Your name", googlePaylas: "Also share it on Google Maps", kopyalandi: "Your review was copied. On the Google page, pick the stars and paste it in the review box.", yorumYer: "Add a few words if you like (optional)", puanGonder: "Send review", tesekkur: "Thank you!", googleYaz: "Also review us on Google", googleYok: "Demo: the restaurant's Google review link opens here.", demo: "Concept demo · EL Digital Design · sample prices", masaKilit: "Table QR", adet: "pcs", ekle: "Add", seviyeYaz: "Amount" },
};
const t = (k) => M[dil][k];
const A = (o) => (o ? o[dil] || o.tr : "");
// İngilizce demoda dolar: örnek fiyatlar TL'den yuvarlanarak çevrilir (8,99 $ gibi). Panel TL gösterir; sipariş kendi para birimini taşır.
const paraBirimi = () => (dil === "en" && !urun.sabitTL ? "USD" : "TRY"); // sabitTL: gerçek Türk restoranı, İngilizcede de TL
const para = (n, birim = paraBirimi()) => new Intl.NumberFormat(birim === "USD" ? "en-US" : "tr-TR", { style: "currency", currency: birim, minimumFractionDigits: 2 }).format(n);
const dolar = (tl) => (!tl ? 0 : tl < 32 ? 0.99 : Math.round((tl / 32) * 2) / 2 - 0.01);
const cevir = (tl) => (dil === "en" && !urun.sabitTL ? dolar(tl) : tl);

// ---- durum ----
let menu = { fiyat: {}, tukendi: [] }, sonMenu = "";
const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const kapVars = () => (cesit?.kap && urun.ekstralar.some((e) => e.id === "kap-" + cesit.kap) ? { ["kap-" + cesit.kap]: 1 } : {}); // kafe: çeşidin varsayılan kabı seçili başlar
const bas = () => ({ cikarilan: new Set(), eklenen: kapVars(), sos: Object.fromEntries(urun.soslar.map((s) => [s.id, s.seviye])), katSeviye: Object.fromEntries(urun.katlar.filter((k) => k.sosGibi).map((k) => [k.id, k.seviye || 2])) });
let D = bas();
const fiyatOf = (x) => (x.oran ? cevir(Math.round(tabanOf(cesit) * x.oran * 100) / 100) : cevir(menu.fiyat[x.id] ?? x.fiyat ?? 0)); // oran: çeşidin taban fiyatına göre (1,5 porsiyon)
const grupTemizle = (e) => { if (e?.grup) for (const o of urun.ekstralar) if (o.grup === e.grup && o.id !== e.id) D.eklenen[o.id] = 0; }; // aynı gruptan yalnız biri
const tabanOf = (c) => (c ? menu.fiyat["__taban:" + c.id] ?? c.taban : menu.fiyat.__taban ?? urun.taban);
const tabanFiyat = () => cevir(tabanOf(cesit));
const tukendi = (id) => menu.tukendi.includes(id);

let resimler = {}; // motor/resim/<urun>/liste.json: { id: oran }
// panelden gelen değişiklikler: ad, gizle, yönetici panelinden eklenen yeni malzemeler (fotoğrafı /api/resim)
const TEMEL = { ekstralar: urun.ekstralar.slice(), soslar: urun.soslar.slice(), katlar: urun.katlar.slice() };
const yeniBul = (id) => (menu.yeni || []).find((x) => x.id === id);
const resimOf = (id) => { const y = yeniBul(id.startsWith("p-") ? id.slice(2) : id); if (y) return yeniResimUrl(ISL, y); return resimler[id] ? new URL(`./resim/${urun.id}/${id}.webp`, import.meta.url).href : null; };
function menuUygula() {
  const gizli = new Set(menu.gizli || []), adli = (x) => (menu.ad?.[x.id]?.tr ? { ...x, ad: menu.ad[x.id] } : x);
  const yeni = (menu.yeni || []).map((x) => ({ id: x.id, ad: x.ad, fiyat: x.fiyat, en: x.en || 1, sira: x.sira, alerjen: [], sekil: { tip: "peynir", renk: "#c9802f" }, yeni: true }));
  urun.ekstralar = [...TEMEL.ekstralar, ...yeni].filter((x) => !gizli.has(x.id)).map(adli);
  urun.soslar = TEMEL.soslar.filter((x) => x.seviye > 0 || !gizli.has(x.id)).map(adli); // tarifteki sos gizlenmez
  urun.katlar = TEMEL.katlar.map(adli);
  for (const x of menu.yeni || []) resimler[x.id] = x.oran || 0.4;
}
function menuAl(m) { menu = { fiyat: {}, tukendi: [], ...m }; if (!menu.ekUrun && urun.ekUrun) menu.ekUrun = urun.ekUrun; menuUygula(); }
function yiginListesi() {
  const l = [];
  for (const k of urun.katlar) if (!D.cikarilan.has(k.id)) l.push({ anahtar: "k:" + k.id, tur: "kat", veri: k, sira: k.sira, sekil: k.sekil, seviye: D.katSeviye[k.id] ?? 2, imza: k.id + ":" + (D.katSeviye[k.id] ?? ""), resim: resimOf(k.resim || k.id), resimId: k.resim || k.id, olcek: k.olcek, katKalinlik: k.katKalinlik });
  for (const e of urun.ekstralar) for (let i = 0; i < (D.eklenen[e.id] || 0); i++) l.push({ anahtar: `e:${e.id}:${i}`, tur: "ekstra", veri: e, sira: e.sira + i * 0.1, sekil: e.sekil, seviye: 2, imza: e.id, resim: resimOf(e.resim || e.id), resimId: e.resim || e.id, olcek: e.olcek, katKalinlik: e.katKalinlik });
  for (const s of urun.soslar) { const sv = D.sos[s.id] || 0; if (sv > 0) l.push({ anahtar: "s:" + s.id, tur: "sos", veri: s, sira: s.sira, sekil: { tip: "sos", renk: s.renk, r: urun.sosR || 0.98 }, seviye: sv, imza: s.id + ":" + sv, resim: resimOf(s.id), resimId: s.id, olcek: s.olcek, katKalinlik: s.katKalinlik ?? 0.62 }); }
  return l.sort((a, b) => a.sira - b.sira);
}
let ekSec = {}; // ek ürün adetleri (içecek, yan ürün…)
const ekListe = () => (menu.ekUrun || []).filter((x) => !(menu.tukendi || []).includes(x.id) && !(menu.gizli || []).includes(x.id));
const ekFiyat = (x) => cevir(+x.fiyat || 0);
function toplam() {
  let x = tabanFiyat();
  for (const e of ekListe()) x += (ekSec[e.id] || 0) * ekFiyat(e);
  for (const e of urun.ekstralar) x += (D.eklenen[e.id] || 0) * fiyatOf(e);
  for (const s of urun.soslar) if ((D.sos[s.id] || 0) > 0 && s.seviye === 0) x += fiyatOf(s);
  return x;
}

const mobilMi = () => matchMedia("(max-width: 860px)").matches;
const ipucuMetni = () => `<span class="ip-k">← ${t("ekleK")}</span><span class="ip-k cik">${t("cikarK")} →</span><span class="ip-k">● ${t("ayarlaK")}</span>`;
// ---- iskelet ----
document.documentElement.style.setProperty("--z1", urun.tema.zemin1); document.documentElement.style.setProperty("--z2", urun.tema.zemin2);
document.documentElement.style.setProperty("--v1", urun.tema.vurgu); document.documentElement.style.setProperty("--v2", urun.tema.vurgu2);
if (urun.tema.acik) document.documentElement.classList.add("tema-acik"); // açık renk tema (kafe)
kok.innerHTML = `
<header class="ust"><div class="marka">${urun.logo ? `<img class="marka-logo" src="${new URL("../" + urun.logo, import.meta.url).href}" alt="${urun.marka}">` : `<b>${urun.marka}</b>`}<span id="urunAd"></span></div>
 <div class="ust-sag"><button class="dil" id="dil" aria-label="Dil / Language"></button></div></header>
${cesit ? '<nav class="cesitler" id="cesitler" aria-label="Çeşit"></nav>' : ""}
<div class="populer" id="populer"></div>
<main class="izgara">
 <aside class="panel sol" id="sol"><div class="sekmeler" role="tablist"><button role="tab" data-s="ekstra" aria-selected="true"></button><button role="tab" data-s="sos" aria-selected="false"></button></div>
  <div class="sekme-ic" id="solIc"></div></aside>
 <section class="sahne" id="sahne" aria-label="3D">
  <div class="ipucu" id="ipucu"></div>${urun.gorunum === "kupa3d" ? '<div class="kap-sec" id="kapSec" role="radiogroup"></div>' : ""}${urun.kartFoto ? '<img class="sahne-foto" id="sahneFoto" alt="" hidden><span class="foto-ipucu" id="fotoIpucu" hidden></span>' : ""}
  <div class="birak sag-birak" id="birakCik"></div><div class="birak orta-birak" id="birakEkle"></div>
 </section>
 <div class="mob-sekmeler" id="mobSek"><button data-m="sol"></button><button data-m="sos"></button><button data-m="sag"></button></div>
 <aside class="panel sag" id="sag"><h3 id="cikBas"></h3><p class="alt" id="cikAlt"></p><div class="cik-liste" id="cikListe"></div>
  <h3 id="icBas" class="ic-bas"></h3><div id="icListe" class="ic-liste"></div></aside>
</main>
<footer class="alt-cubuk"><div><small id="topBas"></small><b id="toplam"></b></div><button class="sifirla" id="sifirla"></button><button class="ana-btn" id="siparisBtn"></button></footer>
<p class="demo-not" id="demoNot"></p>
<div class="balon" id="balon" hidden></div>
<div class="hayalet" id="hayalet" hidden></div>
<div class="perde" id="perde" hidden><div class="kart" role="dialog" aria-modal="true" id="kart"></div></div>`;

const $ = (s) => kok.querySelector(s);
const sahneEl = $("#sahne");
// görünüm, görsel listesi gelince seçilir (fotoğraf katmanı / pizza dilimi / yedek 3D); o zamana kadar boş sahne
const bosSahne = { kur() {}, vur() { return null; }, ekranKonumu() { return null; }, hover() {}, tutBasla() {}, tutTasi() {}, tutBitir() {}, donmeBasla() {}, donmeSur() {}, donmeBitir() {}, tuval: document.createElement("div") };
let S = bosSahne;
let solSekme = "ekstra";

function yazilar() {
  document.documentElement.lang = dil;
  $("#urunAd").textContent = A(urun.urun); $("#dil").textContent = dil === "tr" ? "EN" : "TR";
  const [b1, b2] = kok.querySelectorAll(".sekmeler button"); b1.textContent = t("ekstralar"); b2.textContent = t("soslar");
  $("#ipucu").innerHTML = ipucuMetni(); $("#birakCik").textContent = t("cikarK") + " →"; $("#birakEkle").dataset.et = t("birakEkle");
  $("#cikBas").textContent = t("cikarilanlar"); $("#cikAlt").textContent = t("cikAlt"); $("#icBas").textContent = t("icindekiler");
  $("#topBas").textContent = t("toplam"); $("#siparisBtn").textContent = t("siparis"); $("#sifirla").textContent = t("sifirla"); $("#demoNot").textContent = RQ.length >= 2 ? (dil === "tr" ? "3D sipariş · EL Digital Design" : "3D ordering · EL Digital Design") : t("demo"); // gerçek restoranda yalnız küçük imza
  const mb = $("#mobSek").querySelectorAll("button"); mb[0].textContent = t("ekstralar"); mb[1].textContent = t("soslar"); mb[2].textContent = t("cikarilanlar");
  document.title = `${A(urun.urun)} · ${urun.marka}`;
}

function cizSol() {
  const ic = $("#solIc");
  if (solSekme === "ekstra") {
    ic.innerHTML = `<p class="alt">${t("ekstraAlt")}</p>` + urun.ekstralar.filter((e) => e.grup !== "kap").map((e) => {
      const n = D.eklenen[e.id] || 0, yok = tukendi(e.id);
      return `<div class="malz${yok ? " yok" : ""}${n ? " secili" : ""}" data-ekstra="${e.id}" ${yok ? 'aria-disabled="true"' : ""}><span class="renk" style="--r:${renkOf(e)}"></span><span class="m-ad">${A(e.ad)}<small class="m-fiyat">${yok ? t("tukendi") : "+" + para(fiyatOf(e))}</small></span><span class="m-adet">${n ? `<button class="azalt" data-azalt="${e.id}" aria-label="− ${A(e.ad)}">−</button><b>${n}</b>` : ""}<button class="artir" data-artir="${e.id}" aria-label="${t("ekle")} ${A(e.ad)}" ${yok || n >= e.en ? "disabled" : ""}>+</button></span></div>`;
    }).join("");
  } else {
    ic.innerHTML = urun.soslar.map((s) => {
      const sv = D.sos[s.id] || 0, yok = tukendi(s.id);
      return `<div class="sos-satir${yok ? " yok" : ""}"><div class="sos-ust"><span class="renk" style="--r:${s.renk}"></span><b>${A(s.ad)}</b><span class="m-fiyat">${s.seviye === 0 && fiyatOf(s) ? "+" + para(fiyatOf(s)) : ""}${yok ? t("tukendi") : ""}</span></div>
      <div class="seviye" role="radiogroup" aria-label="${A(s.ad)} ${t("seviyeYaz")}">${[0, 1, 2, 3, 4].map((n) => `<button role="radio" aria-checked="${sv === n}" data-sos="${s.id}" data-sv="${n}" ${yok && n ? "disabled" : ""} title="${t("seviyeler")[n]}">${n === 0 ? "✕" : n}</button>`).join("")}</div><small class="sv-ad">${t("seviyeler")[sv]}</small></div>`;
    }).join("");
  }
  kok.querySelectorAll(".sekmeler button").forEach((b) => b.setAttribute("aria-selected", b.dataset.s === solSekme));
}
function renkOf(x) { const s = x.sekil; return s.renk || (s.renkler && s.renkler[0]) || "#c9802f"; }

function cizSag() {
  const cik = [...D.cikarilan].map((id) => urun.katlar.find((k) => k.id === id));
  const cikSos = Object.keys(D.sosCikan || {}).filter((id) => !(D.sos[id] > 0)).map((id) => urun.soslar.find((x) => x.id === id));
  $("#cikListe").innerHTML = cik.length || cikSos.length ? cik.map((k) => `<div class="cik" data-geri="${k.id}"><span class="renk" style="--r:${renkOf(k)}"></span>${A(k.ad)}<button data-geri="${k.id}">${t("geriAl")}</button></div>`).join("") + cikSos.map((x) => `<div class="cik"><span class="renk" style="--r:${x.renk}"></span>${A(x.ad)}<button data-geri-sos="${x.id}">${t("geriAl")}</button></div>`).join("") : `<p class="bos">${t("bos")}</p>`;
  const l = yiginListesi(); const alj = new Set();
  const satir = l.slice().reverse().map((x) => { (x.veri.alerjen || []).forEach((a) => alj.add(a)); const sv = x.tur === "sos" ? ` · ${t("seviyeler")[x.seviye]}` : ""; return `<li><span class="renk" style="--r:${x.tur === "sos" ? x.veri.renk : renkOf(x.veri)}"></span>${A(x.veri.ad)}${sv}${(x.veri.alerjen || []).map((a) => `<i class="alj">${A(ALERJEN[a])}</i>`).join("")}</li>`; }).join("");
  $("#icListe").innerHTML = `<ul>${satir}</ul>${alj.size ? `<p class="alj-bas">${t("alerjen")}: <b>${[...alj].map((a) => A(ALERJEN[a])).join(", ")}</b></p>` : ""}`;
}

let oneriler = urun.oneriler || [];
function cizPopuler() {
  const gercek = Array.isArray(menu.populer) && menu.populer.length;
  oneriler = gercek ? menu.populer : urun.oneriler || [];
  if (!oneriler.length) { $("#populer").hidden = true; return; }
  $("#populer").hidden = false;
  $("#populer").innerHTML = `<span class="pop-bas">★ ${t("populer")} <i>${gercek ? t("buHafta") : t("ornek")}</i></span>` + oneriler.map((o, i) => `<button data-oneri="${i}">${A(o.ad)}</button>`).join("");
}

// kafe (kupa3d): üstte Sıcak / Soğuk / Kahvehane sekmeleri, altında 3D küçük resimli içecek kartları
const KATAD = { sicak: ["Sıcak", "Hot"], soguk: ["Soğuk", "Iced"], kahvehane: ["Kahvehane", "Turkish"] };
let menuKat = cesit?.kat || "sicak", kartImza = ""; const kartResim = {};
function cizKartlar(el, gizli) {
  const list = urun.cesitler.filter((c) => !gizli.has("cesit:" + c.id));
  const katlar = Object.keys(KATAD).filter((k) => list.some((c) => c.kat === k));
  const imza = [dil, menuKat, cesit?.id, Object.keys(kartResim).length, list.map((c) => c.id + tabanOf(c)).join()].join("|");
  if (imza === kartImza) return; kartImza = imza;
  const sol = el.querySelector(".kartlar")?.scrollLeft || 0;
  el.innerHTML = `<div class="kat-sekme" role="tablist">${katlar.map((k) => `<button type="button" role="tab" data-mkat="${k}" aria-selected="${k === menuKat}">${KATAD[k][dil === "en" ? 1 : 0]}</button>`).join("")}</div>
   <div class="kartlar">${list.filter((c) => c.kat === menuKat).map((c) => `<button type="button" class="ic-kart" data-cesit="${c.id}" aria-pressed="${c === cesit}">${kartResim[c.id] ? `<img src="${kartResim[c.id]}" alt="" width="110" height="130" loading="lazy" decoding="async">` : '<span class="kart-bos"></span>'}<b>${esc(A(c.urun))}</b><small>${para(cevir(tabanOf(c)))}</small></button>`).join("")}</div>`;
  el.querySelector(".kartlar").scrollLeft = sol;
}
// kart resimleri hazır dosyadır: motor/resim/<ürün>/kart/<çeşit>.webp (_test/kart-resim-uret.mjs üretir; telefonda çizilmez)
const kartListe = (c) => { const l = c.katlar.map((k) => ({ anahtar: "k:" + k.id, tur: "kat", veri: k, sira: k.sira, seviye: 2, resimId: k.resim || k.id }));
  for (const x of c.soslar || []) if (x.seviye > 0) l.push({ anahtar: "s:" + x.id, tur: "sos", veri: x, sira: x.sira, seviye: x.seviye, resimId: x.id });
  if (c.kap) l.push({ anahtar: "e:kap", tur: "ekstra", veri: { id: "kap-" + c.kap, grup: "kap", kap: c.kap }, sira: 0, resimId: "kap" });
  return l.sort((a, b) => a.sira - b.sira); };
function kartResimleri() { const k = urun.kartFoto ? "foto-kart" : "kart"; for (const c of urun.cesitler || []) kartResim[c.id] = new URL(`./resim/${urun.id}/${k}/${c.id}.webp`, import.meta.url).href; kartImza = ""; cizCesitler(); }
// kafe (kartFoto): sahnenin ilk görüntüsü içeceğin fotoğrafı; müşteri bir şeyi değiştirince ya da sahneye dokununca 3D bardağa geçer
const durumImza = () => JSON.stringify([[...D.cikarilan], D.eklenen, D.sos, D.katSeviye]);
let fotoImza = null;
function fotoGoster() { const f = $("#sahneFoto"); if (!f || !cesit) return; f.src = new URL(`./resim/${urun.id}/foto/${cesit.id}.webp`, import.meta.url).href; f.hidden = false; const ip = $("#fotoIpucu"); ip.textContent = dil === "en" ? "Tap to build your own" : "Dokun, kendin hazırla"; ip.hidden = false; sahneEl.classList.add("foto-acik"); fotoImza = durumImza(); }
function fotoGizle() { const f = $("#sahneFoto"); if (!f || f.hidden) return; f.hidden = true; $("#fotoIpucu").hidden = true; sahneEl.classList.remove("foto-acik"); fotoImza = null; }
// yalnız üretim betiği kullanır: bir çeşidin 3D küçük resmini döndürür
function kartResimUret(id, w = 220, h = 260, kap = null) { const c = urun.cesitler.find((x) => x.id === id); const eski = { kap: urun.kap, kucuk: urun.kucuk }; urun.kap = kap || c.kap; urun.kucuk = c.kucuk; try { return S.resim(kartListe(c), w, h); } finally { Object.assign(urun, eski); } }
const KAPAD = { cam: ["Cam", "Glass"], karton: ["Karton", "Paper"], fincan: ["Fincan", "Cup"], kupa: ["Kupa", "Mug"] };
function cizKap() {
  const el = $("#kapSec"); if (!el) return;
  const kaplar = urun.ekstralar.filter((e) => e.grup === "kap"); el.hidden = !kaplar.length;
  el.innerHTML = kaplar.map((e) => `<button type="button" role="radio" data-kap="${e.id}" aria-checked="${(D.eklenen[e.id] || 0) > 0}" aria-label="${esc(A(e.ad))}"><span class="kap-ikon k-${e.kap}"></span>${KAPAD[e.kap]?.[dil === "en" ? 1 : 0] || esc(A(e.ad))}</button>`).join("");
}
function cizCesitler() {
  const el = $("#cesitler"); if (!el) return;
  const gizli = new Set(menu.gizli || []);
  if (urun.gorunum === "kupa3d") return cizKartlar(el, gizli);
  el.innerHTML = urun.cesitler.filter((c) => !gizli.has("cesit:" + c.id)).map((c) => `<button type="button" data-cesit="${c.id}" aria-pressed="${c === cesit}">${esc(A(c.urun))}<small>${para(cevir(tabanOf(c)))}</small></button>`).join("");
}
function cesitSec(id) {
  const c = urun.cesitler.find((x) => x.id === id); if (!c || c === cesit) return;
  cesit = c; cesitUygula(); TEMEL.katlar = urun.katlar.slice(); TEMEL.soslar = urun.soslar.slice(); TEMEL.ekstralar = urun.ekstralar.slice();
  D = bas(); menuUygula(); yazilar(); cizCesitler(); guncelle(); fotoGoster(); duyuru(A(c.urun));
}
function hafifGuncelle() { S.kur(yiginListesi()); $("#toplam").textContent = para(toplam()); } // sürükleme sırasında: yalnız ürün ve fiyat
function guncelle() {
  S.kur(yiginListesi());
  cizSol(); cizSag(); cizCesitler(); cizKap();
  if (fotoImza !== null && durumImza() !== fotoImza) fotoGizle();
  const x = toplam(); const el = $("#toplam"); if (el.textContent && el.textContent !== para(x)) { el.classList.remove("zipla"); void el.offsetWidth; el.classList.add("zipla"); }
  el.textContent = para(x);
}

// ---- işlemler ----
const sabitMi = (anahtar) => { const [tur, id] = anahtar.split(":"); return tur === "k" && !!urun.katlar.find((k) => k.id === id)?.sabit; };
function katCikar(anahtar) {
  if (sabitMi(anahtar)) return;
  const [tur, id, i] = anahtar.split(":");
  if (tur === "k") D.cikarilan.add(id);
  else if (tur === "e") D.eklenen[id] = Math.max(0, (D.eklenen[id] || 0) - 1);
  else if (tur === "s") { D.sosCikan = D.sosCikan || {}; if (!D.sosCikan[id]) D.sosCikan[id] = D.sos[id] || 2; D.sos[id] = 0; }
  guncelle(); duyuru(`${adOf(anahtar)} ${t("cikarildi")}`);
}
function ekstraEkle(id) {
  const e = urun.ekstralar.find((x) => x.id === id); if (!e || tukendi(id)) return;
  grupTemizle(e); D.eklenen[id] = Math.min(e.en, (D.eklenen[id] || 0) + 1); guncelle(); duyuru(`${A(e.ad)} ${t("eklendi")}`);
}
function adOf(anahtar) { const [tur, id] = anahtar.split(":"); const l = tur === "k" ? urun.katlar : tur === "e" ? urun.ekstralar : urun.soslar; return A(l.find((x) => x.id === id)?.ad); }
let duyZ; function duyuru(m) { const b = $("#ipucu"); b.textContent = m; b.classList.add("aktif"); clearTimeout(duyZ); duyZ = setTimeout(() => { b.classList.remove("aktif"); b.innerHTML = ipucuMetni(); }, 1800); }

// ---- sürükleme (fare + dokunma) ----
const hayalet = $("#hayalet"); let sur = null;
function hayaletGoster(metin, renk, x, y) { hayalet.hidden = false; hayalet.innerHTML = `<span class="renk" style="--r:${renk}"></span>${metin}`; hayaletTasi(x, y); }
function hayaletTasi(x, y) { hayalet.style.transform = `translate(${x + 14}px, ${y + 14}px)`; }
const icinde = (el, x, y) => { const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
const cikHedefi = (x, y) => icinde($("#sag"), x, y) || icinde($("#birakCik"), x, y) || icinde(kok.querySelector('.mob-sekmeler [data-m="sag"]'), x, y);

function tuvalOlaylari() {
S.tuval.addEventListener("pointerdown", (e) => {
  if (e.button > 0) return;
  const a = S.vur(e.clientX, e.clientY);
  sur = { tur: a ? "kat" : "don", anahtar: a, x0: e.clientX, y0: e.clientY, basladi: false, zaman: performance.now() };
  S.tuval.setPointerCapture(e.pointerId);
  if (!a) S.donmeBasla();
});
let hoverBekle = false;
S.tuval.addEventListener("pointermove", (e) => {
  if (!sur) { if (!hoverBekle) { hoverBekle = true; const x = e.clientX, y = e.clientY; requestAnimationFrame(() => { hoverBekle = false; S.hover(S.vur(x, y)); }); } return; }
  if (sur.tur === "don") { S.donmeSur(e.clientX - sur.x0); return; }
  const d = Math.hypot(e.clientX - sur.x0, e.clientY - sur.y0);
  if (!sur.basladi && !sabitMi(sur.anahtar) && (d > 5 || performance.now() - sur.zaman > 220)) {
    sur.basladi = true; balonKapat();
    S.tutBasla(sur.anahtar, e.clientX, e.clientY); kok.classList.add("cikariyor"); duyuru(adOf(sur.anahtar) + " · " + t("birak"));
  }
  if (sur.basladi) { S.tutTasi(e.clientX, e.clientY); const ust = cikHedefi(e.clientX, e.clientY) || (S.tutMesafe?.() || 0) > Math.min(130, sahneEl.clientWidth * 0.22); kok.classList.toggle("cik-ustunde", ust); $("#birakCik").textContent = ust ? "✓ " + t("birakK") : t("cikarK") + " →"; }
});
function katBirak(e) {
  if (!sur) return;
  if (sur.tur === "don") S.donmeBitir();
  else if (sur.basladi) { const kaydir = (S.tutMesafe?.() || 0) > Math.min(130, sahneEl.clientWidth * 0.22); const cik = cikHedefi(e.clientX, e.clientY) || kaydir; S.tutBitir(); if (cik) katCikar(sur.anahtar); }
  else if (sur.anahtar) balonAc(sur.anahtar, e.clientX, e.clientY);
  hayalet.hidden = true; kok.classList.remove("cikariyor", "cik-ustunde"); sur = null;
}
S.tuval.addEventListener("pointerup", katBirak);
S.tuval.addEventListener("pointercancel", (e) => { if (sur?.tur === "don") S.donmeBitir(); S.tutBitir(); hayalet.hidden = true; kok.classList.remove("cikariyor", "cik-ustunde"); sur = null; });
S.tuval.addEventListener("pointerleave", () => { if (!sur) S.hover(null); });
}

// soldan ekstra sürükle / sağdan geri sürükle
kok.addEventListener("pointerdown", (e) => {
  const m = e.target.closest("[data-ekstra],.cik[data-geri]"); if (!m || e.target.closest("button")) return;
  if (m.getAttribute("aria-disabled") === "true") return;
  const id = m.dataset.ekstra || m.dataset.geri, tur = m.dataset.ekstra ? "ekstra" : "geri";
  const v = (tur === "ekstra" ? urun.ekstralar : urun.katlar).find((x) => x.id === id);
  const d = { tur, id, x0: e.clientX, y0: e.clientY, basladi: false };
  m.setPointerCapture(e.pointerId);
  const hareket = (ev) => {
    if (!d.basladi && Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) > 8) { d.basladi = true; hayaletGoster(A(v.ad), renkOf(v), ev.clientX, ev.clientY); kok.classList.add("ekliyor"); }
    if (d.basladi) {
      hayaletTasi(ev.clientX, ev.clientY); const ust = icinde(sahneEl, ev.clientX, ev.clientY); kok.classList.toggle("ekle-ustunde", ust);
      // sahnenin üstüne gelince malzeme doğal yerinde önizlenir, çıkınca geri alınır
      if (tur === "ekstra" && ust !== !!d.onizleme) { const e2 = urun.ekstralar.find((x) => x.id === id); if (ust && (D.eklenen[id] || 0) < e2.en) { grupTemizle(e2); D.eklenen[id] = (D.eklenen[id] || 0) + 1; d.onizleme = true; hafifGuncelle(); } else if (!ust && d.onizleme) { D.eklenen[id] -= 1; d.onizleme = false; hafifGuncelle(); } }
    }
  };
  const bit = (ev) => {
    m.removeEventListener("pointermove", hareket); m.removeEventListener("pointerup", bit); m.removeEventListener("pointercancel", bit);
    const birakti = d.basladi && ev.type === "pointerup" && icinde(sahneEl, ev.clientX, ev.clientY);
    if (tur === "ekstra") { if (d.onizleme && !birakti) { D.eklenen[id] -= 1; guncelle(); } else if (birakti && d.onizleme) { guncelle(); duyuru(`${A(v.ad)} ${t("eklendi")}`); } else if (birakti) ekstraEkle(id); }
    else if (birakti) { D.cikarilan.delete(id); guncelle(); }
    hayalet.hidden = true; kok.classList.remove("ekliyor", "ekle-ustunde");
  };
  m.addEventListener("pointermove", hareket); m.addEventListener("pointerup", bit); m.addEventListener("pointercancel", bit);
});

// ---- dokun: balon (çıkar / sos seviyesi) ----
const balon = $("#balon");
function balonAc(anahtar, x, y) {
  const [tur, id] = anahtar.split(":");
  const l = tur === "k" ? urun.katlar : tur === "e" ? urun.ekstralar : urun.soslar; const v = l.find((z) => z.id === id);
  const seviyeli = tur === "s" || (tur === "k" && v.sosGibi);
  const sv = tur === "s" ? D.sos[id] : D.katSeviye[id];
  balon.innerHTML = `<b>${A(v.ad)}</b>${(v.alerjen || []).length ? `<small>${t("alerjen")}: ${v.alerjen.map((a) => A(ALERJEN[a])).join(", ")}</small>` : ""}
   ${seviyeli ? `<div class="seviye">${[1, 2, 3, 4].map((n) => `<button data-bsv="${n}" aria-checked="${sv === n}" role="radio">${n}</button>`).join("")}</div><small>${t("seviyeler")[sv] || ""}</small>` : ""}
   ${sabitMi(anahtar) ? "" : `<button class="b-cik">${tur === "s" ? t("kaldir") : t("cikar")}</button>`}`;
  balon.hidden = false;
  const r = kok.getBoundingClientRect(); const bw = 220;
  balon.style.left = Math.max(8, Math.min(innerWidth - bw - 8, x - bw / 2)) + "px"; balon.style.top = Math.max(8, y - 150) + "px";
  balon.onclick = (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    if (b.classList.contains("b-cik")) { katCikar(anahtar); balonKapat(); return; }
    const n = +b.dataset.bsv; if (tur === "s") D.sos[id] = n; else D.katSeviye[id] = n; guncelle(); balonAc(tur === "s" ? anahtar : anahtar, x, y);
  };
}
function balonKapat() { balon.hidden = true; }
document.addEventListener("pointerdown", (e) => { if (!balon.hidden && !balon.contains(e.target) && e.target !== S.tuval) balonKapat(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { balonKapat(); perdeKapat(); } });

// ---- tıklamalar ----
kok.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.cesit) cesitSec(b.dataset.cesit);
  else if (b.dataset.mkat) { menuKat = b.dataset.mkat; cizCesitler(); }
  else if (b.dataset.kap) { if (!(D.eklenen[b.dataset.kap] > 0)) ekstraEkle(b.dataset.kap); }
  else if (b.dataset.s) { solSekme = b.dataset.s; cizSol(); }
  else if (b.dataset.artir) ekstraEkle(b.dataset.artir);
  else if (b.dataset.azalt) { D.eklenen[b.dataset.azalt] = Math.max(0, (D.eklenen[b.dataset.azalt] || 0) - 1); guncelle(); }
  else if (b.dataset.sos) { D.sos[b.dataset.sos] = +b.dataset.sv; guncelle(); }
  else if (b.dataset.geri) { D.cikarilan.delete(b.dataset.geri); guncelle(); }
  else if (b.dataset.geriSos) { const id = b.dataset.geriSos; D.sos[id] = D.sosCikan[id] || 2; delete D.sosCikan[id]; guncelle(); }
  else if (b.dataset.oneri) { const o = oneriler[+b.dataset.oneri]; D = bas(); (o.ekle || []).forEach((id) => { if (!tukendi(id)) D.eklenen[id] = (D.eklenen[id] || 0) + 1; }); Object.assign(D.sos, o.soslar || {}); guncelle(); duyuru(A(o.ad)); }
  else if (b.id === "sifirla") { D = bas(); guncelle(); }
  else if (b.id === "dil") { dil = dil === "tr" ? "en" : "tr"; try { localStorage.setItem("eld3d:dil", dil); } catch {} yazilar(); cizPopuler(); guncelle(); }
  else if (b.id === "siparisBtn") formAc();
  else if (b.dataset.m) { kok.dataset.mob = b.dataset.m === "sos" ? "sol" : b.dataset.m; if (b.dataset.m === "sos") solSekme = "sos"; else if (b.dataset.m === "sol") solSekme = "ekstra"; cizSol(); kok.querySelector(b.dataset.m === "sag" ? "#sag" : "#sol").scrollIntoView({ behavior: "smooth", block: "start" }); }
});

// ---- sipariş formu ----
function ozetSatirlari() {
  const s = [];
  for (const id of D.cikarilan) s.push({ tip: "cik", ad: A(urun.katlar.find((k) => k.id === id).ad) });
  for (const e of urun.ekstralar) if (D.eklenen[e.id]) s.push({ tip: "ekle", ad: A(e.ad), adet: D.eklenen[e.id], fiyat: Math.round(fiyatOf(e) * D.eklenen[e.id] * 100) / 100 });
  for (const so of urun.soslar) { const sv = D.sos[so.id] || 0; if (sv !== so.seviye) s.push({ tip: "sos", ad: A(so.ad), seviye: sv, fiyat: so.seviye === 0 && sv > 0 ? fiyatOf(so) : 0 }); }
  for (const k of urun.katlar.filter((k) => k.sosGibi)) if ((D.katSeviye[k.id] ?? 2) !== (k.seviye || 2)) s.push({ tip: "sos", ad: A(k.ad), seviye: D.katSeviye[k.id] });
  for (const e of ekListe()) if (ekSec[e.id]) s.push({ tip: "urun", ad: A(e.ad), adet: ekSec[e.id], fiyat: Math.round(ekFiyat(e) * ekSec[e.id] * 100) / 100 });
  return s;
}
function satirHTML(s, birim) {
  if (typeof birim !== "string") birim = paraBirimi(); // map() sıra numarası geçirirse
  if (s.tip === "cik") return `<li class="o-cik">− ${s.ad}</li>`;
  if (s.tip === "urun") return `<li class="o-urun">🥤 ${s.ad}${s.adet > 1 ? " ×" + s.adet : ""}<span>${para(s.fiyat, birim)}</span></li>`;
  if (s.tip === "ekle") return `<li class="o-ekle">+ ${s.ad}${s.adet > 1 ? " ×" + s.adet : ""}<span>${para(s.fiyat, birim)}</span></li>`;
  return `<li class="o-sos">◐ ${s.ad}: ${t("seviyeler")[s.seviye]}${s.fiyat ? `<span>${para(s.fiyat, birim)}</span>` : ""}</li>`;
}
const perde = $("#perde"), kart = $("#kart");
function formAc() {
  const s = ozetSatirlari();
  kart.innerHTML = `<h2>${t("ozet")}</h2><p class="o-urun">${A(urun.urun)} <span>${para(tabanFiyat())}</span></p><ul class="ozet">${s.map(satirHTML).join("")}</ul>
  <p class="o-top">${t("toplam")} <b>${para(toplam())}</b></p>
  ${ekListe().length ? `<div class="ek-urun"><h3>${dil === "en" ? "Anything on the side?" : "Yanına ne alalım?"}</h3>${ekListe().map((e) => `<div class="ek-satir" data-ek="${e.id}">${e.foto || e.gorsel ? `<img src="${yeniResimUrl(ISL, e)}" alt="">` : '<span class="ek-ikon">' + ({ icecek: "🥤", yan: "🍟", tatli: "🍰" }[e.kat] || "➕") + "</span>"}<span class="ek-ad">${A(e.ad)}<small>${para(ekFiyat(e))}</small></span><button type="button" data-ekaz="${e.id}" aria-label="−">−</button><b>${ekSec[e.id] || 0}</b><button type="button" data-ekart="${e.id}" aria-label="+">+</button></div>`).join("")}</div>` : ""}
  <form id="form" novalidate>
   <label>${t("masa")}${masaQR ? ` <i class="kilit">${t("masaKilit")}</i>` : ""}<input id="fMasa" inputmode="numeric" maxlength="3" value="${masaQR}" ${masaQR ? "readonly" : ""} required></label>
   <label>${t("ad")}<input id="fAd" autocomplete="name" maxlength="40" required></label>
   <label>${t("not")}<textarea id="fNot" rows="2" maxlength="140" placeholder="${t("notOrnek")}"></textarea></label>
   <p class="hata" id="fHata" role="alert"></p>
   <div class="f-btn"><button type="button" class="ikincil" id="fVaz">${t("vazgec")}</button><button type="submit" class="ana-btn">${t("gonder")}</button></div>
  </form>`;
  perde.hidden = false; setTimeout(() => (masaQR ? kart.querySelector("#fAd") : kart.querySelector("#fMasa"))?.focus(), 50);
  kart.querySelector("#fVaz").onclick = perdeKapat;
  kart.querySelectorAll("[data-ekart],[data-ekaz]").forEach((b) => (b.onclick = () => { const id = b.dataset.ekart || b.dataset.ekaz; ekSec[id] = Math.max(0, Math.min(9, (ekSec[id] || 0) + (b.dataset.ekart ? 1 : -1))); const m = kart.querySelector("#fMasa").value, a0 = kart.querySelector("#fAd").value, n0 = kart.querySelector("#fNot").value; formAc(); kart.querySelector("#fMasa").value = m; kart.querySelector("#fAd").value = a0; kart.querySelector("#fNot").value = n0; $("#toplam").textContent = para(toplam()); }));
  kart.querySelector("#form").onsubmit = async (e) => {
    e.preventDefault();
    const masa = kart.querySelector("#fMasa").value.replace(/\D/g, ""), ad = kart.querySelector("#fAd").value.trim();
    if (!masa || ad.length < 2) { kart.querySelector("#fHata").textContent = t("hata"); return; }
    if (menu.kapali) { kart.querySelector("#fHata").textContent = dil === "tr" ? "İşletme şu an sipariş almıyor. Lütfen garsona sorun." : "The restaurant isn't taking orders right now. Please ask the staff."; return; }
    // restoran konumu kayıtlıysa konum izni istenir (yalnız siparişin restorandan geldiğini anlamak için; saklanmaz)
    let konum = null;
    if (menu.konum && navigator.geolocation) {
      kart.querySelector("#fHata").textContent = dil === "tr" ? "Konum doğrulanıyor…" : "Checking location…";
      konum = await new Promise((ok) => navigator.geolocation.getCurrentPosition((p) => ok({ lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy) }), () => ok(null), { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }));
      kart.querySelector("#fHata").textContent = "";
    }
    const sip = { urun: A(urun.urun), urunId: urun.id, masa, ad, not: kart.querySelector("#fNot").value.trim(), dil, satirlar: ozetSatirlari(), toplam: Math.round(toplam() * 100) / 100, para: paraBirimi(), k: masa === masaQR ? masaKod : "", konum,
      secim: { ...(cesit ? { cesit: cesit.id } : {}), urunler: { ...ekSec }, ekle: Object.entries(D.eklenen).filter(([, n]) => n).flatMap(([id, n]) => Array(n).fill(id)), soslar: { ...D.sos }, cikar: [...D.cikarilan] } };
    try { const s2 = await VERI.gonder(ISL, sip); try { sessionStorage.setItem("eld3d:son:" + ISL, s2.id); sessionStorage.setItem("eld3d:ad", ad); } catch {} perde.hidden = true; await kutlama(); perde.hidden = false; takipAc(s2.id); }
    catch (err) { const m = { qr: ["Bu masa QR kodu geçersiz. Lütfen masadaki QR'ı yeniden okutun ya da garsona sorun.", "This table QR is not valid. Please scan the QR on your table again or ask the staff."], cok: ["Çok sık sipariş gönderildi. Lütfen biraz bekleyip tekrar deneyin.", "Too many orders in a short time. Please wait a moment and try again."], kapali: ["İşletme şu an sipariş almıyor. Lütfen garsona sorun.", "The restaurant isn't taking orders right now. Please ask the staff."], tukendi: ["Seçtiğiniz malzemelerden biri az önce tükendi. Sayfayı yenileyip tekrar seçin.", "One of your choices just sold out. Please refresh and choose again."], konum: ["Sipariş için restoranda olmanız gerekiyor. Konum iznini açıp tekrar deneyin ya da garsona sorun.", "You need to be at the restaurant to order. Allow location and try again, or ask the staff."] }[err?.message]; kart.querySelector("#fHata").textContent = m ? m[dil === "tr" ? 0 : 1] : dil === "tr" ? "Gönderilemedi, tekrar deneyin." : "Could not send, please try again."; }
  };
}
function perdeKapat() { perde.hidden = true; S?.ayir?.(); if (takipDur) { takipDur(); takipDur = null; } }
// ---- sipariş kutlaması: malzemeler sırayla düşüp birleşir, ekran titrer, yeşil tik çarpar ----
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
async function kutlama() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { tikGoster(); await bekle(900); return; }
  kok.classList.add("kutluyor");
  if (S?.birlestir) await S.birlestir(); else await bekle(700);
  await bekle(250);
  document.body.classList.add("titre"); tikGoster(); try { navigator.vibrate?.([60, 40, 90]); } catch {}
  setTimeout(() => document.body.classList.remove("titre"), 520);
  await bekle(1250); kok.classList.remove("kutluyor");
}
function tikGoster() {
  const d = document.createElement("div"); d.className = "tik-kutlama"; d.setAttribute("aria-hidden", "true");
  d.innerHTML = '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54"/><path d="M34 62 L53 80 L88 42"/></svg>';
  document.body.appendChild(d); setTimeout(() => d.classList.add("git"), 1150); setTimeout(() => d.remove(), 1500);
}
let takipDur = null;
async function takipAc(id) {
  const adimlar = ["yeni", "hazirlaniyor", "hazir", "servis"];
  let sonImza = "";
  const ciz = async () => {
    const s = await siparisDurumu(ISL, id); if (!s) return;
    const imza = s.durum + ":" + (s.puan || 0); if (imza === sonImza) return; sonImza = imza; // değişmediyse yeniden çizme (yazılan yorum silinmesin)
    const i = adimlar.indexOf(s.durum === "onay" ? "yeni" : s.durum);
    kart.innerHTML = `<h2>${t("durumBaslik")}</h2><p class="no">${t("siparisNo")} <b>#${s.id}</b> · ${t("masa")} ${s.masa}</p>
    ${s.durum === "red" ? `<p class="hata">${t("durumlar").red}</p>` : `<ol class="adimlar">${adimlar.map((a, j) => `<li class="${j < i ? "bitti" : j === i ? "simdi" : ""}">${t("durumlar")[a]}</li>`).join("")}</ol>`}
    ${s.durum !== "red" ? puanHTML(s) : ""}
    <ul class="ozet">${s.satirlar.map((r) => satirHTML(r, s.para || "TRY")).join("")}</ul><p class="o-top">${t("toplam")} <b>${para(s.toplam, s.para || "TRY")}</b></p>
    <div class="f-btn"><button class="ana-btn" id="yeniSip">${t("yeniSiparis")}</button></div>`;
    kart.querySelector("#yeniSip").onclick = () => { S?.ayir?.(); ekSec = {}; D = bas(); taslak = { isim: taslak.isim, yorum: "", secim: 0, gonderildi: null }; guncelle(); perdeKapat(); };
    if (s.durum !== "red") puanBagla(s);
  };
  await ciz(); takipDur = VERI.dinle(ISL, ciz);
}

// ---- değerlendirme (sipariş verilir verilmez açılır): ad + 5 yıldız + not → işletmenin paneline ----
// Google, başka sitenin müşteri adına Haritalar yorumu göndermesine izin vermez. Bu yüzden yorum kopyalanır ve
// işletmenin Google yorum sayfası açılır; müşteri yıldızı seçip yapıştırır. Bağlantı puana bakılmaksızın herkese gösterilir (Google kuralı).
let taslak = { isim: "", yorum: "", secim: 0, gonderildi: null };
const googleLink = () => menu.googleYorum || urun.googleYorum || "";
function puanHTML(s) {
  const p = s.puan || taslak.gonderildi?.puan;
  if (p) return `<div class="puan"><b>${t("tesekkur")}</b><div class="yildiz-goster">${"★".repeat(p)}${"☆".repeat(5 - p)}</div>${googleDugme()}<p class="kopya-not" id="kopyaNot" role="status"></p></div>`;
  if (!taslak.isim) { try { taslak.isim = sessionStorage.getItem("eld3d:ad") || ""; } catch {} }
  return `<div class="puan" id="puan"><b>${t("puanBas")}</b><small>${t("puanAlt")}</small>
   <input id="pIsim" maxlength="40" autocomplete="name" placeholder="${t("isimYer")}" value="${esc(taslak.isim)}" aria-label="${t("isimYer")}">
   <div class="yildizlar" role="radiogroup" aria-label="${t("puanBas")}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" class="${n <= taslak.secim ? "on" : ""}" aria-checked="${n === taslak.secim}" data-yildiz="${n}" aria-label="${n}">★</button>`).join("")}</div>
   <textarea id="pYorum" rows="2" maxlength="300" placeholder="${t("yorumYer")}">${esc(taslak.yorum)}</textarea>
   <button class="ana-btn" id="pGonder" ${taslak.secim ? "" : "disabled"}>${t("puanGonder")}</button></div>`;
}
function googleDugme() {
  return googleLink() ? `<button type="button" class="google-btn" id="gPaylas">${t("googlePaylas")} ↗</button>` : `<p class="google-yok">${t("googleYok")}</p>`;
}
function googleBagla() {
  const b = kart.querySelector("#gPaylas"); if (!b) return;
  b.onclick = async () => {
    const metin = taslak.gonderildi?.yorum || "";
    if (metin) { try { await navigator.clipboard.writeText(metin); kart.querySelector("#kopyaNot").textContent = t("kopyalandi"); } catch {} }
    window.open(googleLink(), "_blank", "noopener");
  };
}
function puanBagla(s) {
  googleBagla();
  const kutu = kart.querySelector("#puan"); if (!kutu) return;
  const isim = kutu.querySelector("#pIsim"), yorum = kutu.querySelector("#pYorum"), gonder = kutu.querySelector("#pGonder");
  isim.oninput = () => (taslak.isim = isim.value); yorum.oninput = () => (taslak.yorum = yorum.value);
  kutu.querySelectorAll("[data-yildiz]").forEach((b) => { b.onclick = () => { taslak.secim = +b.dataset.yildiz; kutu.querySelectorAll("[data-yildiz]").forEach((x) => { x.classList.toggle("on", +x.dataset.yildiz <= taslak.secim); x.setAttribute("aria-checked", +x.dataset.yildiz === taslak.secim); }); gonder.disabled = false; }; });
  gonder.onclick = async () => {
    gonder.disabled = true;
    const y = yorum.value.trim().slice(0, 300), ad = isim.value.trim().slice(0, 40);
    try { await VERI.puan(ISL, s.id, taslak.secim, y, ad); } catch {}
    taslak.gonderildi = { puan: taslak.secim, yorum: y };
    kutu.outerHTML = puanHTML({ ...s, puan: taslak.secim }); googleBagla();
  };
}

// ---- başlat ----
fetch(new URL(`./resim/${urun.id}/liste.json`, import.meta.url)).then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then(async (j) => {
  resimler = j || {}; menuUygula();
  if (urun.gorunum === "kupa3d") { const { kupa3dKur } = await import("./kupa3d.js"); S = kupa3dKur(sahneEl, urun); kok.classList.add("kupa-modu"); if (urun.kartFoto) sahneEl.addEventListener("click", (e) => { if (!e.target.closest(".kap-sec")) fotoGizle(); }); }
  else if (urun.gorunum === "bardak" && Object.keys(resimler).length) { S = bardakKur(sahneEl, urun, resimOf); kok.classList.add("bardak-modu"); }
  else if (urun.gorunum === "dilim" && resimler["dilim-margarita"]) { S = dilimKur(sahneEl, urun, resimOf); kok.classList.add("dilim-modu"); }
  else if (Object.keys(resimler).length) { S = katmanKur(sahneEl, urun, resimOf, resimler); kok.classList.add("katman-modu"); }
  else { const { sahneKur } = await import("./sahne.js"); S = sahneKur(sahneEl, urun); }
  tuvalOlaylari();
  guncelle(); fotoGoster();
  rehberGoster();
});

// ---- ilk açılış rehberi (bir kez) ----
function rehberGoster() {
  try { if (localStorage.getItem("eld3d:rehber")) return; } catch {}
  const r = document.createElement("div"); r.className = "rehber"; r.setAttribute("role", "note");
  r.innerHTML = `<div class="r-adim r1"><span class="r-el"></span><b>${t("r1")} → ${t("cikarK")}</b></div><div class="r-adim r2"><span class="r-el"></span><b>${mobilMi() ? t("r2Mob") : "← " + t("r2")}: ${t("ekleK")}</b></div><button type="button">${t("anladim")}</button>`;
  sahneEl.appendChild(r);
  const kapat = () => { r.classList.add("gizle"); setTimeout(() => r.remove(), 400); try { localStorage.setItem("eld3d:rehber", "1"); } catch {} document.removeEventListener("pointerdown", kapat, true); };
  document.addEventListener("pointerdown", kapat, true); setTimeout(kapat, 7000);
}
yazilar(); cizPopuler(); if (urun.gorunum === "kupa3d") kartResimleri(); // kart resimleri 3D yüklenmeden görünsün
VERI.menuOku(ISL).then((m) => { sonMenu = JSON.stringify(m); menuAl(m); cizPopuler(); guncelle(); });
VERI.dinle(ISL, async () => { const m = await VERI.menuOku(ISL); const j = JSON.stringify(m); if (j !== sonMenu) { sonMenu = j; menuAl(m); cizPopuler(); guncelle(); } });
guncelle();
const sonId = sessionStorage.getItem("eld3d:son:" + ISL); if (sonId) siparisDurumu(ISL, sonId).then((s) => { if (s && s.durum !== "servis") { perde.hidden = false; takipAc(sonId); } });
window.__eld = { get D() { return D; }, get S() { return S; }, kartResimUret, guncelle, katCikar, ekstraEkle, yiginListesi, toplam };
