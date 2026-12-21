// EL Digital 3D Sipariş · kafe için kodla çizilen 3D bardak (7 Ara 2026). Resim dosyası yok: bardak, sıvılar, köpük,
// krema, sos, toz, buz, şurup Three.js ile çizilir. bardak.js / sahne.js ile aynı arayüz (kur, vur, ekranKonumu, tut*, donme*, birlestir, ayir).
// Kap türü: ekstralarda grup "kap" olan seçim (veri.kap) ya da çeşidin varsayılanı (urun.kap). Türk kahvesi ve çay kendi kabını zorlar (yer: "tek").
// Not: cam ve buz "transmission" yerine saydamlıkla çizilir; transmission kullanan bir nesne başka saydam nesneyi (camdaki çay, buz) göstermez.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const CARP = [0, 0.5, 1, 1.5, 2.1];
const EPS = 0.006;
// sıvılar: renk, pürüzlülük, saydamlık (o: opaklık)
const SIVI = {
  espresso: { c: "#2b1509", r: 0.18 }, sut: { c: "#f4eee3", r: 0.42 }, "sutlu-kahve": { c: "#c49b6e", r: 0.36 }, "yulaf-sutu": { c: "#ecdcbc", r: 0.42 },
  su: { c: "#4a200b", r: 0.08, o: 0.9 }, "cold-brew": { c: "#3b1606", r: 0.08, o: 0.92 }, matcha: { c: "#86ad4c", r: 0.4 }, cikolata: { c: "#4a2615", r: 0.28 },
  "beyaz-cikolata": { c: "#f0e1c2", r: 0.38 }, chai: { c: "#c3915c", r: 0.38 }, cay: { c: "#b3410c", r: 0.05, o: 0.78 }, "turk-kahvesi-fincan": { c: "#241309", r: 0.5 },
};
const SURUP = { "vanilya-surup": "#e9c46a", "karamel-surup": "#c27a1e", "findik-surup": "#9a5b2b" };
const SOS = { "karamel-sos": "#b8661c", "cikolata-sos": "#3a1c0d" };
const TOZ = { tarcin: "#8a4a1e", kakao: "#4a2716", "matcha-tozu": "#6f9a3a" };

// ---- kaplar: dış yarıçap profili [y, r], taban kalınlığı, duvar, malzeme ----
const KAP = {
  cam: { H: 3.0, tb: 0.24, w: 0.055, p: [[0, 0.76], [3.0, 0.95]], cam: true },
  karton: { H: 2.85, tb: 0.08, w: 0.025, p: [[0, 0.66], [2.85, 1.0]], kart: true, dudak: 0.045 },
  kupa: { H: 2.15, tb: 0.16, w: 0.085, p: [[0, 0.84], [0.15, 0.9], [1.9, 0.92], [2.15, 0.9]], seramik: "#efe5d6", kulp: [0.52, 0.11] },
  fincan: { H: 1.45, tb: 0.12, w: 0.06, p: [[0, 0.48], [0.25, 0.72], [0.7, 1.02], [1.2, 1.16], [1.45, 1.2]], seramik: "#f7f4ee", kulp: [0.36, 0.075], tabak: 1.85 },
  cay: { H: 2.25, tb: 0.26, w: 0.045, p: [[0, 0.56], [0.55, 0.66], [1.3, 0.47], [1.95, 0.6], [2.25, 0.68]], cam: true, tabak: 1.2, tabakRenk: "#f4f1ec" },
  turk: { H: 1.05, tb: 0.1, w: 0.05, p: [[0, 0.46], [0.2, 0.6], [1.05, 0.7]], seramik: "#fbfaf7", kulp: [0.27, 0.06], tabak: 1.3, yaldiz: true },
};
// çeşit içinden kap seçiminin ekstra kimliği -> kap
export const KAP_LISTE = ["cam", "karton", "fincan", "kupa"];

function profil(sp) { // dış yarıçap fonksiyonu (Catmull-Rom ile yumuşatılmış)
  const e = new THREE.SplineCurve(sp.p.map(([y, r]) => new THREE.Vector2(y, r))).getPoints(80);
  return (y) => { const Y = Math.max(0, Math.min(sp.H, y)); for (let i = 1; i < e.length; i++) if (e[i].x >= Y) { const a = e[i - 1], b = e[i], t = (Y - a.x) / (b.x - a.x || 1); return a.y + (b.y - a.y) * t; } return e[e.length - 1].y; };
}
const V2 = (x, y) => new THREE.Vector2(x, y);

// ---- dokular (tuval) ----
const dokuOnbellek = new Map();
function tuvalDoku(ad, ciz, n = 512) {
  if (dokuOnbellek.has(ad)) return dokuOnbellek.get(ad);
  const c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d"); ciz(x, n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; dokuOnbellek.set(ad, t); return t;
}
let tohum = 7; const rnd = () => ((tohum = (tohum * 16807) % 2147483647) / 2147483647);
const cremaDoku = () => tuvalDoku("crema", (x, n) => {
  const g = x.createRadialGradient(n / 2, n / 2, 10, n / 2, n / 2, n / 2); g.addColorStop(0, "#d79a58"); g.addColorStop(0.75, "#b06a2c"); g.addColorStop(1, "#6b3714");
  x.fillStyle = g; x.fillRect(0, 0, n, n); tohum = 11;
  for (let i = 0; i < 2600; i++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * n / 2; x.fillStyle = rnd() > 0.5 ? "rgba(70,30,8,.18)" : "rgba(240,190,120,.16)"; x.beginPath(); x.ellipse(n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r, 1 + rnd() * 3, 1 + rnd() * 1.5, a, 0, 7); x.fill(); }
});
// latte sanatı: zemin rengi üstünde süt köpüğünden lale/rozet
const sanatDoku = (zemin) => tuvalDoku("sanat" + zemin, (x, n) => {
  x.fillStyle = zemin; x.fillRect(0, 0, n, n);
  const g = x.createRadialGradient(n / 2, n / 2, n * 0.3, n / 2, n / 2, n / 2); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(60,25,8,.35)"); x.fillStyle = g; x.fillRect(0, 0, n, n);
  x.fillStyle = "#fbf6ee"; x.strokeStyle = "#fbf6ee"; x.lineCap = "round";
  const kalp = (cy, w, h) => { x.beginPath(); x.moveTo(n / 2, cy + h * 0.55); x.bezierCurveTo(n / 2 - w, cy + h * 0.1, n / 2 - w * 0.9, cy - h * 0.6, n / 2, cy - h * 0.25); x.bezierCurveTo(n / 2 + w * 0.9, cy - h * 0.6, n / 2 + w, cy + h * 0.1, n / 2, cy + h * 0.55); x.fill(); };
  kalp(n * 0.62, n * 0.26, n * 0.26); x.fillStyle = zemin; kalp(n * 0.6, n * 0.18, n * 0.17); x.fillStyle = "#fbf6ee"; kalp(n * 0.56, n * 0.14, n * 0.15); x.fillStyle = zemin; kalp(n * 0.545, n * 0.085, n * 0.09); x.fillStyle = "#fbf6ee"; kalp(n * 0.38, n * 0.1, n * 0.11);
  x.lineWidth = n * 0.012; x.beginPath(); x.moveTo(n / 2, n * 0.3); x.lineTo(n / 2, n * 0.8); x.stroke();
});
const kopukDoku = () => tuvalDoku("kopuk", (x, n) => {
  x.fillStyle = "#f8f3ea"; x.fillRect(0, 0, n, n); tohum = 5;
  for (let i = 0; i < 900; i++) { x.strokeStyle = `rgba(150,120,90,${0.05 + rnd() * 0.08})`; x.beginPath(); x.arc(rnd() * n, rnd() * n, 1 + rnd() * 4, 0, 7); x.stroke(); }
});
const turkDoku = (sutlu) => tuvalDoku("turk" + sutlu, (x, n) => {
  const g = x.createRadialGradient(n / 2, n / 2, 20, n / 2, n / 2, n / 2); g.addColorStop(0, sutlu ? "#a77a52" : "#7a5233"); g.addColorStop(0.8, sutlu ? "#8d6440" : "#5e3c22"); g.addColorStop(1, "#2e1a0c");
  x.fillStyle = g; x.fillRect(0, 0, n, n); tohum = 3;
  for (let i = 0; i < 1500; i++) { const a = rnd() * 7, r = Math.sqrt(rnd()) * n * 0.48; x.fillStyle = `rgba(${rnd() > 0.5 ? "230,200,160" : "40,20,8"},${0.08 + rnd() * 0.12})`; x.beginPath(); x.arc(n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r, 0.8 + rnd() * 2.6, 0, 7); x.fill(); }
});
// seramik sır dokusu: ana renk + ince benekler (el yapımı taş fincan görünümü)
const sirDoku = (renk) => tuvalDoku("sir" + renk, (x, n) => {
  x.fillStyle = renk; x.fillRect(0, 0, n, n); tohum = 17;
  for (let i = 0; i < 2600; i++) { const r = rnd() * 1.6 + 0.4; x.fillStyle = rnd() > 0.35 ? "rgba(45,28,16,.32)" : "rgba(255,248,236,.35)"; x.beginPath(); x.arc(rnd() * n, rnd() * n, r, 0, 7); x.fill(); }
  const g = x.createLinearGradient(0, 0, 0, n); g.addColorStop(0, "rgba(0,0,0,.10)"); g.addColorStop(0.5, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(255,255,255,.08)"); x.fillStyle = g; x.fillRect(0, 0, n, n);
});
const kilifDoku = (marka, renk = "#8a5a36") => tuvalDoku("kilif" + marka + renk, (x, n) => {
  x.fillStyle = renk; x.fillRect(0, 0, n * 2, n); tohum = 9;
  for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${rnd() > 0.5 ? "60,35,18" : "170,120,80"},.12)`; x.fillRect(rnd() * n, rnd() * n, 2, 1); }
  x.fillStyle = "#f4e6d2"; x.font = `700 ${n * 0.16}px Georgia, serif`; x.textAlign = "center"; x.textBaseline = "middle";
  x.save(); x.scale(0.5, 1); x.fillText(marka, n * 0.5, n * 0.5); x.fillText(marka, n * 1.5, n * 0.5); x.restore();
});

export function kupa3dKur(kap, urun) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  const mobil = matchMedia("(max-width: 860px), (pointer: coarse)").matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobil ? 1.5 : 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.domElement.className = "kupa3d"; kap.appendChild(renderer.domElement);
  const sahne = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer); sahne.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture; pmrem.dispose();
  const kamera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  sahne.add(new THREE.HemisphereLight(0xfff4e6, urun.tema?.acik ? 0xc9a07c : 0x2a1a10, urun.tema?.acik ? 0.9 : 0.5)); // açık temada alt yüzler (tabak kenarı) kararmasın
  const ana = new THREE.DirectionalLight(0xfff0dc, 2.4); ana.position.set(3, 7, 4); ana.castShadow = true;
  ana.shadow.mapSize.set(1024, 1024); Object.assign(ana.shadow.camera, { left: -3, right: 3, top: 4, bottom: -2 }); ana.shadow.bias = -0.0004; ana.shadow.radius = 6; sahne.add(ana);
  const arka = new THREE.DirectionalLight(urun.tema?.arkaIsik || urun.tema?.vurgu || 0xffb26b, 1.6); arka.position.set(-4, 3, -4); sahne.add(arka);
  const kontur = new THREE.DirectionalLight(0xdfeaff, 1.4); kontur.position.set(2.5, 4, -5); sahne.add(kontur);
  const zemin = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.ShadowMaterial({ opacity: 0.35 })); zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; sahne.add(zemin);

  const govde = new THREE.Group(); sahne.add(govde); // kap + katmanlar (dönen)
  const kapGrup = new THREE.Group(); govde.add(kapGrup);
  const katGrup = new THREE.Group(); govde.add(katGrup);
  const katlar = new Map(); // anahtar -> { grup, mats, merkezY, ... }
  let kapAnahtar = "", sp = null, rIc = null, sonListe = [], olcek = 1, ustY = 3, opakKap = false;
  let donus = -0.7, hedefDonus = 0, kirli = 30, surukluDonus = null, hover = null, tutulan = null, tutDuzlem = null, tutHedef = null, tutX = 0, tutSonX = 0, dolum = null;

  function boyut() { const w = kap.clientWidth || 1, h = kap.clientHeight || 1; renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); kirli = 30; }
  new ResizeObserver(boyut).observe(kap); boyut();

  const temizle = (o) => o.traverse((m) => { if (m.isMesh || m.isInstancedMesh) { m.geometry.dispose(); [].concat(m.material).forEach((x) => x.dispose()); } });
  // görünüm ayarı (isteğe bağlı): urun.kupaStil ya da window.__kupaStil = { seramik: { kupa: "#..." }, karton: "#...", kilif: "#...", toon: true }
  const ST = urun.kupaStil || (typeof window !== "undefined" && window.__kupaStil) || {};
  let toonGrad = null;
  if (ST.toon) { toonGrad = new THREE.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, THREE.RedFormat); toonGrad.minFilter = toonGrad.magFilter = THREE.NearestFilter; toonGrad.needsUpdate = true; }
  const TOON_ALAN = ["color", "map", "transparent", "opacity", "depthWrite", "side"];
  const fizik = (o) => ST.toon
    ? new THREE.MeshToonMaterial({ gradientMap: toonGrad, emissive: 0xffffff, emissiveIntensity: 0, ...Object.fromEntries(Object.entries(o).filter(([k]) => TOON_ALAN.includes(k))) })
    : new THREE.MeshPhysicalMaterial({ emissive: 0xffffff, emissiveIntensity: 0, ...o }); // emissive: üzerine gelince hafif vurgu

  // ---- kap ----
  function kapKur(tur) {
    while (kapGrup.children.length) { const c = kapGrup.children.pop(); temizle(c); }
    sp = KAP[tur]; const rO = profil(sp); rIc = (y) => rO(y) - sp.w; opakKap = !sp.cam;
    const pts = [V2(0, 0), V2(rO(0) * 0.96, 0), V2(rO(0), 0.03)];
    for (let i = 1; i <= 40; i++) { const y = (sp.H * i) / 40; pts.push(V2(rO(y), y)); }
    const dud = sp.dudak || sp.w * 0.5;
    for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; pts.push(V2(rO(sp.H) - sp.w / 2 + Math.cos(a) * sp.w / 2, sp.H + Math.sin(a) * dud)); }
    for (let i = 40; i >= 0; i--) { const y = sp.tb + ((sp.H - sp.tb) * i) / 40; pts.push(V2(rIc(y), y)); }
    pts.push(V2(0, sp.tb));
    const geo = new THREE.LatheGeometry(pts, 96);
    let mat;
    if (sp.cam) mat = fizik({ color: 0xffffff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.16, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide });
    else if (sp.kart) mat = fizik({ color: ST.karton || "#f3eee6", roughness: 0.82, sheen: 0.3, sheenColor: new THREE.Color("#ffffff") });
    else if (ST.sir && ST.seramik?.[tur]) mat = fizik({ map: sirDoku(ST.seramik[tur]), color: 0xffffff, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.3 });
    else mat = fizik({ color: ST.seramik?.[tur] || sp.seramik, roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.08 });
    const kup = new THREE.Mesh(geo, mat); kup.castShadow = !sp.cam; kup.receiveShadow = true; kup.renderOrder = 5; kapGrup.add(kup);
    if (sp.cam) { // kalın cam taban: hafif parlak disk
      const t = new THREE.Mesh(new THREE.CylinderGeometry(rIc(sp.tb) * 0.98, rO(0) * 0.95, sp.tb * 0.9, 64), fizik({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.22, clearcoat: 1, envMapIntensity: 2.5, depthWrite: false }));
      t.position.y = sp.tb * 0.47; t.renderOrder = 4; kapGrup.add(t);
    }
    if (sp.kart) { // kılıf
      const a = sp.H * 0.33, b = sp.H * 0.68, k = []; for (let i = 0; i <= 20; i++) { const y = a + ((b - a) * i) / 20; k.push(V2(rO(y) + 0.012, y)); }
      const doku = kilifDoku(urun.marka || "Kahve", ST.kilif); doku.wrapS = THREE.RepeatWrapping;
      const kl = new THREE.Mesh(new THREE.LatheGeometry(k, 96), fizik({ map: doku, roughness: 0.9 })); kl.castShadow = true; kapGrup.add(kl);
    }
    if (sp.kulp) { // kulp: yarım halka, kabın yanına
      const [R, tup] = sp.kulp, yM = sp.H * (tur === "kupa" ? 0.5 : 0.56);
      const k = new THREE.Mesh(new THREE.TorusGeometry(R, tup, 18, 48, Math.PI * 1.08), mat);
      k.rotation.z = -Math.PI / 2 - 0.04; k.position.set(rO(yM) - tup * 0.6, yM, 0); k.scale.set(1, tur === "fincan" || tur === "turk" ? 0.85 : 1.05, 1); k.castShadow = true; kapGrup.add(k);
    }
    if (sp.yaldiz) { const y = new THREE.Mesh(new THREE.TorusGeometry(rO(sp.H) - sp.w / 2, sp.w * 0.55, 10, 96), fizik({ color: "#c9a043", metalness: 1, roughness: 0.25 })); y.rotation.x = Math.PI / 2; y.position.y = sp.H + 0.005; kapGrup.add(y); }
    if (sp.tabak) { // tabak
      const R = sp.tabak, t = [V2(0, 0), V2(R * 0.42, 0), V2(R * 0.46, 0.035), V2(R * 0.5, 0.06), V2(R * 0.95, 0.13), V2(R, 0.16), V2(R * 0.97, 0.175), V2(R * 0.9, 0.15), V2(R * 0.5, 0.085), V2(0, 0.085)];
      const tb = new THREE.Mesh(new THREE.LatheGeometry(t, 96), fizik({ color: ST.tabak?.[tur] || sp.tabakRenk || ST.seramik?.[tur] || sp.seramik, roughness: 0.22, clearcoat: 0.9 })); tb.position.y = -0.085; tb.castShadow = true; tb.receiveShadow = true; kapGrup.add(tb);
      if (sp.yaldiz) { const y = new THREE.Mesh(new THREE.TorusGeometry(R * 0.985, 0.012, 8, 128), fizik({ color: "#c9a043", metalness: 1, roughness: 0.25 })); y.rotation.x = Math.PI / 2; y.position.y = 0.088 - 0.085 + 0.16 - 0.08; kapGrup.add(y); }
    }
    zemin.position.y = sp.tabak ? -0.086 : -0.001;
  }

  // ---- katman geometrileri ----
  function bant(ya, yb, kubbe = 0) { // iç profilde ya..yb arası katı sıvı (yerel y: 0..yb-ya)
    const p = [V2(0, 0)], n = 14;
    for (let i = 0; i <= n; i++) { const y = ya + ((yb - ya) * i) / n; p.push(V2(Math.max(0.01, rIc(y) - EPS), y - ya)); }
    if (kubbe > 0) { const r0 = rIc(yb) - EPS; for (let j = 1; j <= 8; j++) { const a = (j / 8) * Math.PI / 2; p.push(V2(Math.max(0, r0 * Math.cos(a)), yb - ya + kubbe * Math.sin(a))); } }
    else p.push(V2(0, yb - ya));
    return new THREE.LatheGeometry(p, 72);
  }
  function yuzey(r, kubbe, doku) { // üst yüzey diski (doku ile), kubbe kadar yükselen
    const g = new THREE.RingGeometry(0.0005, r, 72, 18); const pos = g.attributes.position; // iç halkalar: kubbe düzgün eğilsin (CircleGeometry yalnız merkez + kenar)
    for (let i = 0; i < pos.count; i++) { const d = Math.hypot(pos.getX(i), pos.getY(i)) / r; pos.setZ(i, kubbe * Math.sqrt(Math.max(0, 1 - d * d))); } // köpük kubbesiyle aynı (elips)
    g.computeVertexNormals(); const m = new THREE.Mesh(g, fizik({ map: doku, roughness: 0.55, transparent: false })); m.rotation.x = -Math.PI / 2; return m;
  }
  function sivMat(id, ek = {}) { const s = SIVI[id] || { c: "#b07a4a", r: 0.4 }; return fizik({ color: s.c, roughness: s.r, clearcoat: s.r < 0.2 ? 0.6 : 0.15, transparent: s.o != null, opacity: s.o ?? 1, ...ek }); }
  function kremaGeo(R0, h) {
    const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40; p.push(V2(Math.max(0.0001, R0 * Math.pow(1 - t, 0.78) * (1 + 0.09 * Math.sin(t * Math.PI * 3.3))), t * h)); }
    const g = new THREE.LatheGeometry(p, 120); const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i); const f = 1 + 0.075 * Math.cos(8 * Math.atan2(z, x) + y * 9); pos.setX(i, x * f); pos.setZ(i, z * f); }
    g.computeVertexNormals(); return g;
  }

  // ---- kur: listeden katmanları çiz ----
  const ozelIdler = new Set(["lokum", "limon", "acik", "koyu", "sutlu", "duble"]);
  function siniflandir(liste) {
    const deg = new Map(); let kapSec = null, boy = 1, tek = null; const ozel = new Set();
    for (const it of liste) { const v = it.veri || {};
      if (v.degistir) deg.set(v.degistir, v.resim || it.resimId);
      if (v.grup === "kap" && v.kap) kapSec = v.kap;
      if (v.grup === "boy") boy = v.id === "cok-buyuk" ? 1.14 : v.id === "buyuk" ? 1.07 : boy;
      if (v.yer === "tek") tek = v;
      if (ozelIdler.has(v.id)) ozel.add(v.id);
    }
    const sinif = []; // { it, tip, id }
    for (const it of liste) { const v = it.veri || {}; if (v.degistir || v.grup === "kap" || v.grup === "boy" || ozelIdler.has(v.id)) continue;
      const id = it.resimId, vid = v.id;
      if (it.tur === "sos") { if (SURUP[vid]) sinif.push({ it, tip: "dip", id: vid }); continue; }
      if (v.yer === "tek") { sinif.push({ it, tip: "sivi", id: vid, tek: true }); continue; }
      if (v.yer === "buz" || id === "buz") { sinif.push({ it, tip: "buz", id: "buz" }); continue; }
      if (v.yer === "ust") { const t = id === "sut-kopugu" ? "kopuk" : id === "krema" ? "krema" : SOS[id] ? "sos" : TOZ[id] ? "toz" : null; if (t) sinif.push({ it, tip: t, id }); continue; }
      const sid = SIVI[vid] && !v.resim ? vid : SIVI[id] ? id : vid === "su" ? "su" : null;
      if (sid) sinif.push({ it, tip: "sivi", id: deg.get(vid) || deg.get(sid) || sid });
    }
    const tur = tek ? (tek.id === "cay" ? "cay" : "turk") : kapSec || urun.kap || "cam";
    return { sinif, tur, boy: boy * (ozel.has("duble") ? 1.15 : 1) * (urun.kucuk && !tek ? 0.7 : 1), ozel };
  }

  function kur(liste) {
    sonListe = liste; kirli = 30;
    const { sinif, tur, boy, ozel } = siniflandir(liste);
    const kAn = tur + ":" + boy; if (kAn !== kapAnahtar) { kapAnahtar = kAn; kapKur(tur); }
    olcek = boy;
    const yeni = new Set(sinif.map((s) => s.it.anahtar).concat([...ozel].map((o) => "o:" + o)));
    for (const [a, k] of katlar) if (!yeni.has(a) && !k.cikiyor) k.cikiyor = performance.now();
    // eski (çıkmayan) katmanları sil: düzen değişince geometri baştan kurulur
    const eskiVar = new Set(); for (const [a, k] of katlar) if (!k.cikiyor) { eskiVar.add(a); katGrup.remove(k.grup); temizle(k.grup); katlar.delete(a); }
    const ih = sp.H - sp.tb, dip = sinif.filter((s) => s.tip === "dip"), sivi = sinif.filter((s) => s.tip === "sivi"), kopuk = sinif.filter((s) => s.tip === "kopuk"), krema = sinif.filter((s) => s.tip === "krema"), sos = sinif.filter((s) => s.tip === "sos"), toz = sinif.filter((s) => s.tip === "toz"), buz = sinif.filter((s) => s.tip === "buz");
    sivi.sort((a, b) => (a.it.sira ?? 0) - (b.it.sira ?? 0));
    const tekMi = sivi.some((s) => s.tek);
    const doluluk = tekMi ? (tur === "turk" ? 0.86 : 0.84) : kopuk.length || krema.length ? (opakKap ? 0.82 : 0.8) : 0.9;
    const pay = (s) => (s.it.veri?.pay ?? 1) * CARP[Math.max(1, Math.min(4, s.it.seviye || 2))];
    let y = sp.tb;
    const ekle = (a, grup, mats, merkezY, sira) => { grup.traverse((o) => { o.userData.anahtar = a; if (o.isMesh) { o.castShadow = !sp.cam || o.userData.golge; } }); katGrup.add(grup); katlar.set(a, { grup, mats, merkezY, sira, yeniMi: !eskiVar.has(a), dogus: performance.now() }); };
    const dipH = dip.map((s) => ih * 0.05 * CARP[Math.max(1, Math.min(4, s.it.seviye || 2))]);
    dip.forEach((s, i) => { const m = fizik({ color: SURUP[s.id], roughness: 0.12, clearcoat: 1 }); const g = new THREE.Group(); const me = new THREE.Mesh(bant(y, y + dipH[i]), m); g.add(me); g.position.y = y; ekle(s.it.anahtar, g, [m], y + dipH[i] / 2, i); y += dipH[i]; });
    const siviToplam = Math.max(0.1, ih * doluluk - (y - sp.tb)), topPay = sivi.reduce((a, s) => a + pay(s), 0) || 1;
    let ustSivi = null;
    sivi.forEach((s, i) => {
      const h = (pay(s) / topPay) * siviToplam, ya = y, yb = y + h;
      let id = s.id; if (id === "cay") { /* demlik: açık / koyu */ }
      const ek = id === "cay" ? { color: ozel.has("acik") ? "#c8641f" : ozel.has("koyu") ? "#7d2405" : SIVI.cay.c } : {};
      const m = sivMat(id, ek); const g = new THREE.Group(); g.add(new THREE.Mesh(bant(ya, yb), m)); g.position.y = ya;
      ekle(s.it.anahtar, g, [m], (ya + yb) / 2, dip.length + i); y = yb; ustSivi = { s, g, m, id, yb };
    });
    const siviUst = y, rUst = rIc(siviUst) - EPS;
    // en üst sıvının yüzeyi: espresso -> crema, sütlü kahve -> latte sanatı, Türk kahvesi -> köpük
    if (ustSivi && !kopuk.length && !krema.length) {
      const id = ustSivi.id; let d = null;
      if (id === "espresso") d = cremaDoku(); else if (id === "sutlu-kahve" && opakKap) d = sanatDoku("#a8703e"); else if (id === "turk-kahvesi-fincan") d = turkDoku(ozel.has("sutlu"));
      if (d) { const me = yuzey(rUst, 0.01, d); me.position.y = siviUst - ustSivi.g.position.y + 0.003; ustSivi.g.add(me); katlar.get(ustSivi.s.it.anahtar).mats.push(me.material); }
    }
    // üst katmanlar sırayla: köpük -> krema; sos ve toz en üstteki yüzeye oturur
    let yuzeyY = (d) => siviUst + 0.002; let ustSinir = siviUst, sira = 50;
    const ustler = [...kopuk, ...krema].sort((a, b) => (a.it.sira ?? 0) - (b.it.sira ?? 0));
    ustler.forEach((s) => {
      const g = new THREE.Group(), mats = [];
      if (s.tip === "kopuk") {
        const kal = ih * (opakKap ? 0.12 : 0.1), ya = ustSinir, yb = Math.min(sp.H + 0.02, ya + kal), kub = Math.min(0.12, rIc(yb) * 0.1);
        const m = fizik({ color: "#f8f3ea", roughness: 0.85, sheen: 0.5, sheenColor: new THREE.Color("#ffffff") }); g.add(new THREE.Mesh(bant(ya, yb, kub), m)); mats.push(m);
        const altRenk = ustSivi ? (SIVI[ustSivi.id] || {}).c : "#c49b6e"; const sanat = !buz.length && ustSivi && ["sutlu-kahve", "espresso", "matcha", "chai", "cikolata", "sut"].includes(ustSivi.id);
        const d = sanat ? sanatDoku(ustSivi.id === "sut" ? "#c9a27a" : ustSivi.id === "matcha" ? "#8fb85a" : ustSivi.id === "chai" ? "#c39566" : altRenk === "#2b1509" ? "#9c6a3f" : "#b98653") : kopukDoku();
        const me = yuzey(rIc(yb) - EPS, kub, d); me.position.y = yb - ya + 0.006; me.material.roughness = 0.8; g.add(me); mats.push(me.material);
        g.position.y = ya; ekle(s.it.anahtar, g, mats, (ya + yb) / 2, sira++);
        ustSinir = yb; const R = rIc(yb) - EPS; yuzeyY = (d) => yb + kub * Math.sqrt(Math.max(0, 1 - (d / R) ** 2)) + 0.008;
      } else {
        const R0 = (rIc(Math.min(sp.H, ustSinir)) - EPS) * 0.98, h = R0 * 1.05, ya = ustSinir - 0.02;
        const m = fizik({ color: "#fffaf2", roughness: 0.6, sheen: 0.6, sheenColor: new THREE.Color("#ffffff"), clearcoat: 0.2 });
        g.add(new THREE.Mesh(kremaGeo(R0, h), m)); mats.push(m); g.position.y = ya; ekle(s.it.anahtar, g, mats, ya + h * 0.4, sira++);
        ustSinir = ya + h; yuzeyY = (d) => ya + h * Math.max(0, 1 - Math.pow(Math.min(1, d / R0), 1 / 0.78)) + 0.02;
      }
    });
    const Rust = rIc(Math.min(sp.H, ustSinir)) - EPS;
    // sos: üst yüzeyde kafes + camda süzülen damlalar
    sos.forEach((s) => {
      const g = new THREE.Group(), m = fizik({ color: SOS[s.id], roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
      const R = (krema.length ? rIc(Math.min(sp.H, siviUst + 0.4)) : Rust) * 0.86, kal = 0.024;
      for (const yon of [Math.PI / 4, -Math.PI / 4]) for (let k = -3; k <= 3; k++) {
        const o = (k / 3.5) * R, L = Math.sqrt(Math.max(0, R * R - o * o)); if (L < 0.08) continue; const p = [];
        for (let i = 0; i <= 18; i++) { const u = -L + (2 * L * i) / 18, x = u * Math.cos(yon) - o * Math.sin(yon), z = u * Math.sin(yon) + o * Math.cos(yon); p.push(new THREE.Vector3(x, yuzeyY(Math.hypot(x, z)) + kal, z)); }
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 40, kal, 6), m));
      }
      if (!opakKap) { tohum = 21; for (let i = 0; i < 7; i++) { // camın iç yüzeyinde aşağı süzülen sos
        const a = (i / 7) * Math.PI * 2 + rnd() * 0.4, y0 = siviUst + (krema.length ? 0.05 : 0), y1 = Math.max(sp.tb + 0.2, y0 - ih * (0.25 + rnd() * 0.35)), p = [];
        for (let j = 0; j <= 12; j++) { const yy = y0 + ((y1 - y0) * j) / 12, r = rIc(yy) - 0.012, aa = a + Math.sin(j * 1.3 + i) * 0.04; p.push(new THREE.Vector3(Math.cos(aa) * r, yy, Math.sin(aa) * r)); }
        const me = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 24, 0.02 + rnd() * 0.012, 6), m); g.add(me);
      } }
      ekle(s.it.anahtar, g, [m], ustSinir, sira++);
    });
    // toz: üst yüzeye serpilir
    toz.forEach((s) => {
      const m = fizik({ color: TOZ[s.id], roughness: 1 }); const n = 700, im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.013, 0), m, n), M = new THREE.Matrix4(); tohum = 31;
      const R = (krema.length ? rIc(Math.min(sp.H, siviUst + 0.3)) * 0.8 : Rust * 0.82);
      for (let i = 0; i < n; i++) { const a = rnd() * 7, r = Math.pow(rnd(), 0.75) * R, x = Math.cos(a) * r, z = Math.sin(a) * r; M.makeTranslation(x, yuzeyY(r) + 0.004, z); im.setMatrixAt(i, M); }
      const g = new THREE.Group(); g.add(im); ekle(s.it.anahtar, g, [m], ustSinir, sira++);
    });
    // buz: sıvının üst kısmında küpler (bazıları yüzeyden taşar)
    buz.forEach((s) => {
      const m = fizik({ color: "#eef7fb", roughness: 0.08, transparent: true, opacity: 0.42, clearcoat: 1, envMapIntensity: 2.4, depthWrite: false });
      const g = new THREE.Group(); tohum = 41; const n = opakKap ? 5 : 8;
      // yarısı cam kenarında (sıvının yanından görünür), yarısı yüzeyden taşar
      for (let i = 0; i < n; i++) { const kb = 0.34 + rnd() * 0.08, kenar = !opakKap && i % 2 === 0, yy = kenar ? siviUst - kb * 0.6 - rnd() * ih * 0.4 : siviUst - kb * 0.22 + rnd() * 0.06, r = kenar ? rIc(yy) - kb * 0.42 : Math.max(0, rIc(yy) - kb * 0.8) * Math.sqrt(rnd()), a = (i / n) * Math.PI * 2 + rnd() * 0.5;
        const me = new THREE.Mesh(new RoundedBoxGeometry(kb, kb * 0.92, kb, 2, 0.07), m); me.position.set(Math.cos(a) * r, yy, Math.sin(a) * r); me.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); me.renderOrder = 3; g.add(me); }
      ekle(s.it.anahtar, g, [m], siviUst - 0.3, sira++);
    });
    // tabakta: lokum, limon
    if (ozel.has("lokum") && sp.tabak) { const m = fizik({ color: "#f3b7c4", roughness: 1, sheen: 1, sheenColor: new THREE.Color("#ffffff") }); const g = new THREE.Group();
      [[0, 0], [0.3, 0.12]].forEach(([dx, dz], i) => { const me = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.24, 0.3, 3, 0.06), m); me.position.set(sp.tabak * 0.72 + dx, 0.12, 0.55 + dz); me.rotation.y = i * 0.6; g.add(me); }); ekle("o:lokum", g, [m], 0.15, 90); }
    if (ozel.has("limon") && sp.tabak) { const m = fizik({ color: "#f4d64a", roughness: 0.5, clearcoat: 0.4 }); const g = new THREE.Group(); const me = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 32), m); me.position.set(sp.tabak * 0.66, 0.08, 0.45); me.rotation.z = 0.15; g.add(me); ekle("o:limon", g, [m], 0.1, 91); }
    ustY = Math.max(sp.H + 0.1, ustSinir + 0.1);
  }

  function hepsiniSil() { for (const [a, k] of katlar) { katGrup.remove(k.grup); temizle(k.grup); katlar.delete(a); } }

  // ---- seçme ----
  const ray = new THREE.Raycaster(), fare = new THREE.Vector2();
  function isin(x, y) { const r = renderer.domElement.getBoundingClientRect(); fare.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(fare, kamera); }
  function vur(x, y) { isin(x, y); const h = ray.intersectObjects(katGrup.children, true).find((h) => { const a = h.object.userData.anahtar; return a && !a.startsWith("o:") && katlar.get(a) && !katlar.get(a).cikiyor; }); return h ? h.object.userData.anahtar : null; }
  function ekranKonumu(a) { const k = katlar.get(a); if (!k) return null; const v = new THREE.Vector3(0, k.merkezY, 0); govde.localToWorld(v); v.project(kamera); const r = renderer.domElement.getBoundingClientRect(); return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height }; }

  // ---- döngü ----
  let son = performance.now(), calis = true;
  document.addEventListener("visibilitychange", () => { calis = !document.hidden; if (calis) { son = performance.now(); requestAnimationFrame(dongu); } });
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const opakAyarla = (mats, o) => { for (const m of mats) { const s = m.userData.ilkOpak ?? (m.userData.ilkOpak = m.opacity); const saydam = o < 0.995 || s < 1; if (m.transparent !== saydam) { m.transparent = saydam; m.needsUpdate = true; } m.opacity = s * o; } };
  function dongu(t) {
    if (!calis) return;
    const dt = Math.min(0.05, (t - son) / 1000); son = t; const sure = t / 1000;
    // kamera: kabı ve üstündekileri sığdır; opak kapta yüzeyi göstermek için daha yukarıdan bakar
    const H = ustY * olcek, yari = H / 2 + 0.45, tan = Math.tan((kamera.fov * Math.PI) / 360), gen = (sp?.tabak || 1.25) * olcek * 1.15;
    const uz = Math.max(yari / tan, gen / (tan * kamera.aspect)) * 1.24, aci = opakKap ? 0.5 : 0.24;
    const hz = Math.cos(aci) * uz, hy = H * 0.48 + Math.sin(aci) * uz;
    kamera.position.x += (0 - kamera.position.x) * Math.min(1, dt * 4); kamera.position.y += (hy - kamera.position.y) * Math.min(1, dt * 4); kamera.position.z += (hz - kamera.position.z) * Math.min(1, dt * 4);
    kamera.lookAt(0, H * 0.5, 0);
    const s = govde.scale.x + (olcek - govde.scale.x) * Math.min(1, dt * 6); govde.scale.setScalar(s);
    donus += (hedefDonus - donus) * Math.min(1, dt * 5); govde.rotation.y = donus;
    for (const [a, k] of katlar) {
      if (k.cikiyor) { const p = (t - k.cikiyor) / 450; k.grup.position.x += dt * 6; k.grup.position.y += dt * 1.2; opakAyarla(k.mats, Math.max(0, 1 - p)); if (p >= 1) { katGrup.remove(k.grup); temizle(k.grup); katlar.delete(a); } continue; }
      // doğuş: yeni eklenen katman yukarıdan iner; sipariş anında alttan üste dolar
      let olc = 1; if (k.yeniMi) { const p = Math.min(1, (t - k.dogus) / 380); olc = 1 - Math.pow(1 - p, 3); if (p >= 1) k.yeniMi = false; }
      if (dolum) { const p = Math.max(0, Math.min(1, (t - dolum - k.sira * 150) / 320)); olc = Math.min(olc, p < 1 ? 1 - Math.pow(1 - p, 2) : 1); }
      const tutuluyor = tutulan === a && tutHedef;
      if (tutuluyor) { const yerel = govde.worldToLocal(tutHedef.clone()); k.grup.position.x += (yerel.x - k.grup.position.x) * Math.min(1, dt * 16); k.grup.userData.ofY = (k.grup.userData.ofY || 0) + (yerel.y - k.merkezY - (k.grup.userData.ofY || 0)) * Math.min(1, dt * 16); k.grup.position.z += (yerel.z - k.grup.position.z) * Math.min(1, dt * 16); }
      else { k.grup.position.x += (0 - k.grup.position.x) * Math.min(1, dt * 9); k.grup.position.z += (0 - k.grup.position.z) * Math.min(1, dt * 9); k.grup.userData.ofY = (k.grup.userData.ofY || 0) * (1 - Math.min(1, dt * 9)); }
      if (k.taban === undefined) k.taban = k.grup.position.y; k.grup.position.y = k.taban + (k.grup.userData.ofY || 0);
      k.grup.scale.set(1, Math.max(0.001, olc), 1);
      const hedefOpak = tutulan && tutulan !== a ? 0.12 : 1; k.opak = (k.opak ?? 1) + (hedefOpak - (k.opak ?? 1)) * Math.min(1, dt * 10); opakAyarla(k.mats, k.opak);
      const isik = hover === a && !tutulan ? 0.12 : 0; for (const m of k.mats) if (m.emissive) { m.emissiveIntensity += (isik - m.emissiveIntensity) * Math.min(1, dt * 10); }
    }
    // yalnız bir şey değişirken çiz (boşta pil ve işlemci harcamasın)
    const hareket = Math.abs(hz - kamera.position.z) + Math.abs(hy - kamera.position.y) > 0.002 || Math.abs(hedefDonus - donus) > 0.001 || Math.abs(olcek - govde.scale.x) > 0.001 || tutulan || dolum || [...katlar].some(([a, k]) => k.cikiyor || k.yeniMi || Math.abs(k.grup.position.x) > 0.002 || Math.abs(k.grup.userData.ofY || 0) > 0.002 || Math.abs((k.opak ?? 1) - (tutulan && tutulan !== a ? 0.12 : 1)) > 0.01 || k.mats.some((m) => m.emissiveIntensity > 0.002 && hover !== a));
    if (hareket || hover || kirli > 0) { renderer.render(sahne, kamera); if (kirli > 0) kirli--; }
    requestAnimationFrame(dongu);
  }
  requestAnimationFrame(dongu);

  return {
    kur, vur, ekranKonumu, tuval: renderer.domElement, resimModu: false, _sahne: sahne, // _sahne: yalnız testler için
    hover(a) { if (a !== hover) kirli = 20; hover = a; renderer.domElement.style.cursor = a ? "grab" : "default"; },
    tutBasla(a, x, y) { const k = katlar.get(a); if (!k) return; tutulan = a; tutX = tutSonX = x; surukluDonus = hedefDonus; const w = new THREE.Vector3(0, k.merkezY, 0); govde.localToWorld(w); tutDuzlem = new THREE.Plane().setFromNormalAndCoplanarPoint(kamera.getWorldDirection(new THREE.Vector3()).negate(), w); renderer.domElement.style.cursor = "grabbing"; this.tutTasi(x, y); },
    tutTasi(x, y) { if (!tutulan || !tutDuzlem) return; tutSonX = x; isin(x, y); const n = new THREE.Vector3(); if (ray.ray.intersectPlane(tutDuzlem, n)) tutHedef = n; },
    tutMesafe() { return tutulan ? tutSonX - tutX : 0; },
    tutBitir() { tutulan = null; tutHedef = null; tutDuzlem = null; surukluDonus = null; renderer.domElement.style.cursor = "default"; },
    donmeBasla() { surukluDonus = hedefDonus; },
    donmeSur(dx) { if (surukluDonus !== null) hedefDonus = surukluDonus + dx * 0.01; },
    donmeBitir() { surukluDonus = null; kirli = 20; },
    birlestir() { return new Promise((bitti) => { dolum = performance.now(); const n = katlar.size; setTimeout(() => { bitti(); }, 200 + n * 150 + 400); }); },
    ayir() { dolum = null; kirli = 30; },
    // menü kartları için: verilen liste ile küçük resim üret (aynı sahne, geçici)
    resim(liste, w = 220, h = 260) { const eski = sonListe, eskiD = donus, eskiK = kamera.position.clone(); hepsiniSil(); kur(liste); for (const [, k] of katlar) { k.yeniMi = false; k.grup.scale.set(1, 1, 1); }
      govde.scale.setScalar(olcek); govde.rotation.y = -0.5; const H = ustY * olcek, tan = Math.tan((kamera.fov * Math.PI) / 360), gen = (sp?.tabak || 1.25) * olcek * 1.15, asp = w / h; const uz = Math.max((H / 2 + 0.35) / tan, gen / (tan * asp)) * 1.05, aci = opakKap ? 0.5 : 0.24;
      const eskiAsp = kamera.aspect; kamera.aspect = asp; kamera.updateProjectionMatrix(); kamera.position.set(0, H * 0.48 + Math.sin(aci) * uz, Math.cos(aci) * uz); kamera.lookAt(0, H * 0.46, 0);
      const W0 = renderer.domElement.width, H0 = renderer.domElement.height, pr = renderer.getPixelRatio(); renderer.setPixelRatio(2); renderer.setSize(w, h, false); renderer.render(sahne, kamera); const url = renderer.domElement.toDataURL("image/webp", 0.86);
      renderer.setPixelRatio(pr); renderer.setSize(W0 / pr, H0 / pr, false); kamera.aspect = eskiAsp; kamera.updateProjectionMatrix(); kamera.position.copy(eskiK); donus = eskiD; govde.rotation.y = eskiD; hepsiniSil(); kur(eski); for (const [, k] of katlar) { k.yeniMi = false; } return url; },
  };
}
