// EL Digital 3D Sipariş · gerçekçi malzemeler: kodla üretilen dokular (kabuk, iç, köfte, domates, füme), tornalanmış profiller, ıslak parlaklık.
// Hazır model ya da ücretli doku yok; her şey tarayıcıda çizilir.
import * as THREE from "three";

const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const onbellek = new Map();
function tuval(ad, w, h, ciz) {
  if (onbellek.has(ad)) return onbellek.get(ad);
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); ciz(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  onbellek.set(ad, t); return t;
}
function gurultu(x, w, h, adet, renkler, rMin, rMax, alfa = 0.5) {
  for (let i = 0; i < adet; i++) { x.globalAlpha = alfa * (0.4 + rnd() * 0.6); x.fillStyle = renkler[i % renkler.length]; const r = rMin + rnd() * (rMax - rMin); x.beginPath(); x.ellipse(rnd() * w, rnd() * h, r, r * (0.5 + rnd() * 0.8), rnd() * 3, 0, 7); x.fill(); }
  x.globalAlpha = 1;
}
const yumru = (ad, guc = 1) => tuval("yumru-" + ad, 256, 256, (x, w, h) => { x.fillStyle = "#808080"; x.fillRect(0, 0, w, h); gurultu(x, w, h, 2600 * guc, ["#5a5a5a", "#a8a8a8", "#707070", "#999"], 0.6, 2.6, 0.6); });

// --- dokular ---
const KABUK = () => tuval("kabuk", 512, 512, (x, w, h) => {
  // v: alt (iç/açık) -> üst (koyu altın kabuk). Görüntüde üst = v1.
  const g = x.createLinearGradient(0, h, 0, 0);
  g.addColorStop(0, "#f2d9a8"); g.addColorStop(0.06, "#e9c487"); g.addColorStop(0.14, "#dc9a45"); g.addColorStop(0.32, "#c4701f"); g.addColorStop(0.6, "#a8521a"); g.addColorStop(1, "#8f4214");
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  gurultu(x, w, h * 0.85, 900, ["#8a3f12", "#d38a3c", "#b9611f"], 1, 5, 0.25);
  gurultu(x, w, h, 300, ["#f3c47e"], 2, 9, 0.12); // parlak lekeler
});
const IC = () => tuval("ic", 512, 512, (x, w, h) => {
  x.fillStyle = "#f1dcae"; x.fillRect(0, 0, w, h);
  gurultu(x, w, h, 1600, ["#e2c58e", "#f8ead0", "#d9b77c"], 1, 4, 0.55);
  gurultu(x, w, h, 260, ["#c9a46a"], 1.5, 3.5, 0.45); // gözenek
  const r = x.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.5); r.addColorStop(0, "rgba(0,0,0,0)"); r.addColorStop(1, "rgba(150,80,20,.55)"); x.fillStyle = r; x.fillRect(0, 0, w, h);
});
const KOFTE = () => tuval("kofte", 512, 512, (x, w, h) => {
  x.fillStyle = "#5a321c"; x.fillRect(0, 0, w, h);
  gurultu(x, w, h, 3000, ["#3d2010", "#6e4024", "#7d4a2a", "#2e180b", "#8a5a36"], 1, 4.5, 0.6);
  gurultu(x, w, h, 500, ["#1e0f06"], 2, 6, 0.4);
});
const IZGARA = () => tuval("izgara", 512, 512, (x, w, h) => {
  x.fillStyle = "#4e2a16"; x.fillRect(0, 0, w, h);
  gurultu(x, w, h, 3200, ["#3a1e0e", "#64391f", "#7a4728", "#2a1509", "#8c5b37"], 1, 4.5, 0.6);
  x.globalAlpha = 0.75; x.strokeStyle = "#160a04"; x.lineCap = "round";
  for (let i = -3; i <= 3; i++) { x.lineWidth = 16 + rnd() * 6; x.beginPath(); x.moveTo(0, h / 2 + i * 64 - 60); x.lineTo(w, h / 2 + i * 64 + 60); x.stroke(); }
  x.globalAlpha = 1;
  const r = x.createRadialGradient(w / 2, h / 2, w * 0.38, w / 2, h / 2, w * 0.5); r.addColorStop(0, "rgba(0,0,0,0)"); r.addColorStop(1, "rgba(20,8,2,.7)"); x.fillStyle = r; x.fillRect(0, 0, w, h);
});
function dilimDokusu(ad, et, oda, cekirdek, kabuk) {
  return tuval("dilim-" + ad, 512, 512, (x, w, h) => {
    x.fillStyle = kabuk; x.fillRect(0, 0, w, h);
    x.fillStyle = et; x.beginPath(); x.arc(w / 2, h / 2, w * 0.47, 0, 7); x.fill();
    const n = 5;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.4, cx = w / 2 + Math.cos(a) * w * 0.25, cy = h / 2 + Math.sin(a) * h * 0.25;
      x.fillStyle = oda; x.beginPath(); x.ellipse(cx, cy, w * 0.13, w * 0.09, a, 0, 7); x.fill();
      if (cekirdek) { x.fillStyle = cekirdek; for (let j = 0; j < 9; j++) { x.beginPath(); x.ellipse(cx + (rnd() - 0.5) * w * 0.16, cy + (rnd() - 0.5) * w * 0.1, 5, 3, rnd() * 3, 0, 7); x.fill(); } }
    }
    x.fillStyle = oda; x.globalAlpha = 0.6; x.beginPath(); x.arc(w / 2, h / 2, w * 0.07, 0, 7); x.fill(); x.globalAlpha = 1;
    gurultu(x, w, h, 500, ["rgba(255,255,255,.5)"], 1, 3, 0.25);
  });
}
const FUME = () => tuval("fume", 512, 128, (x, w, h) => {
  x.fillStyle = "#9b3a24"; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? "#f0d2b8" : "#7a2a18"; x.globalAlpha = 0.85; x.beginPath(); const y = (i + 0.5) * h / 4; x.moveTo(0, y); for (let X = 0; X <= w; X += 16) x.lineTo(X, y + Math.sin(X * 0.04 + i) * 6 + (rnd() - 0.5) * 3); x.lineTo(w, y + 10); x.lineTo(0, y + 10); x.fill(); }
  x.globalAlpha = 1; gurultu(x, w, h, 600, ["#5a1a0c", "#c0603c"], 1, 3, 0.4);
});

const YAPRAK = (ad, ac, koyu) => tuval("yaprak-" + ad, 512, 512, (x, w, h) => {
  x.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, R = w * 0.46;
  x.beginPath();
  for (let i = 0; i <= 360; i++) { const a = (i / 360) * Math.PI * 2; const r = R * (0.86 + 0.07 * Math.sin(a * 9) + 0.045 * Math.sin(a * 23 + 1) + 0.025 * Math.sin(a * 47 + 2)); const X = cx + Math.cos(a) * r, Y = cy + Math.sin(a) * r; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }
  x.closePath();
  const g = x.createRadialGradient(cx, cy, R * 0.05, cx, cy, R); g.addColorStop(0, ac); g.addColorStop(0.55, ac); g.addColorStop(1, koyu);
  x.fillStyle = g; x.fill(); x.save(); x.clip();
  gurultu(x, w, h, 1400, ["rgba(255,255,255,.35)", "rgba(40,90,20,.35)"], 1, 4, 0.35);
  x.strokeStyle = "rgba(245,255,215,.75)"; x.lineCap = "round";
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.2; x.lineWidth = 5; x.beginPath(); x.moveTo(cx, cy); const mx = cx + Math.cos(a + 0.15) * R * 0.5, my = cy + Math.sin(a + 0.15) * R * 0.5; x.quadraticCurveTo(mx, my, cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92); x.stroke();
    x.lineWidth = 1.6; for (let j = 1; j < 5; j++) { const t = j / 5, bx = cx + Math.cos(a) * R * t * 0.9, by = cy + Math.sin(a) * R * t * 0.9; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + Math.cos(a + 0.6) * R * 0.14, by + Math.sin(a + 0.6) * R * 0.14); x.moveTo(bx, by); x.lineTo(bx + Math.cos(a - 0.6) * R * 0.14, by + Math.sin(a - 0.6) * R * 0.14); x.stroke(); } }
  x.fillStyle = "rgba(250,255,225,.9)"; x.beginPath(); x.arc(cx, cy, R * 0.09, 0, 7); x.fill();
  x.restore();
});

// --- malzemeler ---
const fiz = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.6, metalness: 0, envMapIntensity: 0.9, ...o });
const egri = (noktalar, n = 48) => new THREE.SplineCurve(noktalar.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(n);

function susam(g, R, H, adet) {
  const geo = new THREE.SphereGeometry(0.05, 10, 8); geo.scale(0.55, 0.32, 1);
  const m = fiz({ color: "#f4e4bd", roughness: 0.45, clearcoat: 0.2 });
  const inst = new THREE.InstancedMesh(geo, m, adet); const o = new THREE.Object3D();
  for (let i = 0; i < adet; i++) {
    const fi = rnd() * Math.PI * 2, th = Math.acos(1 - rnd() * 0.78);
    const v = new THREE.Vector3(Math.sin(th) * Math.cos(fi) * R, Math.cos(th) * H, Math.sin(th) * Math.sin(fi) * R);
    o.position.copy(v); const n = new THREE.Vector3(v.x / (R * R), v.y / (H * H), v.z / (R * R)).normalize();
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); o.rotateY(rnd() * 6); o.updateMatrix(); inst.setMatrixAt(i, o.matrix);
  }
  inst.castShadow = true; g.add(inst);
}
function duzensiz(geo, guc, frek = 5, sadeceKenar = 0) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = Math.hypot(x, z); if (d < sadeceKenar) continue;
    const a = Math.atan2(z, x), k = 1 + guc * (Math.sin(a * frek + y * 3) * 0.6 + Math.sin(a * frek * 2.7 + 1.3) * 0.4);
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  geo.computeVertexNormals(); return geo;
}

export const GERCEKCI = {
  ekmekUst(t) {
    const g = new THREE.Group();
    const geo = new THREE.LatheGeometry(egri([[0, 0.03], [0.6, 0.0], [0.98, 0.02], [1.1, 0.09], [1.14, 0.2], [1.1, 0.34], [0.98, 0.5], [0.78, 0.64], [0.5, 0.74], [0.24, 0.79], [0.001, 0.8]]), 96);
    duzensiz(geo, 0.012, 3, 0.2);
    g.add(new THREE.Mesh(geo, fiz({ map: KABUK(), bumpMap: yumru("kabuk", 0.6), bumpScale: 0.6, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.28, sheen: 0.3, sheenColor: new THREE.Color("#ffcf8a") })));
    const alt = new THREE.Mesh(new THREE.CircleGeometry(1.0, 64), fiz({ map: IC(), bumpMap: yumru("ic", 1.2), bumpScale: 1, roughness: 0.9 })); alt.rotation.x = Math.PI / 2; alt.position.y = 0.02; g.add(alt);
    if (t.susam !== false) susam(g, 1.07, 0.79, 110);
    return { grup: g, yukseklik: 0.8 };
  },
  ekmekAlt(t) {
    const g = new THREE.Group();
    const geo = new THREE.LatheGeometry(egri([[0.001, 0], [0.9, 0], [1.04, 0.03], [1.09, 0.12], [1.08, 0.24], [1.03, 0.33], [0.98, 0.345]], 32), 96);
    duzensiz(geo, 0.01, 3, 0.3);
    const kabuk = KABUK().clone(); kabuk.needsUpdate = true; kabuk.repeat.set(1, 0.35); kabuk.offset.set(0, 0.0);
    g.add(new THREE.Mesh(geo, fiz({ map: kabuk, bumpMap: yumru("kabuk", 0.6), bumpScale: 0.5, roughness: 0.55, clearcoat: 0.25 })));
    const ust = new THREE.Mesh(new THREE.CircleGeometry(0.99, 64), fiz({ map: IC(), bumpMap: yumru("ic", 1.2), bumpScale: 1.2, roughness: 0.92 })); ust.rotation.x = -Math.PI / 2; ust.position.y = 0.345; g.add(ust);
    return { grup: g, yukseklik: 0.35 };
  },
  kofte(t) {
    const g = new THREE.Group();
    const geo = new THREE.LatheGeometry(egri([[0.001, 0], [0.95, 0], [1.1, 0.04], [1.16, 0.19], [1.11, 0.34], [0.96, 0.4], [0.001, 0.405]], 40), 120);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), d = Math.hypot(x, z); const k = 1 + 0.03 * Math.sin(a * 5) + 0.018 * Math.sin(a * 13 + 2) + (rnd() - 0.5) * 0.012; p.setX(i, x * k); p.setZ(i, z * k); p.setY(i, y + (rnd() - 0.5) * 0.014 * (d > 0.5 ? 1 : 0.4)); }
    geo.computeVertexNormals();
    const tex = KOFTE().clone(); tex.needsUpdate = true; tex.repeat.set(3, 1);
    g.add(new THREE.Mesh(geo, fiz({ map: tex, bumpMap: yumru("kofte", 1.5), bumpScale: 2.2, roughness: 0.78, clearcoat: 0.15, clearcoatRoughness: 0.6, color: t.renk ? new THREE.Color(t.renk).lerp(new THREE.Color("#fff"), 0.5) : undefined })));
    const ust = new THREE.Mesh(new THREE.CircleGeometry(0.98, 72), fiz({ map: IZGARA(), bumpMap: yumru("kofte", 1.5), bumpScale: 2.4, roughness: 0.72, clearcoat: 0.25, clearcoatRoughness: 0.5 }));
    ust.rotation.x = -Math.PI / 2; ust.position.y = 0.407; g.add(ust);
    return { grup: g, yukseklik: 0.41 };
  },
  yaprak(t) {
    const g = new THREE.Group(); const R = t.r || 1.25;
    const tex = YAPRAK((t.renk || "") + (t.renk2 || ""), t.renk2 || "#d9f19a", t.renk || "#4c9e2b");
    const mt = fiz({ map: tex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.25, sheen: 0.5, sheenColor: new THREE.Color("#f2ffd8") });
    const adet = 3;
    for (let L = 0; L < adet; L++) {
      const geo = new THREE.PlaneGeometry(R * 2.25, R * 2.25, 56, 56); const p = geo.attributes.position; const faz = rnd() * 6, ak = 8 + Math.floor(rnd() * 3);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), d = Math.hypot(x, y) / R, a = Math.atan2(y, x);
        const z = Math.pow(d, 2) * (0.16 * Math.sin(a * ak + faz) + 0.06 * Math.sin(a * ak * 2.3 + faz * 1.7)) + Math.pow(d, 2) * 0.12 + 0.03 * Math.sin(x * 4 + faz) * d;
        p.setZ(i, z);
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mt); m.rotation.x = -Math.PI / 2; m.rotation.z = L * 2.1 + rnd(); m.position.set(Math.cos(L * 2.1) * 0.1, 0.03 + L * 0.035, Math.sin(L * 2.1) * 0.1); m.scale.setScalar(0.92 + rnd() * 0.16);
      g.add(m);
    }
    return { grup: g, yukseklik: 0.22 };
  },
  dilimler(t) {
    const g = new THREE.Group(); const n = t.sayi || 3, r = (t.r || 0.5) * 1.08, h = (t.h || 0.1) * 1.35;
    const dom = /e2442f|domates/i.test(t.renk || "");
    const yuz = dilimDokusu(t.renk + (t.ic || ""), t.renk, t.ic || t.renk, dom ? "#f3d27a" : t.ic ? null : null, t.kabuk || t.renk);
    const yanMat = fiz({ color: t.kabuk || t.renk, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
    const yuzMat = fiz({ map: yuz, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.3, emissive: new THREE.Color(t.renk).multiplyScalar(0.05) });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.3, d = n === 1 ? 0 : (t.yay || 0.55);
      const geo = new THREE.CylinderGeometry(r, r * 0.98, h, 56, 1); duzensiz(geo, 0.015, 4, r * 0.9);
      const m = new THREE.Mesh(geo, [yanMat, yuzMat, yuzMat]); m.position.set(Math.cos(a) * d, h / 2 + i * 0.012, Math.sin(a) * d); m.rotation.set((rnd() - 0.5) * 0.12, rnd() * 6, (rnd() - 0.5) * 0.12); g.add(m);
    }
    return { grup: g, yukseklik: h + 0.04 };
  },
  peynir(t) {
    const g = new THREE.Group();
    const geo = new THREE.PlaneGeometry(t.en || 2.0, t.boy || 2.0, 48, 48); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z);
      const sark = d > 0.98 ? Math.pow(d - 0.98, 1.6) * 1.1 : 0;
      p.setY(i, -sark + Math.sin(x * 3 + z * 2) * 0.008);
      if (d > 0.98) { const k = 1 - (d - 0.98) * 0.18; p.setX(i, x * k); p.setZ(i, z * k); }
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, fiz({ color: t.renk || "#f5ae16", roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.25, sheen: 0.5, sheenColor: new THREE.Color("#ffd27a"), side: THREE.DoubleSide, emissive: new THREE.Color(t.renk || "#f5ae16").multiplyScalar(0.06) }));
    m.rotation.y = Math.PI / 4; m.position.y = 0.04; g.add(m);
    return { grup: g, yukseklik: 0.06 };
  },
  sos(t, seviye = 2) {
    const g = new THREE.Group(); const s = Math.max(1, Math.min(4, seviye)); const R = (t.r || 0.98) * (0.84 + s * 0.045); const h = 0.025 + s * 0.022;
    const geo = new THREE.LatheGeometry(egri([[0.001, h], [R * 0.7, h], [R * 0.96, h * 0.85], [R * 1.02, h * 0.4], [R * 1.0, 0], [0.001, 0]], 24), 120);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), d = Math.hypot(x, z); if (d < R * 0.5) continue; const k = 1 + 0.06 * Math.sin(a * 7 + s) + 0.035 * Math.sin(a * 17 + 1); p.setX(i, x * k); p.setZ(i, z * k); }
    geo.computeVertexNormals();
    const mt = fiz({ color: t.renk, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
    g.add(new THREE.Mesh(geo, mt));
    const adet = s * 2 + 1;
    for (let i = 0; i < adet; i++) {
      const a = (i / adet) * Math.PI * 2 + rnd() * 0.8, boy = 0.12 + rnd() * (0.08 + s * 0.06);
      const dg = new THREE.LatheGeometry(egri([[0.001, 0], [0.04 + s * 0.008, boy * 0.25], [0.05 + s * 0.01, boy * 0.7], [0.03, boy], [0.001, boy + 0.01]], 16), 16);
      const m = new THREE.Mesh(dg, mt); const rr = R * (1 + 0.06 * Math.sin(a * 7 + s)) * 0.99;
      m.rotation.x = Math.PI; m.position.set(Math.cos(a) * rr, h * 0.6, Math.sin(a) * rr); g.add(m);
    }
    return { grup: g, yukseklik: h };
  },
  serit(t) {
    const g = new THREE.Group(); const n = t.sayi || 3;
    const fume = !t.renk || /a3432b|b8321f/i.test(t.renk);
    for (let i = 0; i < n; i++) {
      const geo = new THREE.PlaneGeometry(t.boy || 2.1, t.en || 0.36, 64, 4); const p = geo.attributes.position;
      for (let j = 0; j < p.count; j++) p.setZ(j, Math.sin(p.getX(j) * 4.5 + i) * 0.07 + Math.sin(p.getX(j) * 11 + i * 2) * 0.012);
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, fiz(fume ? { map: FUME(), roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3, side: THREE.DoubleSide } : { color: t.renk, roughness: 0.5, clearcoat: 0.3, side: THREE.DoubleSide, bumpMap: yumru("et"), bumpScale: 0.6 }));
      m.rotation.x = -Math.PI / 2; m.rotation.z = (i - (n - 1) / 2) * 0.5; m.position.y = 0.07 + i * 0.025; g.add(m);
    }
    return { grup: g, yukseklik: 0.14 };
  },
  halkalar(t) {
    const g = new THREE.Group(); const n = t.sayi || 10;
    const geo = new THREE.TorusGeometry(t.r || 0.26, t.k || 0.05, 12, 40);
    const mats = (t.renkler || ["#9a5a2a"]).map((c) => fiz({ color: c, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25, sheen: 0.3 }));
    for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * (t.yayil || 0.8); const m = new THREE.Mesh(geo, mats[i % mats.length]); m.position.set(Math.cos(a) * d, 0.05 + rnd() * 0.04, Math.sin(a) * d); m.rotation.set(Math.PI / 2 + (rnd() - 0.5) * 0.4, 0, rnd() * 6); m.scale.set(1, 1 - rnd() * 0.25, 1); g.add(m); }
    return { grup: g, yukseklik: 0.12 };
  },
};
