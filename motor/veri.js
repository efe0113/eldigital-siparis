// EL Digital 3D Sipariş · veri katmanı (tak-çıkar).
// yerel: aynı cihazda sekmeler arası anında (localStorage + BroadcastChannel). Demo ve video için.
// bulut: Cloudflare Pages Functions + D1 (ücretsiz). /api/* uçları; 3 saniyede bir yenilenir. Etkinleştirme: <meta name="eld-veri" content="bulut">
// Kişisel veri: ad soyad yalnız sipariş içinde; 24 saatten eski siparişler silinir.

const GUN = 24 * 3600 * 1000;
const mod = document.querySelector('meta[name="eld-veri"]')?.content === "bulut" ? "bulut" : "yerel";
const kanal = "BroadcastChannel" in window ? new BroadcastChannel("eld3d") : null;
const anahtar = (isletme, tur) => `eld3d:${tur}:${isletme}`;
const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const duyur = (isletme) => kanal && kanal.postMessage({ isletme, t: Date.now() });

function temizle(liste) { const s = Date.now() - GUN; return liste.filter((x) => x.zaman > s); }
const yeniId = () => Date.now().toString(36).slice(-5).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();

const YEREL = {
  async masaKodlari() { return { kapali: true, kodlar: {} }; }, // yerel demoda imza yok
  async gonder(isletme, siparis) {
    const l = temizle(oku(anahtar(isletme, "siparis"), []));
    const s = { ...siparis, id: yeniId(), zaman: Date.now(), durum: "yeni" };
    l.push(s); yaz(anahtar(isletme, "siparis"), l); duyur(isletme); return s;
  },
  async liste(isletme) { const ham = oku(anahtar(isletme, "siparis"), []); const l = temizle(ham); if (l.length !== ham.length) yaz(anahtar(isletme, "siparis"), l); return l; },
  async durum(isletme, id, durum) {
    const l = oku(anahtar(isletme, "siparis"), []); const s = l.find((x) => x.id === id); if (s) { s.durum = durum; s[durum + "Zaman"] = Date.now(); }
    yaz(anahtar(isletme, "siparis"), l); duyur(isletme);
  },
  async puan(isletme, id, puan, yorum, isim) {
    const l = oku(anahtar(isletme, "siparis"), []); const s = l.find((x) => x.id === id); if (s) { s.puan = Math.max(1, Math.min(5, puan)); s.yorum = yorum; s.puanAd = isim; }
    yaz(anahtar(isletme, "siparis"), l); duyur(isletme);
  },
  async menuOku(isletme) { return oku(anahtar(isletme, "menu"), { fiyat: {}, tukendi: [] }); },
  async menuYaz(isletme, m) { yaz(anahtar(isletme, "menu"), m); duyur(isletme); },
  async resimYukle() {}, async resimSil() {},
  async gecmis(isletme) { return this.liste(isletme); },
  async puanlar(isletme) { return (await this.liste(isletme)).filter((x) => x.puan).map((x) => ({ id: x.id, zaman: x.zaman, puan: x.puan, yorum: x.yorum, ad: x.puanAd, masa: x.masa })); },
  dinle(isletme, cb) {
    const tetik = () => cb();
    if (kanal) kanal.addEventListener("message", (e) => { if (e.data?.isletme === isletme) tetik(); });
    addEventListener("storage", (e) => { if (e.key && e.key.endsWith(":" + isletme)) tetik(); });
    const z = setInterval(tetik, 5000); return () => clearInterval(z);
  },
};

// panel istekleri oturum çereziyle gider (aynı site); 401 gelirse panel giriş ekranına döner
const panelFetch = async (yol, secenek = {}) => { const r = await fetch(yol, { credentials: "same-origin", ...secenek }); if (r.status === 401) { dispatchEvent(new Event("eld:yetkisiz")); throw new Error("yetki"); } return r; };
const jsonPost = (veri) => ({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(veri) });
const BULUT = {
  async gonder(isletme, siparis) { const r = await fetch(`/eldigital-siparis/api/siparis?i=${isletme}`, jsonPost(siparis)); if (!r.ok) { let h = ""; try { h = (await r.json()).hata || ""; } catch {} throw new Error(h || "gonderilemedi"); } return r.json(); },
  async masaKodlari(isletme, n) { return (await panelFetch(`/api/masa-kod?i=${isletme}&n=${n}`)).json(); },
  async liste(isletme) { return (await panelFetch(`/api/siparisler?i=${isletme}`)).json(); },
  async durum(isletme, id, durum) { await panelFetch(`/api/durum?i=${isletme}`, jsonPost({ id, durum })); },
  async puan(isletme, id, puan, yorum, isim) { await fetch(`/eldigital-siparis/api/puan?i=${isletme}`, jsonPost({ id, puan, yorum, isim })); },
  async menuOku(isletme) { const r = await fetch(`/eldigital-siparis/api/menu?i=${isletme}`, { cache: "no-store" }); return r.ok ? r.json() : { fiyat: {}, tukendi: [] }; },
  async menuYaz(isletme, m) { const r = await panelFetch(`/api/menu?i=${isletme}`, jsonPost(m)); if (!r.ok) throw new Error("kaydedilemedi"); },
  async resimYukle(isletme, id, dataUrl) { const r = await panelFetch(`/api/resim?i=${isletme}&id=${id}`, { method: "POST", headers: { "content-type": "text/plain" }, body: dataUrl }); if (!r.ok) throw new Error((await r.json().catch(() => ({}))).hata || "yuklenemedi"); },
  async puanlar(isletme) { return (await panelFetch(`/api/puanlar?i=${isletme}`)).json(); },
  async gecmis(isletme, gun) { return (await panelFetch(`/api/gecmis?i=${isletme}&gun=${gun}`)).json(); },
  async resimSil(isletme, id) { await panelFetch(`/api/resim?i=${isletme}&id=${id}`, { method: "DELETE" }); },
  dinle(isletme, cb) { const z = setInterval(cb, 3000); return () => clearInterval(z); },
};
// yeni malzeme fotoğrafının adresi (yerelde fotoğraf menüde data: olarak durur)
export const yeniResimUrl = (isletme, x) => (x.gorsel ? new URL("../" + x.gorsel, import.meta.url).href : x.yerelResim ? x.yerelResim : `/api/resim?i=${isletme}&id=${x.id}&v=${x.surum || 1}`);
// yönetici girişi uçları
export const YONETIM = {
  async ben() { const r = await fetch("/eldigital-siparis/api/yonetim/ben", { cache: "no-store" }); return r.ok ? r.json() : { giris: false, google: null }; },
  async istek(yol, veri) { const r = await fetch("/eldigital-siparis/api/yonetim/" + yol, jsonPost(veri)); return { ok: r.ok, durum: r.status, ...(await r.json().catch(() => ({}))) }; },
};

export const VERI = mod === "bulut" ? BULUT : YEREL;
export const VERI_MODU = mod;
// müşterinin kendi siparişini izlemesi (yerelde listeden, bulutta tek kayıt)
export async function siparisDurumu(isletme, id) {
  if (mod === "bulut") { const r = await fetch(`/eldigital-siparis/api/siparis?i=${isletme}&id=${id}`); return r.ok ? r.json() : null; }
  return (await YEREL.liste(isletme)).find((x) => x.id === id) || null;
}
