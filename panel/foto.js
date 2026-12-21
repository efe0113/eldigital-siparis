// EL Digital 3D Sipariş · yeni malzeme fotoğrafı: tarayıcıda mavi arka plan temizleme, kırpma, küçültme, webp.
// Hiçbir yere gönderilmeden bu bilgisayarda işlenir; sonuç yönetici kaydedince işletmenin veritabanına gider.
// Mavi zemin (#0040FF) kenarlardan taşan bölge olarak silinir; yiyecekte doğal olmayan koyu mavi pikseller de silinir; mavi saçak giderilir.

const maviMi = (r, g, b) => b > 90 && b > r * 1.45 + 12 && b > g * 1.2 + 12;
const cokMavi = (r, g, b) => b > 120 && b > r * 2.2 + 20 && b > g * 1.7 + 20;

export async function fotoIsle(dosya, { temizle = true } = {}) {
  if (!/^image\/(png|jpe?g|webp)$/.test(dosya.type)) throw new Error("tur");
  if (dosya.size > 15 * 1024 * 1024) throw new Error("buyuk");
  const img = await createImageBitmap(dosya);
  const k = Math.min(1, 1100 / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * k)), h = Math.max(1, Math.round(img.height * k));
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h);
  const veri = x.getImageData(0, 0, w, h), p = veri.data;
  // zaten saydam arka planlı mı? (köşeler saydam)
  const koseSaydam = [0, w - 1, (h - 1) * w, h * w - 1].every((i) => p[i * 4 + 3] < 16);
  if (temizle && !koseSaydam) {
    const zemin = new Uint8Array(w * h), kuyruk = new Int32Array(w * h); let bas = 0, son = 0;
    const it = (i) => { if (zemin[i]) return; const o = i * 4; if (maviMi(p[o], p[o + 1], p[o + 2])) { zemin[i] = 1; kuyruk[son++] = i; } };
    for (let i = 0; i < w; i++) { it(i); it((h - 1) * w + i); }
    for (let j = 0; j < h; j++) { it(j * w); it(j * w + w - 1); }
    while (bas < son) { const i = kuyruk[bas++], cx = i % w; if (cx > 0) it(i - 1); if (cx < w - 1) it(i + 1); if (i >= w) it(i - w); if (i < w * (h - 1)) it(i + w); }
    for (let i = 0; i < w * h; i++) { const o = i * 4; if (!zemin[i] && cokMavi(p[o], p[o + 1], p[o + 2])) zemin[i] = 1; }
    for (let i = 0; i < w * h; i++) {
      const o = i * 4;
      if (zemin[i]) { p[o + 3] = 0; continue; }
      const cx = i % w, kenar = (cx > 0 && zemin[i - 1]) || (cx < w - 1 && zemin[i + 1]) || (i >= w && zemin[i - w]) || (i < w * (h - 1) && zemin[i + w]);
      const mx = Math.max(p[o], p[o + 1]);
      if (p[o + 2] > mx) p[o + 2] = kenar ? mx : Math.round(mx + (p[o + 2] - mx) * 0.35); // mavi saçak
      if (kenar) p[o + 3] = Math.min(p[o + 3], 170);
    }
    x.putImageData(veri, 0, 0);
  }
  // görünür kısma kırp
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (p[(j * w + i) * 4 + 3] > 24) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  if (x1 < 0 || (x1 - x0) < 20 || (y1 - y0) < 8) throw new Error("bos");
  const pay = 4; x0 = Math.max(0, x0 - pay); y0 = Math.max(0, y0 - pay); x1 = Math.min(w - 1, x1 + pay); y1 = Math.min(h - 1, y1 + pay);
  const kw = x1 - x0 + 1, kh = y1 - y0 + 1, olcek = Math.min(1, 720 / kw);
  const c2 = document.createElement("canvas"); c2.width = Math.round(kw * olcek); c2.height = Math.round(kh * olcek);
  const x2 = c2.getContext("2d"); x2.imageSmoothingQuality = "high"; x2.drawImage(c, x0, y0, kw, kh, 0, 0, c2.width, c2.height);
  let kalite = 0.86, dataUrl = c2.toDataURL("image/webp", kalite);
  while (dataUrl.length > 600000 && kalite > 0.5) { kalite -= 0.12; dataUrl = c2.toDataURL("image/webp", kalite); }
  if (!dataUrl.startsWith("data:image/webp")) throw new Error("webp");
  if (dataUrl.length > 650000) throw new Error("buyuk");
  return { dataUrl, oran: Math.round((c2.height / c2.width) * 1000) / 1000, kb: Math.round((dataUrl.length * 0.75) / 1024) };
}
