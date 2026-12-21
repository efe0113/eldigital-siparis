// EL Digital 3D Sipariş · yönetici paneli: kasa / mutfak / telefon.
// Giriş şifresiz: kullanıcı adı + işletme kodu (Gmail/Google onayı 6 Ara 2026 sahip kararıyla kaldırıldı). Kodla girilen cihaz hatırlanır; kullanıldıkça süre yenilenir (400 gün tavanı).
// Sekmeler: Siparişler · Menü ve malzemeler · Yeni malzeme · Değerlendirmeler · Masa QR · Kullanım kılavuzu.
import { URUNLER } from "../motor/urunler.js";
import { VERI, VERI_MODU, YONETIM, yeniResimUrl } from "../motor/veri.js";
import { fotoIsle } from "./foto.js";

const kok = document.getElementById("panel");
const q = new URLSearchParams(location.search);
// işletme: demo şablonu ya da gerçek restoran "<şablon>-<ad>"
const ISL_RE = /^(burger|pizza|sandvic|doner|cigkofte|tantuni|kahve)(-[a-z0-9]{2,24})?$/;
const sablon = (id) => String(id).split("-")[0];
let isletme = ISL_RE.test(q.get("i") || "") ? q.get("i") : "burger";
const musteriUrl = (ek = "") => { const r = isletme.includes("-") ? isletme.split("-").slice(1).join("-") : ""; const qs = [r && "r=" + r, ek].filter(Boolean).join("&"); return new URL(`../${sablon(isletme)}/${qs ? "?" + qs : ""}`, location.href).href; };
// Dil: ?dil=en|tr, yoksa son seçim (eld3d:panelDil). Panelin tüm yazıları L(tr, en) ile iki dilli (sahip, 1 Ara 2026).
let EN = (() => { const d = q.get("dil"); if (d === "en" || d === "tr") return d === "en"; try { return localStorage.getItem("eld3d:panelDil") === "en"; } catch { return false; } })();
const L = (tr, en) => (EN ? en : tr);
const LOC = () => (EN ? "en-US" : "tr-TR");
document.documentElement.lang = EN ? "en" : "tr";
let urun = URUNLER[sablon(isletme)];
let ben = null, sekme = "siparis", sesAcik = false, oncekiIdler = null, liste = [], puanlar = [], menu = { fiyat: {}, tukendi: [] }, dinleDur = null;
const para = (n, birim = "TRY") => new Intl.NumberFormat(birim === "USD" ? "en-US" : "tr-TR", { style: "currency", currency: birim }).format(n);
const saat = (z) => new Date(z).toLocaleTimeString(LOC(), { hour: "2-digit", minute: "2-digit" });
const gunSaat = (z) => new Date(z).toLocaleString(LOC(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const kac = (z) => { const d = Math.round((Date.now() - z) / 60000); return d < 1 ? L("şimdi", "now") : d + L(" dk", " min"); };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SEV_TR = ["Yok", "Az", "Normal", "Bol", "Çok bol"], SEV_EN = ["None", "Light", "Normal", "Extra", "Lots"];
const SEV = new Proxy([], { get: (_, k) => (EN ? SEV_EN : SEV_TR)[k] });
const HATA_TR = { ad: "Kullanıcı adı en az 3 harf olmalı (harf, rakam, boşluk, nokta, tire).", gmail: "Gmail adresini kontrol et.", kurulum: "Kurulum kodu yanlış. Kodu EL Digital Design verir.", alinmis: "Bu kullanıcı adı alınmış, başka bir ad seç.", yok: "Bu işletmede bu kullanıcı adıyla yönetici yok. İlk kez giriyorsan \"Yönetici oluştur\"u seç.", cok: "Çok fazla deneme oldu. 15 dakika sonra tekrar dene.", sure: "Onay süresi doldu (10 dakika). Baştan giriş yap.", google: "Google onayı doğrulanamadı, tekrar dene.", kod: "İşletme kodu yanlış.", kodgerek: "İşletme kodunu yaz.", isletme: "İşletme seçilmedi." };
const HATA_EN = { ad: "Username must be at least 3 characters (letters, numbers, space, dot, dash).", gmail: "Check the Gmail address.", kurulum: "Wrong setup code. EL Digital Design gives you the code.", alinmis: "This username is taken, pick another one.", yok: "No admin with this username for this business. First time? Choose \"Create admin\".", cok: "Too many attempts. Try again in 15 minutes.", sure: "Approval expired (10 minutes). Sign in again.", google: "Google approval could not be verified, try again.", kod: "Wrong business code.", kodgerek: "Enter the business code.", isletme: "No business selected." };
const HATA = new Proxy({}, { get: (_, k) => (EN ? HATA_EN : HATA_TR)[k] });
const dilDugme = () => `<button type="button" class="btn ince dil-btn" id="dilBtn" aria-label="${L("Switch to English", "Türkçeye geç")}">${L("EN", "TR")}</button>`;

// ---------------- giriş ----------------
function girisEkrani(google, mod = "giris", bilgi = "") {
  const kayit = mod === "kayit";
  kok.innerHTML = `<div class="giris"><form class="g-kart" id="gForm" novalidate><b class="logo">EL Digital · ${L("3D Sipariş", "3D Ordering")}</b> ${dilDugme()}<h1>${L("Yönetici paneli", "Admin panel")}</h1>
  <div class="g-sekme" role="tablist"><button type="button" role="tab" aria-selected="${!kayit}" data-mod="giris">${L("Giriş yap", "Sign in")}</button><button type="button" role="tab" aria-selected="${kayit}" data-mod="kayit">${L("Yönetici oluştur", "Create admin")}</button></div>
  ${bilgi ? `<p class="bilgi">${bilgi}</p>` : ""}
  <label>${L("İşletme", "Business")}${isletme.includes("-") ? `<input type="hidden" id="gIsl" value="${isletme}"><b>${isletme}</b>` : ""}<select id="${isletme.includes("-") ? "gIslDemo" : "gIsl"}" ${isletme.includes("-") ? "hidden" : ""}>${Object.values(URUNLER).map((u) => `<option value="${u.id}" ${u.id === isletme ? "selected" : ""}>${u.marka}</option>`).join("")}</select></label>
  <label>${L("Kullanıcı adı", "Username")}<input id="gAd" autocomplete="username" maxlength="32" placeholder="${L("ör. ege", "e.g. alex")}" required></label>
  <label>${L("İşletme kodu", "Business code")}<input id="gKod" autocomplete="off" maxlength="60" placeholder="${L("EL Digital'in verdiği kod (demo: demo)", "Code from EL Digital (demo: demo)")}" ${kayit ? "required" : ""}></label>
  <label class="hatirla"><input type="checkbox" id="gHatirla" checked> ${L("Beni hatırla", "Remember me")}</label>
  <p class="hata" id="gHata" role="alert"></p>
  <button class="btn" type="submit">${kayit ? L("Yönetici oluştur", "Create admin") : L("Giriş", "Sign in")}</button>
  <p class="kucuk">${kayit ? L("Kullanıcı adını sen seç; işletme kodu EL Digital Design'dan gelir.", "Pick a username; the business code comes from EL Digital Design.") : L("Bu bilgisayarda daha önce kodla girdiysen kod kutusunu boş bırakabilirsin.", "If you signed in with the code on this computer before, you can leave the code empty.")}</p>
  <p class="kucuk">${L("Konsept demo", "Concept demo")} · EL Digital Design</p></form></div>`;
  kok.querySelectorAll("[data-mod]").forEach((b) => (b.onclick = () => girisEkrani(google, b.dataset.mod)));
  kok.querySelector("#dilBtn").onclick = () => { dilDegistir(); girisEkrani(google, mod); };
  kok.querySelector("#gForm").onsubmit = async (e) => {
    e.preventDefault();
    const h = kok.querySelector("#gHata"); h.textContent = "";
    const v = { isletme: kok.querySelector("#gIsl").value, ad: kok.querySelector("#gAd").value.trim(), hatirla: kok.querySelector("#gHatirla").checked };
    const kod = kok.querySelector("#gKod").value.trim();
    if (kayit) v.kurulum = kod; else if (kod) v.kod = kod;
    if (v.ad.length < 3) { h.textContent = HATA.ad; return; }
    const r = await YONETIM.istek(kayit ? "kayit" : "giris", v);
    if (r.tamam) return acildi();
    if (r.bekle) return onayEkrani(r);
    h.textContent = HATA[r.hata] || L("Bir sorun oldu, tekrar dene.", "Something went wrong, try again.");
  };
  setTimeout(() => { const f = document.activeElement; if (!f || f === document.body || !kok.contains(f) || f.dataset.mod) kok.querySelector("#gAd")?.focus(); }, 30); // kullanıcı başka kutudaysa imleci çalma
}

function onayEkrani(r) {
  kok.innerHTML = `<div class="giris"><div class="g-kart"><b class="logo">EL Digital · ${L("3D Sipariş", "3D Ordering")}</b><h1>${L("Gmail onayı", "Gmail approval")}</h1>
  <p class="bilgi">${L("Kayıtlı Gmail", "Registered Gmail")}: <b>${esc(r.gmail)}</b>. ${L("Aşağıdan bu Gmail hesabıyla onay ver.", "Approve below with this Gmail account.")}</p>
  ${r.google ? `<div id="gBtn" class="g-btn-yer"></div>` : `<p class="uyari">${L("Google onayı henüz kurulmadı (demo). Kurulum kodunu yazarak devam et.", "Google approval is not set up yet (demo). Enter the setup code to continue.")}</p>
  <label>${L("Kurulum kodu", "Setup code")}<input id="oKod" autocomplete="off" placeholder="demo"></label><button class="btn" id="oDevam">${L("Onayla", "Approve")}</button>`}
  <p class="hata" id="oHata" role="alert"></p><button class="btn ince" id="oGeri">${L("Geri", "Back")}</button></div></div>`;
  const h = kok.querySelector("#oHata");
  const gonder = async (ek) => {
    const s = await YONETIM.istek("onay", { bekle: r.bekle, ...ek });
    if (s.tamam) return acildi();
    h.textContent = s.hata === "farkli" ? L(`Farklı bir Google hesabı seçildi. ${s.gmail} hesabıyla onay ver.`, `A different Google account was chosen. Approve with ${s.gmail}.`) : HATA[s.hata] || L("Onaylanamadı, tekrar dene.", "Could not approve, try again.");
  };
  kok.querySelector("#oGeri").onclick = () => girisEkrani(r.google);
  if (!r.google) { kok.querySelector("#oDevam").onclick = () => gonder({ kod: kok.querySelector("#oKod").value.trim() }); return; }
  const kur = () => {
    window.google.accounts.id.initialize({ client_id: r.google, callback: (c) => gonder({ kimlik: c.credential }), auto_select: false, ux_mode: "popup" });
    window.google.accounts.id.renderButton(kok.querySelector("#gBtn"), { theme: "filled_black", size: "large", shape: "pill", text: "continue_with", locale: EN ? "en" : "tr", width: 300 });
  };
  if (window.google?.accounts?.id) kur();
  else { const sc = document.createElement("script"); sc.src = "https://accounts.google.com/gsi/client"; sc.async = true; sc.onload = kur; sc.onerror = () => (h.textContent = L("Google bağlantısı yüklenemedi. İnterneti kontrol et.", "Could not load Google sign-in. Check the internet.")); document.head.appendChild(sc); }
}

async function acildi() { ben = await YONETIM.ben(); if (!ben.giris) return girisEkrani(ben.google, "giris", L("Giriş tamamlanamadı, tekrar dene.", "Sign-in did not complete, try again.")); isletme = ben.isletme; urun = URUNLER[sablon(isletme)]; history.replaceState(null, "", "?i=" + isletme + (EN ? "&dil=en" : "")); basla(); }

// ---------------- iskelet ----------------
const SEKMELER_TR = [["siparis", "Siparişler"], ["menu", "Menü ve malzemeler"], ["yeni", "Yeni malzeme"], ["ekurun", "Ek ürünler"], ["gecmis", "Geçmiş ve rapor"], ["puan", "Değerlendirmeler"], ["qr", "Masa QR"], ["kilavuz", "Kullanım kılavuzu"]];
const SEKMELER_EN = [["siparis", "Orders"], ["menu", "Menu & ingredients"], ["yeni", "New ingredient"], ["ekurun", "Extra items"], ["gecmis", "History & reports"], ["puan", "Reviews"], ["qr", "Table QR"], ["kilavuz", "User guide"]];
function dilDegistir() { EN = !EN; try { localStorage.setItem("eld3d:panelDil", EN ? "en" : "tr"); } catch {} document.documentElement.lang = EN ? "en" : "tr"; const u = new URL(location.href); u.searchParams.set("dil", EN ? "en" : "tr"); history.replaceState(null, "", u); baslikUyar(liste.filter((s) => s.durum === "yeni").length); }
function iskelet() {
  kok.innerHTML = `<header class="ust"><div><b class="logo">${esc(urun.marka)}</b><span class="alt">${L("Yönetici paneli", "Admin panel")} · ${ben ? esc(ben.ad) : "demo"}</span></div>
  <nav class="sekmeler" role="tablist">${(EN ? SEKMELER_EN : SEKMELER_TR).map(([k, a]) => `<button role="tab" data-sekme="${k}" aria-selected="${k === sekme}">${a}</button>`).join("")}</nav>
  <div class="ust-sag"><button class="ses" id="ses" aria-pressed="${sesAcik}">${sesYazi()}</button><a class="btn ince" href="${musteriUrl(EN ? "dil=en" : "")}" target="_blank" rel="noopener">${L("Müşteri ekranı", "Customer screen")} ↗</a>${dilDugme()}<button class="btn ince" id="cikis">${L("Çıkış", "Sign out")}</button></div></header>
  <section class="ozet-kart" id="ozet" aria-label="${L("Özet", "Summary")}"></section>
  <main id="icerik"></main><p class="toast" id="toast" role="status" aria-live="polite"></p>`;
}
const sesYazi = () => (sesAcik ? L("🔔 Ses açık", "🔔 Sound on") : L("🔕 Sesi aç", "🔕 Turn sound on"));
let toastZ = null;
function toast(m, hata) { const t = kok.querySelector("#toast"); if (!t) return; t.textContent = m; t.className = "toast on" + (hata ? " kotu" : ""); clearTimeout(toastZ); toastZ = setTimeout(() => (t.className = "toast"), 2600); }
function cizOzet() {
  const el = kok.querySelector("#ozet"); if (!el) return;
  const bugun = new Date(); bugun.setHours(0, 0, 0, 0);
  const b = liste.filter((s) => s.durum !== "red" && s.zaman >= bugun.getTime());
  const birim = EN ? "USD" : "TRY";
  const ciro = b.filter((s) => (s.para || "TRY") === birim).reduce((a, s) => a + (+s.toplam || 0), 0);
  const p = puanlar.length ? (puanlar.reduce((a, x) => a + x.puan, 0) / puanlar.length).toFixed(1) : "–";
  const yeni = liste.filter((s) => s.durum === "yeni").length;
  el.innerHTML = [[L("Yeni sipariş", "New orders"), yeni, yeni ? L("bekliyor", "waiting") : L("her şey yolunda", "all clear"), yeni ? "vurgu" : ""], [L("Bugünkü sipariş", "Orders today"), b.length, L("reddedilenler hariç", "excluding rejected"), ""], [L("Bugünkü ciro", "Revenue today"), para(ciro, birim), L("TL siparişler", "USD orders"), ""], [L("Ortalama puan", "Average rating"), p, puanlar.length ? L(`${puanlar.length} değerlendirme · 30 gün`, `${puanlar.length} review${puanlar.length === 1 ? "" : "s"} · 30 days`) : L("henüz değerlendirme yok", "no reviews yet"), ""]]
    .map(([a, d, alt, c]) => `<div class="o-kutu ${c}"><small>${a}</small><b>${d}</b><span>${alt}</span></div>`).join("") + (menu.kapali ? `<div class="o-kutu vurgu"><small>${L("Sipariş alma", "Orders")}</small><b>${L("Durduruldu", "Paused")}</b><span>${L("Menü sekmesinden açın", "Resume on the Menu tab")}</span></div>` : "");
}

// ---------------- sesli uyarı ----------------
let ctx = null;
function bip() {
  if (!sesAcik) return;
  try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); const t0 = ctx.currentTime;
    [0, 0.22].forEach((d, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = i ? 1180 : 880; o.type = "sine"; g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.35, t0 + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.18); o.connect(g).connect(ctx.destination); o.start(t0 + d); o.stop(t0 + d + 0.2); });
  } catch {}
  try { navigator.vibrate?.([120, 80, 120]); } catch {}
}
let baslikZ = null;
function baslikUyar(n) { clearInterval(baslikZ); if (!n) { document.title = L("Yönetici Paneli · EL Digital 3D Sipariş", "Admin Panel · EL Digital 3D Ordering"); return; } let a = 0; baslikZ = setInterval(() => { document.title = (a++ % 2 ? "🔔 " : "") + L(`(${n}) Yeni sipariş`, `(${n}) New order`); }, 900); }

// ---------------- siparişler ----------------
const KOLON_TR = [["yeni", "Yeni"], ["hazirlaniyor", "Hazırlanıyor"], ["hazir", "Hazır · servise"], ["servis", "Servis edildi"]];
const KOLON_EN = [["yeni", "New"], ["hazirlaniyor", "Preparing"], ["hazir", "Ready · to serve"], ["servis", "Served"]];
function satir(s) {
  if (s.tip === "cik") return `<li class="cik">− ${esc(s.ad)}</li>`;
  if (s.tip === "urun") return `<li class="urun">🥤 ${esc(s.ad)}${s.adet > 1 ? " ×" + s.adet : ""}</li>`;
  if (s.tip === "ekle") return `<li class="ekle">+ ${esc(s.ad)}${s.adet > 1 ? " ×" + s.adet : ""}</li>`;
  return `<li class="sos">◐ ${esc(s.ad)}: <b>${SEV[s.seviye] || s.seviye}</b></li>`;
}
function kart(s) {
  const btn = { yeni: `<button data-durum="hazirlaniyor" class="btn">${L("Hazırla", "Prepare")}</button><button data-durum="red" class="btn red">${L("Reddet", "Reject")}</button>`, hazirlaniyor: `<button data-durum="hazir" class="btn">${L("Hazır", "Ready")}</button>`, hazir: `<button data-durum="servis" class="btn">${L("Servis edildi", "Served")}</button>`, servis: "" }[s.durum] || "";
  return `<article class="s-kart d-${s.durum}" data-siparis="${esc(s.id)}"><header><button class="fis-btn" data-fis="${esc(s.id)}" title="${L("Mutfak fişi yazdır", "Print kitchen ticket")}">🖨</button><b class="masa">${L("Masa", "Table")} ${esc(s.masa)}</b><span class="no">#${esc(s.id)}</span><time>${saat(s.zaman)} · ${kac(s.zaman)}</time></header>
  <p class="kim">${esc(s.ad)} · <b>${esc(s.urun)}</b>${s.dil === "en" && !EN ? ' <i class="en">EN</i>' : s.dil !== "en" && EN ? ' <i class="en">TR</i>' : ""}${s.konum === "disarda" ? ` <i class="qr-uyari" title="${L("Telefon konumu restoranın dışında görünüyor", "The phone's location appears outside the restaurant")}">📍 ${L("Dışarıdan", "Outside")}</i>` : s.konum === "yok" ? ` <i class="qr-uyari" title="${L("Müşteri konum izni vermedi", "The guest did not share location")}">📍 ${L("Konum yok", "No location")}</i>` : ""}${s.qr === "dogru" ? ` <i class="qr-ok" title="${L("Masa QR kodu doğrulandı", "Table QR verified")}">✓ QR</i>` : s.qr === "imzasiz" || s.qr === "yanlis" ? ` <i class="qr-uyari" title="${L("Bu sipariş masadaki QR'dan gelmedi ya da masa numarası değiştirildi", "This order did not come from the table QR, or the table number was changed")}">⚠ ${L("QR doğrulanmadı", "QR not verified")}</i>` : ""}${s.puan ? ` <i class="yildizk">${"★".repeat(s.puan)}</i>` : ""}</p>
  ${s.satirlar?.length ? `<ul>${s.satirlar.map(satir).join("")}</ul>` : `<p class="tarif">${L("Tarif olduğu gibi", "As on the menu")}</p>`}
  ${s.not ? `<p class="not">📝 ${esc(s.not)}</p>` : ""}${s.fiyatFarki != null ? `<p class="not">⚠ ${L(`Telefondaki tutar farklıydı (${para(s.fiyatFarki, s.para || "TRY")}); doğru tutar menüye göre hesaplandı.`, `The phone showed a different total (${para(s.fiyatFarki, s.para || "TRY")}); the correct total was calculated from the menu.`)}</p>` : ""}<footer><b>${para(s.toplam, s.para || "TRY")}</b><div>${btn}</div></footer></article>`;
}
let sonSiparisImza = "", gorulenKart = null; // her yenilemede kartlar baştan çizilip giriş efekti tekrar oynamasın (sahip, 6 Ara 2026)
function cizSiparis() {
  const el = kok.querySelector("#icerik");
  const aktif = liste.filter((s) => s.durum !== "red");
  const imza = (EN ? "en" : "tr") + Math.floor(Date.now() / 60000) + JSON.stringify(aktif.map((s) => [s.id, s.durum, s.puan]));
  if (imza === sonSiparisImza && el.querySelector(".kolonlar")) return;
  sonSiparisImza = imza;
  el.innerHTML = `<div class="kolonlar">${(EN ? KOLON_EN : KOLON_TR).map(([d, a]) => { const l = aktif.filter((s) => s.durum === d).sort((x, y) => (d === "servis" ? y.zaman - x.zaman : x.zaman - y.zaman)).slice(0, d === "servis" ? 8 : 99);
    return `<section class="kolon"><h2>${a} <span>${l.length}</span></h2>${l.length ? l.map(kart).join("") : `<p class="bos">${L("Sipariş yok", "No orders")}</p>`}</section>`; }).join("")}</div>`;
  const ilk = !gorulenKart; gorulenKart = gorulenKart || new Set();
  el.querySelectorAll(".s-kart[data-siparis]").forEach((k) => { if (!ilk && !gorulenKart.has(k.dataset.siparis)) k.classList.add("gel"); gorulenKart.add(k.dataset.siparis); });
}

// ---------------- menü ve malzemeler ----------------
const adGor = (x) => (EN ? menu.ad?.[x.id]?.en || x.ad.en : menu.ad?.[x.id]?.tr || x.ad.tr);
const ad0 = (x) => (EN ? x.ad.en : x.ad.tr);
const PB = () => (EN ? "$" : "₺");
let kayitZ = null;
function menuKaydet(m = L("Kaydedildi · müşteri ekranı güncellendi", "Saved · customer screen updated")) {
  clearTimeout(kayitZ);
  kayitZ = setTimeout(async () => { try { await VERI.menuYaz(isletme, menu); toast(m); } catch { toast(L("Kaydedilemedi. İnterneti kontrol edip tekrar dene.", "Could not save. Check the internet and try again."), true); } }, 450);
}
function cizMenu() {
  const el = kok.querySelector("#icerik");
  const gizli = new Set(menu.gizli || []);
  const adHucre = (x) => `<input class="ad-giris" data-ad="${x.id}" value="${esc(adGor(x))}" maxlength="40" aria-label="${esc(ad0(x))} ${L("adı", "name")}">`;
  const fiyatHucre = (x) => x.oran ? `<small class="alt">${L("çeşit fiyatı × ", "variant price × ")}${(1 + x.oran).toLocaleString("tr-TR")}</small>` : `<input type="number" min="0" step="0.5" data-fiyat="${x.id}" value="${x.id.startsWith("y-") ? x.fiyat : menu.fiyat[x.id] ?? x.fiyat ?? 0}" aria-label="${esc(adGor(x))} ${L("fiyatı", "price")}">`;
  const durumHucre = (x, gizlenebilir, yeni) => `<label class="anahtar"><input type="checkbox" data-tukendi="${x.id}" ${menu.tukendi.includes(x.id) ? "checked" : ""}><span>${L("Tükendi", "Sold out")}</span></label>
    ${gizlenebilir ? `<label class="anahtar"><input type="checkbox" data-gizli="${x.id}" ${gizli.has(x.id) ? "checked" : ""}><span>${L("Menüden gizle", "Hide from menu")}</span></label>` : ""}
    ${yeni ? `<button class="btn red kucuk-btn" data-sil="${x.id}">${L("Sil", "Delete")}</button>` : ""}`;
  const yeniler = menu.yeni || [];
  el.innerHTML = `<div class="menu-kutu"><h2>${esc(EN ? urun.urun.en : urun.urun.tr)}</h2><p class="alt">${L("Her değişiklik kendiliğinden kaydedilir ve müşteri ekranına birkaç saniyede yansır. \"Tükendi\" seçilen malzeme müşteride soluk görünür, seçilemez. \"Menüden gizle\" listeden tamamen kaldırır.", "Every change saves itself and reaches the customer screen in a few seconds. A \"Sold out\" ingredient shows faded and cannot be picked. \"Hide from menu\" removes it from the list.")}</p>
  <div class="tablo-sar"><table><thead><tr><th>${L("Ürün / malzeme", "Item / ingredient")}</th><th>${L("Görünen ad", "Display name")}</th><th>${L("Fiyat", "Price")} (${PB()})</th><th>${L("Durum", "Status")}</th></tr></thead><tbody>
  <tr class="baslik"><td colspan="4">${L("Ürün", "Item")}</td></tr>
  ${urun.cesitler ? urun.cesitler.map((c) => `<tr><td>${esc(EN ? c.urun.en : c.urun.tr)}<small>${L("çeşit fiyatı", "variant price")}</small></td><td>${esc(EN ? c.urun.en : c.urun.tr)}</td><td><input type="number" min="0" step="0.5" data-fiyat="__taban:${c.id}" value="${menu.fiyat["__taban:" + c.id] ?? c.taban}" aria-label="${esc(c.urun.tr)}"></td><td></td></tr>`).join("") : `<tr><td>${L("Taban fiyat", "Base price")}<small>${L("tarifin kendisi", "the recipe itself")}</small></td><td>${esc(EN ? urun.urun.en : urun.urun.tr)}</td><td><input type="number" min="0" step="0.5" data-fiyat="__taban" value="${menu.fiyat.__taban ?? urun.taban}" aria-label="${L("Taban fiyat", "Base price")}"></td><td></td></tr>`}
  <tr class="baslik"><td colspan="4">${L("Tarifteki malzemeler", "Recipe ingredients")} <small>(${L("müşteri çıkarabilir, fiyatı yok", "guests can remove them, no price")})</small></td></tr>
  ${urun.katlar.map((x) => `<tr><td>${esc(ad0(x))}<small>${L("tarif", "recipe")}</small></td><td>${adHucre(x)}</td><td>–</td><td>${x.sabit ? `<small class="alt">${L("çıkarılamaz", "cannot be removed")}</small>` : ""}</td></tr>`).join("")}
  <tr class="baslik"><td colspan="4">${L("Ekstralar", "Extras")}</td></tr>
  ${urun.ekstralar.map((x) => `<tr class="${gizli.has(x.id) ? "soluk" : ""}"><td>${esc(ad0(x))}<small>${L("ekstra", "extra")}</small></td><td>${adHucre(x)}</td><td>${fiyatHucre(x)}</td><td>${durumHucre(x, true, false)}</td></tr>`).join("")}
  ${yeniler.map((x) => `<tr class="${gizli.has(x.id) ? "soluk" : ""}"><td><img class="mini" src="${yeniResimUrl(isletme, x)}" alt="">${esc(ad0(x))}<small>${L("yeni eklenen", "newly added")}</small></td><td>${adHucre(x)}</td><td>${fiyatHucre(x)}</td><td>${durumHucre(x, true, true)}</td></tr>`).join("")}
  <tr class="baslik"><td colspan="4">${L("Soslar", "Sauces")}</td></tr>
  ${urun.soslar.map((x) => `<tr class="${gizli.has(x.id) ? "soluk" : ""}"><td>${esc(ad0(x))}<small>${x.seviye ? L("sos · tarifte var", "sauce · in the recipe") : L("sos", "sauce")}</small></td><td>${adHucre(x)}</td><td>${x.seviye ? "–" : fiyatHucre(x)}</td><td>${durumHucre(x, !x.seviye, false)}</td></tr>`).join("")}
  </tbody></table></div>
  <div class="google-ayar"><h2>${L("Sipariş alma", "Taking orders")}</h2><p class="alt">${L("Kapalıyken ya da çok yoğunken siparişleri durdurun; müşteri \"şu an sipariş alınmıyor\" uyarısı görür.", "Pause orders when you're closed or too busy; guests see a \"not taking orders right now\" notice.")}</p>
  <label class="anahtar"><input type="checkbox" id="kapaliSec" ${menu.kapali ? "checked" : ""}><span>${L("Siparişleri durdur", "Pause orders")}</span></label></div>
  <div class="google-ayar"><h2>${L("Restoran konumu", "Restaurant location")}</h2><p class="alt">${L("Restoranın içindeyken \"Şu anki konumu kaydet\"e basın. Sonra müşteri sipariş verirken konum izni istenir; restoranın dışından gelen sipariş panelde işaretlenir. Konum saklanmaz, yalnız o an karşılaştırılır.", "Press \"Save current location\" while inside the restaurant. Guests are then asked for location when ordering; orders from outside are flagged on the panel. Locations are not stored, only compared at that moment.")}</p>
  <p class="alt" id="konumDurum">${menu.konum ? L(`Kayıtlı: ${menu.konum.lat.toFixed(5)}, ${menu.konum.lng.toFixed(5)} · yarıçap ${menu.konum.yaricap} m`, `Saved: ${menu.konum.lat.toFixed(5)}, ${menu.konum.lng.toFixed(5)} · radius ${menu.konum.yaricap} m`) : L("Konum kayıtlı değil (konum kontrolü kapalı).", "No location saved (location check is off).")}</p>
  <div class="satir"><button class="btn" id="konumKaydet">${L("Şu anki konumu kaydet", "Save current location")}</button><label>${L("Yarıçap (m)", "Radius (m)")} <input type="number" id="konumYaricap" min="50" max="1000" step="10" value="${menu.konum?.yaricap || 150}"></label>${menu.konum ? `<button class="btn red" id="konumSil">${L("Konumu kaldır", "Remove location")}</button>` : ""}</div>
  <label class="anahtar"><input type="checkbox" id="konumZorunlu" ${menu.konumZorunlu ? "checked" : ""} ${menu.konum ? "" : "disabled"}><span>${L("Restoran dışından gelen siparişi reddet", "Reject orders from outside the restaurant")}</span></label>
  <p class="alt">${L("Not: kapalı alanda telefon konumu 20-50 m şaşabilir; reddetmeyi açarsanız yarıçapı geniş tutun.", "Note: indoors, phone location can be off by 20-50 m; if you turn on rejection, keep the radius generous.")}</p></div>
  <div class="google-ayar"><h2>${L("Google yorum bağlantısı", "Google review link")}</h2><p class="alt">${L("Müşteri değerlendirmesini gönderince \"Google Haritalar'da da paylaş\" düğmesi bu adresi açar. Nasıl alınır: Kullanım kılavuzu, adım 6.", "After a guest sends a review, the \"Also share it on Google Maps\" button opens this link. How to get it: User guide, step 6.")}</p>
  <div class="satir"><input id="gYorum" type="url" maxlength="300" placeholder="https://g.page/r/.../review" value="${esc(menu.googleYorum || "")}"><button class="btn" id="gYorumKaydet">${L("Kaydet", "Save")}</button></div></div></div>`;
  el.oninput = (e) => {
    const d = e.target.dataset;
    if (d.fiyat) { const v = parseFloat(e.target.value); if (isNaN(v) || v < 0) return; if (d.fiyat.startsWith("y-")) { const y = (menu.yeni || []).find((x) => x.id === d.fiyat); if (y) y.fiyat = v; } else menu.fiyat[d.fiyat] = v; menuKaydet(); }
    else if (d.ad) {
      const v = e.target.value.trim(), y = (menu.yeni || []).find((x) => x.id === d.ad);
      if (y) { if (v.length >= 2) { y.ad = { ...y.ad, [EN ? "en" : "tr"]: v }; menuKaydet(); } return; }
      menu.ad = menu.ad || {}; const k = EN ? "en" : "tr"; if (v) menu.ad[d.ad] = { ...(menu.ad[d.ad] || {}), [k]: v }; else if (menu.ad[d.ad]) { delete menu.ad[d.ad][k]; if (!Object.keys(menu.ad[d.ad]).length) delete menu.ad[d.ad]; } menuKaydet();
    }
  };
  el.onchange = (e) => {
    const d = e.target.dataset;
    if (d.tukendi) { menu.tukendi = e.target.checked ? [...new Set([...menu.tukendi, d.tukendi])] : menu.tukendi.filter((x) => x !== d.tukendi); menuKaydet(); }
    else if (e.target.id === "kapaliSec") { menu.kapali = e.target.checked; menuKaydet(menu.kapali ? L("Siparişler durduruldu", "Orders paused") : L("Siparişler yeniden açıldı", "Orders resumed")); cizOzet(); }
    else if (e.target.id === "konumZorunlu") { menu.konumZorunlu = e.target.checked; menuKaydet(); }
    else if (e.target.id === "konumYaricap" && menu.konum) { menu.konum.yaricap = Math.max(50, Math.min(1000, +e.target.value || 150)); menuKaydet(); }
    else if (d.gizli) { const g = new Set(menu.gizli || []); e.target.checked ? g.add(d.gizli) : g.delete(d.gizli); menu.gizli = [...g]; e.target.closest("tr").classList.toggle("soluk", e.target.checked); menuKaydet(); }
  };
  el.onclick = async (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.sil) {
      const y = (menu.yeni || []).find((x) => x.id === b.dataset.sil); if (!y || !confirm(L(`"${y.ad.tr}" menüden ve veritabanından silinsin mi? Geri alınamaz.`, `Delete "${y.ad.en}" from the menu and the database? This cannot be undone.`))) return;
      menu.yeni = menu.yeni.filter((x) => x.id !== y.id); menu.tukendi = menu.tukendi.filter((x) => x !== y.id); menu.gizli = (menu.gizli || []).filter((x) => x !== y.id);
      try { await VERI.menuYaz(isletme, menu); await VERI.resimSil(isletme, y.id); toast(L("Silindi", "Deleted")); } catch { toast(L("Silinemedi, tekrar dene.", "Could not delete, try again."), true); } cizMenu();
    } else if (b.id === "konumKaydet") {
      if (!navigator.geolocation) { toast(L("Bu tarayıcı konum vermiyor.", "This browser can't share location."), true); return; }
      b.disabled = true; b.textContent = L("Konum alınıyor…", "Getting location…");
      navigator.geolocation.getCurrentPosition((p) => { menu.konum = { lat: p.coords.latitude, lng: p.coords.longitude, yaricap: Math.max(50, Math.min(1000, +el.querySelector("#konumYaricap").value || 150)) }; menuKaydet(L(`Konum kaydedildi (±${Math.round(p.coords.accuracy)} m)`, `Location saved (±${Math.round(p.coords.accuracy)} m)`)); cizMenu(); },
        () => { b.disabled = false; b.textContent = L("Şu anki konumu kaydet", "Save current location"); toast(L("Konum izni verilmedi. Tarayıcıdan izin verip tekrar deneyin.", "Location permission denied. Allow it in the browser and try again."), true); }, { enableHighAccuracy: true, timeout: 10000 });
    } else if (b.id === "konumSil") { delete menu.konum; menu.konumZorunlu = false; menuKaydet(L("Konum kaldırıldı", "Location removed")); cizMenu();
    } else if (b.id === "gYorumKaydet") {
      const v = el.querySelector("#gYorum").value.trim();
      if (v && !/^https:\/\/(g\.page|maps\.app\.goo\.gl|search\.google\.com|www\.google\.com|google\.com|maps\.google\.com)\//.test(v)) { toast(L("Bu bir Google yorum bağlantısı değil. Kılavuzdaki adımlarla al.", "This is not a Google review link. Get it with the steps in the guide."), true); return; }
      menu.googleYorum = v; menuKaydet(v ? L("Google bağlantısı kaydedildi", "Google link saved") : L("Google bağlantısı kaldırıldı", "Google link removed"));
    }
  };
}

// ---------------- yeni malzeme ----------------
let foto = null;
function cizYeni() {
  const el = kok.querySelector("#icerik"); const dilim = urun.gorunum === "dilim";
  const katlar = urun.katlar.slice().sort((a, b) => a.sira - b.sira), ust = katlar[katlar.length - 1];
  const secenek = katlar.filter((k) => k !== ust);
  el.innerHTML = `<div class="yeni-kutu"><section class="y-form"><h2>${L("Yeni malzeme ekle", "Add a new ingredient")}</h2><p class="alt">${L("Fotoğrafı nasıl hazırlayacağını bilmiyorsan önce", "Not sure how to prepare the photo? First see the")} <button class="baglanti" data-git="kilavuz">${L("Kullanım kılavuzu", "User guide")}</button> ${L("sekmesine bak (adım 4).", "tab (step 4).")}</p>
   <label>1 · ${L("Fotoğraf", "Photo")} <small>${dilim ? L("tek parça, tam üstten (ör. tek bir zeytin)", "one piece, straight from above (e.g. a single olive)") : L("malzemenin tamamı, yandan hafif üstten (ör. bir dilim peynir)", "the whole ingredient, from the side slightly above (e.g. a slice of cheese)")} · ${L("düz mavi zeminde en iyisi", "best on a plain blue background")}</small><input type="file" id="yFoto" accept="image/png,image/jpeg,image/webp"></label>
   <label class="anahtar"><input type="checkbox" id="yTemizle" checked><span>${L("Mavi arka planı temizle", "Remove the blue background")}</span></label>
   <label>2 · ${L("Adı (Türkçe)", "Name (English)")}<input id="yAd" maxlength="40" placeholder="${L("ör. Közlenmiş biber", "e.g. Roasted pepper")}"></label>
   <label>${L("Adı (İngilizce, isteğe bağlı)", "Name (Turkish, optional)")}<input id="yAdEn" maxlength="40" placeholder="${L("ör. Roasted pepper", "e.g. Közlenmiş biber")}"></label>
   <div class="iki"><label>3 · ${L("Fiyat", "Price")} (${PB()})<input id="yFiyat" type="number" min="0" step="0.5" value="25"></label><label>${L("En fazla adet", "Max quantity")}<select id="yEn"><option>1</option><option selected>2</option><option>3</option></select></label></div>
   ${dilim ? `<input type="hidden" id="ySira" value="50"><p class="alt">4 · ${L("Yeri: pizzanın üstüne dağılır.", "Placement: spread over the pizza.")}</p>` : `<label>4 · ${L("Üründe nereye otursun?", "Where should it sit?")}<select id="ySira">${secenek.map((k, i) => `<option value="${k.sira + 3}" ${i === Math.floor((secenek.length - 1) / 2) ? "selected" : ""}>${L(esc(adGor(k)) + " üstüne", "On " + esc(adGor(k)))}</option>`).join("")}</select></label>`}
   <p class="hata" id="yHata" role="alert"></p><button class="btn" id="yKaydet" disabled>5 · ${L("Menüye ekle", "Add to menu")}</button></section>
   <section class="y-onizleme"><h2>${L("Önizleme", "Preview")}</h2><div class="dama" id="yOn"><p class="alt">${L("Fotoğraf seçince temizlenmiş hâli burada görünür.", "Pick a photo and the cleaned version shows here.")}</p></div><p class="alt" id="yBilgi"></p></section></div>`;
  foto = null;
  const durum = () => (el.querySelector("#yKaydet").disabled = !(foto && el.querySelector("#yAd").value.trim().length >= 2));
  const isle = async () => {
    const f = el.querySelector("#yFoto").files[0]; if (!f) return;
    const on = el.querySelector("#yOn"), h = el.querySelector("#yHata"); h.textContent = ""; on.innerHTML = `<p class="alt">${L("İşleniyor…", "Processing…")}</p>`;
    try { foto = await fotoIsle(f, { temizle: el.querySelector("#yTemizle").checked }); on.innerHTML = `<img src="${foto.dataUrl}" alt="${L("Önizleme", "Preview")}">`; el.querySelector("#yBilgi").textContent = L(`Hazır · ${foto.kb} KB. Kenarlarda mavi kaldıysa fotoğrafı daha düz mavi zeminde yeniden üret.`, `Ready · ${foto.kb} KB. If blue is left on the edges, make the photo again on a flatter blue background.`); }
    catch (err) { foto = null; on.innerHTML = ""; el.querySelector("#yBilgi").textContent = ""; h.textContent = (EN ? { tur: "Pick a PNG, JPG or WEBP photo.", buyuk: "The photo is too big, try a smaller file.", bos: "No ingredient found in the photo. Is the background plain blue?" } : { tur: "PNG, JPG ya da WEBP fotoğraf seç.", buyuk: "Fotoğraf çok büyük, daha küçük bir dosya dene.", bos: "Fotoğrafta malzeme bulunamadı. Arka plan düz mavi mi?" })[err.message] || L("Fotoğraf işlenemedi.", "The photo could not be processed."); }
    durum();
  };
  el.querySelector("#yFoto").onchange = isle; el.querySelector("#yTemizle").onchange = isle; el.querySelector("#yAd").oninput = durum;
  el.onclick = async (e) => {
    const g = e.target.closest("[data-git]"); if (g) { sekme = g.dataset.git; ciz(); return; }
    if (e.target.id !== "yKaydet" || !foto) return;
    const b = e.target, h = el.querySelector("#yHata"); b.disabled = true; b.textContent = L("Ekleniyor…", "Adding…");
    const a1 = el.querySelector("#yAd").value.trim(), a2 = el.querySelector("#yAdEn").value.trim() || a1;
    const ad = EN ? a2 : a1, en = EN ? a1 : a2; // EN panelde ilk kutu İngilizce ad
    const id = "y-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), surum = Date.now().toString(36);
    const yeni = { id, ad: { tr: ad, en }, fiyat: Math.max(0, +el.querySelector("#yFiyat").value || 0), en: +el.querySelector("#yEn").value, sira: +el.querySelector("#ySira").value, oran: foto.oran, surum };
    if (VERI_MODU === "yerel") yeni.yerelResim = foto.dataUrl;
    try {
      await VERI.resimYukle(isletme, id, foto.dataUrl);
      menu.yeni = [...(menu.yeni || []), yeni]; await VERI.menuYaz(isletme, menu);
      toast(L(`"${ad}" menüye eklendi`, `"${en}" added to the menu`)); sekme = "menu"; ciz();
    } catch (err) { h.textContent = err.message === "cok" ? L("En fazla 60 fotoğraf eklenebilir; kullanmadıklarını sil.", "Up to 60 photos can be added; delete the ones you don't use.") : L("Eklenemedi. İnterneti kontrol edip tekrar dene.", "Could not add. Check the internet and try again."); b.disabled = false; b.textContent = "5 · " + L("Menüye ekle", "Add to menu"); }
  };
}

// ---------------- değerlendirmeler ----------------
function istatistik() {
  const sv = liste.filter((s) => s.durum !== "red");
  const ekstra = {}, kombi = {};
  for (const s of sv) {
    for (const r of s.satirlar || []) if (r.tip === "ekle") ekstra[r.ad] = (ekstra[r.ad] || 0) + (r.adet || 1);
    const k = (s.satirlar || []).filter((r) => r.tip !== "cik").map((r) => r.tip === "ekle" ? r.ad + (r.adet > 1 ? " ×" + r.adet : "") : r.ad + ": " + SEV[r.seviye]).sort().join(" · ") || L("Tarif olduğu gibi", "As on the menu");
    (kombi[k] ||= { n: 0, secim: s.secim }).n++;
  }
  return { sayi: sv.length, ekstra: Object.entries(ekstra).sort((a, b) => b[1] - a[1]).slice(0, 6), kombi: Object.entries(kombi).sort((a, b) => b[1].n - a[1].n).slice(0, 5) };
}
function cizTercih() {
  const st = istatistik(); const mx = Math.max(1, ...st.ekstra.map((x) => x[1]));
  return `<p class="alt">${L(`Son 24 saatteki ${st.sayi} siparişten. En az 3 sipariş olunca müşteri ekranındaki "En çok tercih edilenler" bu listeyle güncellenir.`, `From ${st.sayi} orders in the last 24 hours. Once there are at least 3 orders, "Most popular" on the customer screen updates from this list.`)}</p>
   ${st.kombi.length ? `<ol>${st.kombi.map(([k, v]) => `<li><b>${v.n}×</b> ${esc(k)}</li>`).join("")}</ol>` : `<p class="bos">${L("Henüz sipariş yok.", "No orders yet.")}</p>`}
   ${st.ekstra.map(([a, n]) => `<div class="bar"><span>${esc(a)}</span><i style="--w:${(n / mx) * 100}%"></i><b>${n}</b></div>`).join("")}`;
}
function cizPuan() {
  const el = kok.querySelector("#icerik");
  const ort = puanlar.length ? puanlar.reduce((a, x) => a + x.puan, 0) / puanlar.length : 0;
  const dag = [5, 4, 3, 2, 1].map((n) => [n, puanlar.filter((x) => x.puan === n).length]);
  el.innerHTML = `<div class="ist"><section><h2>${L("Ortalama", "Average")}</h2>${puanlar.length ? `<p class="puan-ort"><b>${ort.toFixed(1)}</b> / 5 · ${puanlar.length} ${L("değerlendirme", puanlar.length === 1 ? "review" : "reviews")}</p>${dag.map(([n, k]) => `<div class="bar"><span>${"★".repeat(n)}</span><i style="--w:${(k / puanlar.length) * 100}%"></i><b>${k}</b></div>`).join("")}` : `<p class="bos">${L("Henüz değerlendirme yok. Müşteri siparişi gönderince değerlendirme ekranı açılır.", "No reviews yet. The review screen opens after a guest sends an order.")}</p>`}
   <p class="alt">${L("Değerlendirmeler 30 gün saklanır. Buraya yalnız bu ekrandan gönderilenler gelir; Google'a yazılan yorumlar Google'da kalır.", "Reviews are kept for 30 days. Only reviews sent from this screen show here; reviews written on Google stay on Google.")}</p></section>
   <section class="genis"><h2>${L("Son değerlendirmeler", "Latest reviews")}</h2>${puanlar.length ? `<ul class="yorumlar">${puanlar.slice(0, 60).map((x) => `<li><span class="y">${"★".repeat(x.puan)}${"☆".repeat(5 - x.puan)}</span> <b>${esc(x.ad || L("İsimsiz", "Anonymous"))}</b> · ${L("Masa", "Table")} ${esc(x.masa)} · <time>${gunSaat(x.zaman)}</time>${x.yorum ? `<p>${esc(x.yorum)}</p>` : ""}</li>`).join("")}</ul>` : `<p class="bos">—</p>`}</section>
   <section><h2>${L("En çok tercih edilenler", "Most popular")}</h2>${cizTercih()}</section></div>`;
}
async function populerYayinla() {
  const st = istatistik(); if (st.sayi < 3) return; // az siparişle "en çok" denmez
  const pop = st.kombi.filter(([k, v]) => v.secim && k !== L("Tarif olduğu gibi", "As on the menu")).slice(0, 3).map(([k, v]) => ({ ad: { tr: k.length > 28 ? k.slice(0, 27) + "…" : k, en: k.length > 28 ? k.slice(0, 27) + "…" : k }, ekle: v.secim.ekle, soslar: v.secim.soslar, n: v.n }));
  if (pop.length && JSON.stringify(pop) !== JSON.stringify(menu.populer)) { menu.populer = pop; try { await VERI.menuYaz(isletme, menu); } catch {} }
}

// ---------------- masa QR ----------------
async function cizQR() {
  const el = kok.querySelector("#icerik"); let n = 8; try { n = +(localStorage.getItem("eld3d:masaSayi:" + isletme) || urun.masaSayi || 8); } catch {}
  let kodlar = {}; try { kodlar = (await VERI.masaKodlari(isletme, n)).kodlar || {}; } catch {} // imzalı masa QR'ı (bulutta)
  const taban = musteriUrl("x=1").replace(/[?&]x=1$/, "").replace(/\?$/, "");
  el.innerHTML = `<div class="qr-ust"><label>${L("Masa sayısı", "Number of tables")} <input type="number" id="masaSayi" min="1" max="60" value="${n}"></label><button class="btn" id="yazdir">${L("Yazdır", "Print")}</button><p class="alt">${L("Her masanın QR'ı kendi masa numarasını ve gizli bir kodu taşır; masa numarası değiştirilen sipariş işaretlenir ya da reddedilir.", "Each table's QR carries its own table number and a secret code; an order with a changed table number is flagged or rejected.")}</p></div>
  <div class="qr-izgara">${Array.from({ length: n }, (_, i) => i + 1).map((m) => { const u = `${taban}${taban.includes("?") ? "&" : "?"}masa=${m}${kodlar[m] ? "&k=" + kodlar[m] : ""}${EN ? "&dil=en" : ""}`; let svg = ""; try { const qr = window.qrcode(0, "M"); qr.addData(u); qr.make(); svg = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch { svg = "<p>QR</p>"; }
    return `<figure class="qr"><div class="qr-kod">${svg}</div><figcaption><b>${L("Masa", "Table")} ${m}</b><span>${esc(urun.marka)}</span><small>${L(`Okut, kendi ${esc(urun.urun.tr.toLowerCase())}unu tasarla`, `Scan and build your own ${esc(urun.urun.en.toLowerCase())}`)}</small></figcaption></figure>`; }).join("")}</div>`;
  el.querySelector("#masaSayi").onchange = (e) => { const v = Math.max(1, Math.min(60, +e.target.value || 1)); try { localStorage.setItem("eld3d:masaSayi:" + isletme, v); } catch {} cizQR(); };
  el.querySelector("#yazdir").onclick = () => print();
}

// ---------------- mutfak fişi ----------------
const otoFis = () => { try { return localStorage.getItem("eld3d:otoFis:" + isletme) === "1"; } catch { return false; } };
function fisYazdir(s) {
  // 58/80 mm fiş yazıcı ya da normal yazıcı: yazdırma penceresi açılır (Chrome'da --kiosk-printing ile sessiz yazdırır)
  let f = document.getElementById("fis"); if (!f) { f = document.createElement("div"); f.id = "fis"; document.body.appendChild(f); }
  const sat = (r) => r.tip === "cik" ? `− ${esc(r.ad)}` : r.tip === "sos" ? `◐ ${esc(r.ad)}: ${SEV[r.seviye] || r.seviye}` : `+ ${esc(r.ad)}${r.adet > 1 ? " ×" + r.adet : ""}`;
  f.innerHTML = `<div class="fis-ic"><h1>${L("MASA", "TABLE")} ${esc(s.masa)}</h1><p>#${esc(s.id)} · ${saat(s.zaman)}</p><p>${esc(s.ad || "")}</p><h2>${esc(s.urun)}</h2>
    ${s.satirlar?.length ? `<ul>${s.satirlar.map((r) => `<li>${sat(r)}</li>`).join("")}</ul>` : `<p>${L("Tarif olduğu gibi", "As on the menu")}</p>`}
    ${s.not ? `<p class="fis-not">${L("NOT", "NOTE")}: ${esc(s.not)}</p>` : ""}<p class="fis-top">${L("Toplam", "Total")}: ${para(s.toplam, s.para || "TRY")}</p></div>`;
  document.body.classList.add("fis-modu"); setTimeout(() => { print(); document.body.classList.remove("fis-modu"); }, 60);
}

// ---------------- ek ürünler (içecek, yan ürün, tatlı) ----------------
// varsayılan ek ürünü olan şablonda (tantuni) işletme menüsü boşsa varsayılanlar gösterilir; ilk kayıtta menüye yazılır
const menuDoldur = (m) => { const x = { fiyat: {}, tukendi: [], ...m }; if (!x.ekUrun && urun.ekUrun) x.ekUrun = JSON.parse(JSON.stringify(urun.ekUrun)); return x; };
const KATLAR = () => [["icecek", L("İçecek", "Drink")], ["yan", L("Yan ürün", "Side")], ["tatli", L("Tatlı", "Dessert")], ["diger", L("Diğer", "Other")]];
function cizEkUrun() {
  const el = kok.querySelector("#icerik"); const l = menu.ekUrun || [];
  el.innerHTML = `<div class="ek-panel"><p class="alt">${L("Müşteri siparişi tamamlarken bunları da ekleyebilir (içecek, patates, tatlı…). Fiyat ₺ olarak girilir; İngilizce ekranda otomatik dolara çevrilir.", "Guests can add these when checking out (drinks, fries, desserts…). Enter prices in TRY; the English screen converts to USD automatically.")}</p>
  <form id="ekForm" class="ek-form"><input id="ekAd" placeholder="${L("Ürün adı (örn. Ayran)", "Item name (e.g. Cola)")}" maxlength="40" required><input id="ekAdEn" placeholder="${L("İngilizce adı (isteğe bağlı)", "Turkish name (optional)")}" maxlength="40"><input id="ekFiyat" type="number" min="0" step="0.5" placeholder="₺" required><select id="ekKat">${KATLAR().map(([k, a]) => `<option value="${k}">${a}</option>`).join("")}</select><label class="btn ince">📷 ${L("Fotoğraf", "Photo")}<input id="ekFoto" type="file" accept="image/*" hidden></label><button class="btn">${L("Ekle", "Add")}</button></form>
  <table class="ek-tablo"><tbody>${l.length ? l.map((x) => `<tr data-ekid="${esc(x.id)}">${x.foto || x.gorsel ? `<td><img class="mini" src="${yeniResimUrl(isletme, x)}" alt=""></td>` : "<td></td>"}<td><b>${esc(EN ? x.ad.en : x.ad.tr)}</b><small>${(KATLAR().find((k) => k[0] === x.kat) || ["", ""])[1]}</small></td><td><input type="number" min="0" step="0.5" value="${x.fiyat}" data-ekfiyat="${esc(x.id)}"> ₺</td><td><label><input type="checkbox" data-ektukendi="${esc(x.id)}" ${(menu.tukendi || []).includes(x.id) ? "checked" : ""}> ${L("Tükendi", "Sold out")}</label></td><td><button class="btn ince red" data-eksil="${esc(x.id)}">${L("Sil", "Delete")}</button></td></tr>`).join("") : `<tr><td class="bos">${L("Henüz ek ürün yok", "No extra items yet")}</td></tr>`}</tbody></table></div>`;
  el.querySelector("#ekForm").onsubmit = async (e) => {
    e.preventDefault(); const ad = el.querySelector("#ekAd").value.trim(); if (ad.length < 2) return;
    const id = "u-" + Date.now().toString(36), dosya = el.querySelector("#ekFoto").files[0];
    const x = { id, ad: EN ? { tr: el.querySelector("#ekAdEn").value.trim() || ad, en: ad } : { tr: ad, en: el.querySelector("#ekAdEn").value.trim() || ad }, fiyat: Math.max(0, +el.querySelector("#ekFiyat").value || 0), kat: el.querySelector("#ekKat").value, foto: false, surum: 1 };
    if (dosya) { try { const r = await fotoIsle(dosya, { temizle: false }); if (VERI_MODU === "bulut") await VERI.resimYukle(isletme, id, r.dataUrl); else x.yerelResim = r.dataUrl; x.foto = true; } catch { toast(L("Fotoğraf yüklenemedi, ürün fotoğrafsız eklendi.", "Photo upload failed; item added without photo."), true); } }
    menu.ekUrun = [...(menu.ekUrun || []), x]; menuKaydet(); cizEkUrun();
  };
  el.querySelectorAll("[data-ekfiyat]").forEach((i) => (i.onchange = () => { const x = (menu.ekUrun || []).find((y) => y.id === i.dataset.ekfiyat); if (x) { x.fiyat = Math.max(0, +i.value || 0); menuKaydet(); } }));
  el.querySelectorAll("[data-ektukendi]").forEach((i) => (i.onchange = () => { const t = new Set(menu.tukendi || []); i.checked ? t.add(i.dataset.ektukendi) : t.delete(i.dataset.ektukendi); menu.tukendi = [...t]; menuKaydet(); }));
  el.querySelectorAll("[data-eksil]").forEach((b) => (b.onclick = async () => { const id = b.dataset.eksil; menu.ekUrun = (menu.ekUrun || []).filter((y) => y.id !== id); menuKaydet(); try { await VERI.resimSil(isletme, id); } catch {} cizEkUrun(); }));
}

// ---------------- geçmiş ve rapor ----------------
let gecmisGun = 30, gecmisSecili = null;
async function cizGecmis() {
  const el = kok.querySelector("#icerik"); el.innerHTML = `<p class="alt">${L("Yükleniyor…", "Loading…")}</p>`;
  let l = []; try { l = await VERI.gecmis(isletme, gecmisGun); } catch { el.innerHTML = `<p class="alt">${L("Geçmiş alınamadı, tekrar dene.", "Could not load history, try again.")}</p>`; return; }
  l = l.filter((s) => s.durum !== "red");
  const gunKey = (z) => new Date(z).toLocaleDateString("sv-SE"), gunler = {};
  for (const s of l) { const k = gunKey(s.zaman); (gunler[k] ||= { n: 0, ciro: {}, siparis: [] }); gunler[k].n++; const pb = s.para || "TRY"; gunler[k].ciro[pb] = (gunler[k].ciro[pb] || 0) + (+s.toplam || 0); gunler[k].siparis.push(s); }
  const ciroYaz = (c) => Object.entries(c).map(([pb, v]) => para(v, pb)).join(" + ") || "—";
  const top = { n: l.length, ciro: {} }; for (const s of l) top.ciro[s.para || "TRY"] = (top.ciro[s.para || "TRY"] || 0) + (+s.toplam || 0);
  const say = {}; for (const s of l) for (const r of s.satirlar || []) if (r.tip !== "cik") say[r.ad] = (say[r.ad] || 0) + (r.adet || 1);
  const enCok = Object.entries(say).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const keys = Object.keys(gunler).sort().reverse();
  el.innerHTML = `<div class="gecmis"><div class="g-ust"><label>${L("Dönem", "Period")} <select id="gGun">${[7, 30, 90, 180].map((g) => `<option value="${g}" ${g === gecmisGun ? "selected" : ""}>${L("Son " + g + " gün", "Last " + g + " days")}</option>`).join("")}</select></label><button class="btn ince" id="gCsv">⬇ ${L("Excel (CSV) indir", "Download CSV")}</button></div>
  <div class="g-ozet"><div><small>${L("Sipariş", "Orders")}</small><b>${top.n}</b></div><div><small>${L("Ciro", "Revenue")}</small><b>${ciroYaz(top.ciro)}</b></div><div><small>${L("En çok eklenen", "Most added")}</small><b>${enCok.map(([a, n]) => esc(a) + " ×" + n).join(", ") || "—"}</b></div></div>
  <table class="g-tablo"><thead><tr><th>${L("Gün", "Day")}</th><th>${L("Sipariş", "Orders")}</th><th>${L("Ciro", "Revenue")}</th></tr></thead><tbody>${keys.length ? keys.map((k) => `<tr data-gun="${k}" class="${k === gecmisSecili ? "secili" : ""}"><td>${new Date(k).toLocaleDateString(LOC(), { weekday: "short", day: "numeric", month: "short" })}</td><td>${gunler[k].n}</td><td>${ciroYaz(gunler[k].ciro)}</td></tr>${k === gecmisSecili ? `<tr class="g-detay"><td colspan="3">${gunler[k].siparis.map((s) => `<div>${saat(s.zaman)} · ${L("Masa", "Table")} ${esc(s.masa)} · ${esc(s.urun)} · ${para(s.toplam, s.para || "TRY")}${s.puan ? " · " + "★".repeat(s.puan) : ""}</div>`).join("")}</td></tr>` : ""}`).join("") : `<tr><td colspan="3" class="bos">${L("Bu dönemde sipariş yok", "No orders in this period")}</td></tr>`}</tbody></table>
  <p class="alt">${L("Müşteri adı ve not 24 saat sonra silinir; sipariş içeriği ve tutar rapor için 180 gün saklanır.", "Guest name and note are deleted after 24 hours; order contents and totals are kept for 180 days for reports.")}</p>
  <label class="g-oto"><input type="checkbox" id="otoFis" ${otoFis() ? "checked" : ""}> ${L("Yeni siparişte mutfak fişini otomatik yazdır (bu cihaz)", "Auto-print kitchen ticket on new orders (this device)")}</label></div>`;
  el.querySelector("#gGun").onchange = (e) => { gecmisGun = +e.target.value; gecmisSecili = null; cizGecmis(); };
  el.querySelectorAll("[data-gun]").forEach((tr) => (tr.onclick = () => { gecmisSecili = gecmisSecili === tr.dataset.gun ? null : tr.dataset.gun; cizGecmis(); }));
  el.querySelector("#otoFis").onchange = (e) => { try { localStorage.setItem("eld3d:otoFis:" + isletme, e.target.checked ? "1" : "0"); } catch {} };
  el.querySelector("#gCsv").onclick = () => {
    const sat = [["tarih", "saat", "siparis_no", "masa", "urun", "icerik", "tutar", "para", "puan"]];
    for (const s of l) { const t = new Date(s.zaman); sat.push([t.toLocaleDateString("sv-SE"), t.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }), s.id, s.masa, s.urun, (s.satirlar || []).map((r) => (r.tip === "cik" ? "-" : "+") + r.ad + (r.adet > 1 ? " x" + r.adet : "")).join(" | "), String(s.toplam).replace(".", ","), s.para || "TRY", s.puan || ""]); }
    const csv = "\ufeff" + sat.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\r\n");
    const a2 = document.createElement("a"); a2.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a2.download = `siparisler-${isletme}-${new Date().toLocaleDateString("sv-SE")}.csv`; a2.click(); setTimeout(() => URL.revokeObjectURL(a2.href), 2000);
  };
}

// ---------------- kullanım kılavuzu ----------------
function cizKilavuz() {
  if (EN) return cizKilavuzEN();
  const dilim = urun.gorunum === "dilim";
  const adim = (n, b, ic) => `<li><span class="no">${n}</span><div><h3>${b}</h3>${ic}</div></li>`;
  kok.querySelector("#icerik").innerHTML = `<div class="kilavuz"><h2>Yönetici paneli kullanım kılavuzu</h2><p class="alt">Adım adım, bilgisayar tarayıcısına göre anlatıldı. Telefonda da aynı düğmeler var.</p><ol class="adimlar-k">
  ${adim(1, "Giriş", `<p>İlk kez: giriş ekranında <b>Yönetici oluştur</b>'u seç, bir kullanıcı adı ve EL Digital'in verdiği <b>işletme kodunu</b> yaz. Panel açılır.</p><p>Bu bilgisayar bundan sonra seni hatırlar; paneli açtıkça kod bir daha sorulmaz. Başka bir bilgisayarda ya da telefonda kullanıcı adı ve işletme koduyla <b>Giriş</b> yap.</p><p>Kodu çalışanlarla paylaşabilirsin; her çalışan kendi kullanıcı adını oluşturur. Ortak kasa bilgisayarında işin bitince <b>Çıkış</b>'a basmak istersen basabilirsin.</p>`)}
  ${adim(2, "Siparişler", `<p>Yeni sipariş <b>Yeni</b> sütununa düşer. Bilgisayarın sesi için sağ üstten <b>Sesi aç</b>'a bir kez bas. Sırasıyla <b>Hazırla</b>, <b>Hazır</b>, <b>Servis edildi</b>'ye bas; müşteri telefonunda durumu anında görür. Yapılamayacak siparişi <b>Reddet</b>.</p>`)}
  ${adim(3, "Fiyat, ad, tükendi, gizle", `<p><b>Menü ve malzemeler</b> sekmesinde fiyatı ya da görünen adı değiştir. Ayrı bir kaydet düğmesi yok, kendiliğinden kaydedilir. Biten malzemeye <b>Tükendi</b>, artık satmadığına <b>Menüden gizle</b> işareti koy. Müşteri ekranı birkaç saniyede güncellenir.</p>`)}
  ${adim(4, "Yeni malzemenin fotoğrafını hazırla (Gemini, ücretsiz)", `<p>gemini.google.com'u aç, şu komutu yaz (köşeli parantezi kendi malzemenle değiştir):</p>
    <pre class="komut" id="kmt">${dilim ? "Tek parça [malzeme adı], tam üstten görünüm, gerçekçi yemek fotoğrafı, düz ve tek renk #0040FF mavi arka plan, gölge yok, malzeme kadrajın ortasında, kenarlar net, kare görsel" : "Tek bir [malzeme adı] katmanı, burgerin içine konacak şekilde, yandan hafif üstten görünüm, gerçekçi yemek fotoğrafı, düz ve tek renk #0040FF mavi arka plan, gölge yok, malzemenin tamamı kadrajda, kenarlar net, yatay görsel"}</pre>
    <button class="btn ince" id="kmtKopya">Komutu kopyala</button><p>Çıkan görselin üstüne gelip indir düğmesine bas. Zemin düz mavi olmalı. Malzemenin kendisi maviyse (ör. yaban mersini) bize yaz.</p>`)}
  ${adim(5, "Yeni malzemeyi ekle", `<p><b>Yeni malzeme</b> sekmesinde fotoğrafı seç, <b>Önizleme</b>'de mavi zeminin silindiğini gör. Adını, fiyatını ve en fazla kaç adet eklenebileceğini yaz${dilim ? "" : ", üründe hangi malzemenin üstüne oturacağını seç"}. <b>Menüye ekle</b>'ye bas; müşteri ekranında Ekstralar listesine düşer. Yanlış eklediysen <b>Menü ve malzemeler</b>'de <b>Sil</b>.</p>`)}
  ${adim(6, "Google yorum bağlantısı", `<p>İşletmenin Google hesabıyla Google'da işletmenin adını arat. Çıkan işletme kartında <b>Yorum iste</b> düğmesine bas ve çıkan bağlantıyı kopyala. <b>Menü ve malzemeler</b> sekmesinin en altındaki kutuya yapıştırıp <b>Kaydet</b>'e bas.</p><p>Müşteri değerlendirmesini gönderince yorumu kopyalanır ve bu sayfa açılır; yıldızı seçip yapıştırması yeter. Google kuralları gereği bu düğme herkese gösterilir, yalnız iyi puan verene gösterilemez.</p>`)}
  ${adim(7, "Değerlendirmeler ve masa QR", `<p><b>Değerlendirmeler</b>'de müşterinin adı, yıldızı ve notu görünür (30 gün saklanır). <b>Masa QR</b>'da masa sayısını yaz, <b>Yazdır</b>'a bas, kesip masalara koy.</p>`)}
  ${adim(8, "Siparişleri durdur, konum ve QR güvenliği", `<p><b>Menü ve malzemeler</b> sekmesinin altında: kapalıyken ya da çok yoğunken <b>Siparişleri durdur</b>'u işaretleyin. Restoranın içindeyken <b>Şu anki konumu kaydet</b>'e basarsanız dışarıdan gelen siparişler 📍 ile işaretlenir; isterseniz reddedilir. Masa QR'larını her zaman <b>Masa QR</b> sekmesinden yazdırın: her QR gizli bir kod taşır, kodu tutmayan sipariş "QR doğrulanmadı" diye işaretlenir.</p>`)}
  </ol><p class="alt">Takıldığın yerde WhatsApp 0541 147 97 71 · EL Digital Design</p></div>`;
  kok.querySelector("#kmtKopya").onclick = async () => { try { await navigator.clipboard.writeText(kok.querySelector("#kmt").textContent); toast("Komut kopyalandı"); } catch { toast("Kopyalanamadı; komutu seçip kopyala.", true); } };
}

function cizKilavuzEN() {
  const dilim = urun.gorunum === "dilim";
  const adim = (n, b, ic) => `<li><span class="no">${n}</span><div><h3>${b}</h3>${ic}</div></li>`;
  kok.querySelector("#icerik").innerHTML = `<div class="kilavuz"><h2>Admin panel user guide</h2><p class="alt">Step by step, written for a desktop browser. The same buttons are on the phone.</p><ol class="adimlar-k">
  ${adim(1, "Sign-in", `<p>First time: choose <b>Create admin</b> on the sign-in screen and enter a username and the <b>business code</b> from EL Digital. The panel opens.</p><p>This computer remembers you from then on; the code is not asked again while you keep using the panel. On another computer or phone, <b>Sign in</b> with your username and the business code.</p><p>You can share the code with staff; each person creates their own username. On a shared counter computer you can press <b>Sign out</b> when you finish.</p>`)}
  ${adim(2, "Orders", `<p>A new order lands in the <b>New</b> column. Press <b>Turn sound on</b> at the top right once for the computer's sound alert. Then press <b>Prepare</b>, <b>Ready</b> and <b>Served</b> in turn; the guest sees the status on their phone at once. <b>Reject</b> an order you cannot make.</p>`)}
  ${adim(3, "Price, name, sold out, hide", `<p>On the <b>Menu &amp; ingredients</b> tab, change a price or the display name. There is no save button; it saves itself. Tick <b>Sold out</b> for an ingredient that ran out and <b>Hide from menu</b> for one you no longer sell. The customer screen updates in a few seconds.</p>`)}
  ${adim(4, "Prepare the photo of a new ingredient (Gemini, free)", `<p>Open gemini.google.com and type this prompt (replace the brackets with your ingredient):</p>
    <pre class="komut" id="kmt">${dilim ? "A single [ingredient name], straight top-down view, realistic food photo, flat solid #0040FF blue background, no shadow, ingredient centered, sharp edges, square image" : "A single layer of [ingredient name], ready to go inside a burger, side view slightly from above, realistic food photo, flat solid #0040FF blue background, no shadow, whole ingredient in frame, sharp edges, landscape image"}</pre>
    <button class="btn ince" id="kmtKopya">Copy the prompt</button><p>Hover over the image and press the download button. The background must be flat blue. If the ingredient itself is blue (e.g. blueberries), message us.</p>`)}
  ${adim(5, "Add the new ingredient", `<p>On the <b>New ingredient</b> tab, pick the photo and check in <b>Preview</b> that the blue background is gone. Type its name, price and the max quantity${dilim ? "" : ", and choose which ingredient it should sit on"}. Press <b>Add to menu</b>; it appears in the Extras list on the customer screen. Added it by mistake? Use <b>Delete</b> on <b>Menu &amp; ingredients</b>.</p>`)}
  ${adim(6, "Google review link", `<p>Signed in with the business's Google account, search Google for the business name. On the business card, press <b>Ask for reviews</b> and copy the link. Paste it into the box at the bottom of the <b>Menu &amp; ingredients</b> tab and press <b>Save</b>.</p><p>After a guest sends a review, their text is copied and this page opens; they just pick the stars and paste. Google's rules require this button to be shown to everyone, not only to guests who gave a good rating.</p>`)}
  ${adim(7, "Reviews and table QR", `<p><b>Reviews</b> shows the guest's name, stars and note (kept for 30 days). On <b>Table QR</b>, type the number of tables, press <b>Print</b>, cut them out and put them on the tables.</p>`)}
  ${adim(8, "Pause orders, location and QR security", `<p>At the bottom of the <b>Menu &amp; ingredients</b> tab: tick <b>Pause orders</b> when you're closed or too busy. Press <b>Save current location</b> while inside the restaurant and orders from outside are flagged with 📍; you can also reject them. Always print table QR codes from the <b>Table QR</b> tab: each one carries a secret code, and an order without the right code is flagged "QR not verified".</p>`)}
  </ol><p class="alt">Stuck somewhere? Email eldigitaldesign.studio@outlook.com · EL Digital Design</p></div>`;
  kok.querySelector("#kmtKopya").onclick = async () => { try { await navigator.clipboard.writeText(kok.querySelector("#kmt").textContent); toast("Prompt copied"); } catch { toast("Could not copy; select the prompt and copy it.", true); } };
}

// ---------------- akış ----------------
function ciz() { if (sekme !== "siparis") sonSiparisImza = ""; ({ siparis: cizSiparis, menu: cizMenu, yeni: cizYeni, puan: cizPuan, qr: cizQR, kilavuz: cizKilavuz, ekurun: cizEkUrun, gecmis: cizGecmis })[sekme](); kok.querySelectorAll("[data-sekme]").forEach((b) => b.setAttribute("aria-selected", b.dataset.sekme === sekme)); cizOzet(); }

let puanZ = 0;
async function yenile() {
  try { liste = await VERI.liste(isletme); } catch { return; }
  if (Date.now() - puanZ > 15000) { try { puanlar = await VERI.puanlar(isletme); puanZ = Date.now(); } catch {} }
  if (sekme !== "menu" && sekme !== "yeni" && sekme !== "ekurun") menu = menuDoldur(await VERI.menuOku(isletme)); // düzenlerken yazılanın üstüne yazma
  const yeniler = liste.filter((s) => s.durum === "yeni");
  if (oncekiIdler) { const gelen = yeniler.filter((s) => !oncekiIdler.has(s.id)); if (gelen.length) { bip(); if (otoFis()) gelen.forEach((s, i) => setTimeout(() => fisYazdir(s), i * 1500)); } }
  oncekiIdler = new Set(liste.map((s) => s.id)); baslikUyar(yeniler.length);
  populerYayinla(); cizOzet();
  if (sekme === "siparis" || sekme === "puan") ciz();
}

let sureZ = null;
async function basla() {
  iskelet(); menu = menuDoldur(await VERI.menuOku(isletme)); ciz(); puanZ = 0; yenile();
  dinleDur?.(); dinleDur = VERI.dinle(isletme, yenile);
  kok.onclick = async (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.sekme) { if (b.dataset.sekme !== sekme && (sekme === "menu" || sekme === "yeni" || sekme === "ekurun")) menu = menuDoldur(await VERI.menuOku(isletme)); sekme = b.dataset.sekme; ciz(); }
    else if (b.dataset.fis) { const s = liste.find((x) => x.id === b.dataset.fis); if (s) fisYazdir(s); }
    else if (b.dataset.durum) { const id = b.closest("[data-siparis]").dataset.siparis; try { await VERI.durum(isletme, id, b.dataset.durum); } catch {} yenile(); }
    else if (b.id === "ses") { sesAcik = !sesAcik; b.setAttribute("aria-pressed", sesAcik); b.textContent = sesYazi(); if (sesAcik) bip(); }
    else if (b.id === "dilBtn") { dilDegistir(); iskelet(); ciz(); }
    else if (b.id === "cikis") { dinleDur?.(); dinleDur = null; baslikUyar(0); if (VERI_MODU === "bulut") { await YONETIM.istek("cikis", {}); ben = { giris: false, google: ben?.google }; girisEkrani(ben.google); } else { try { sessionStorage.removeItem("eld3d:panel"); } catch {} demoGiris(); } }
  };
  clearInterval(sureZ); sureZ = setInterval(() => { if (sekme === "siparis" && kok.querySelector(".kolonlar")) cizSiparis(); }, 30000); // "x dk" süreleri
}
addEventListener("eld:yetkisiz", () => { dinleDur?.(); dinleDur = null; girisEkrani(ben?.google, "giris", L("Oturum kapandı, yeniden giriş yap.", "Session ended, sign in again.")); });

// yerel demo (bulut kapalıyken): tek şifre "demo"
function demoGiris() {
  kok.innerHTML = `<div class="giris"><div class="g-kart"><b class="logo">EL Digital · ${L("3D Sipariş", "3D Ordering")}</b> ${dilDugme()}<h1>${L("Yönetici paneli", "Admin panel")}</h1><label>${L("İşletme", "Business")}<select id="girisIsl">${isletme.includes("-") ? `<option value="${esc(isletme)}" selected>${esc(isletme)}</option>` : ""}${Object.values(URUNLER).map((u) => `<option value="${u.id}" ${u.id === isletme ? "selected" : ""}>${u.marka}</option>`).join("")}</select></label>
  <label>${L("Demo şifresi", "Demo password")}<input id="girisSifre" type="password" placeholder="demo"></label><p class="hata" id="girisHata" role="alert"></p><button class="btn" id="girisBtn">${L("Giriş", "Sign in")}</button><p class="kucuk">${L("Demo modu: siparişler bu bilgisayardaki sekmeler arasında görünür.", "Demo mode: orders show across the tabs on this computer.")}</p></div></div>`;
  kok.querySelector("#dilBtn").onclick = () => { dilDegistir(); demoGiris(); };
  kok.querySelector("#girisBtn").onclick = () => { if (kok.querySelector("#girisSifre").value !== "demo") { kok.querySelector("#girisHata").textContent = L("Şifre yanlış.", "Wrong password."); return; } isletme = kok.querySelector("#girisIsl").value; urun = URUNLER[sablon(isletme)]; try { sessionStorage.setItem("eld3d:panel", "demo"); } catch {} basla(); };
}

// Adresteki işletme (?i=) açık oturumun işletmesinden farklıysa eski oturumu kapat, istenen işletmeye giriş iste (sahip, 6 Ara 2026: burger oturumu Tantunİstan panelini burgere çeviriyordu).
const istenen = ISL_RE.test(q.get("i") || "") ? q.get("i") : "";
if (VERI_MODU === "bulut") YONETIM.ben().then(async (b) => { ben = b;
  if (b.giris && istenen && b.isletme !== istenen) { try { await YONETIM.istek("cikis", {}); } catch {} ben = { giris: false, google: b.google }; isletme = istenen; urun = URUNLER[sablon(isletme)]; return girisEkrani(b.google, "giris", L("Bu tarayıcıda başka bir işletmenin oturumu açıktı, kapatıldı. Bu işletme için giriş yap.", "Another business was signed in on this browser; it was signed out. Sign in for this business.")); }
  if (b.giris) { isletme = b.isletme; urun = URUNLER[sablon(isletme)]; history.replaceState(null, "", "?i=" + isletme + (EN ? "&dil=en" : "")); basla(); } else girisEkrani(b.google); });
else if (sessionStorage.getItem("eld3d:panel") === "demo") basla();
else demoGiris();
