// EL Digital 3D Sipariş · kodla çizilen malzeme şekilleri (hazır model yok, ücretsiz).
// Her şekil: sekilYap(tanim, seviye) -> { grup: THREE.Group, yukseklik }  (grup y=0 tabanda, yukarı doğru uzanır)
import * as THREE from "three";
import { GERCEKCI } from "./gercekci.js";

const mat = (renk, o = {}) => new THREE.MeshStandardMaterial({ color: renk, roughness: o.p ?? 0.7, metalness: 0, ...(o.ek || {}) });
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

// kenarı dalgalı disk (marul, peynir vb.)
function dalgaliDisk(r, h, dalga, sayi, renk, o = {}) {
  const g = new THREE.CylinderGeometry(r, r, h, 96, 1, false);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    const a = Math.atan2(z, x), d = Math.hypot(x, z);
    if (d > r * 0.5) {
      const k = 1 + dalga * Math.sin(a * sayi) + dalga * 0.5 * Math.sin(a * sayi * 2.3 + 1);
      p.setX(i, x * k); p.setZ(i, z * k);
      p.setY(i, y + (o.egim || 0) * Math.sin(a * (sayi * 0.5) + 2) );
    }
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat(renk, o));
}

// yüzeye dağılmış küçük parçalar (susam, zeytin, mısır, sucuk...)
function dagit(sayi, r, parcaGeo, renkler, y, o = {}) {
  const grup = new THREE.Group();
  const mats = renkler.map((c) => mat(c, o));
  for (let i = 0; i < sayi; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
    const m = new THREE.Mesh(parcaGeo, mats[i % mats.length]);
    m.position.set(Math.cos(a) * d * (o.sx || 1), y + (o.yRast ? rnd() * o.yRast : 0), Math.sin(a) * d * (o.sz || 1));
    m.rotation.set(o.dondur ? rnd() * 6 : (o.rx || 0), rnd() * 6, o.dondur ? rnd() * 6 : 0);
    grup.add(m);
  }
  return grup;
}

const SEKIL = {
  // hamburger üst ekmeği: kubbe + susam
  ekmekUst(t) {
    const g = new THREE.Group();
    const kubbe = new THREE.Mesh(new THREE.SphereGeometry(1.1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), mat(t.renk || "#c9802f", { p: 0.55 }));
    kubbe.scale.set(1, 0.62, 1); g.add(kubbe);
    const alt = new THREE.Mesh(new THREE.CircleGeometry(1.1, 64), mat("#ecc98f")); alt.rotation.x = Math.PI / 2; g.add(alt);
    if (t.susam !== false) {
      const s = new THREE.SphereGeometry(0.045, 8, 6); s.scale(1, 0.5, 1.7);
      for (let i = 0; i < 70; i++) {
        const fi = rnd() * Math.PI * 2, th = Math.acos(1 - rnd() * 0.85);
        const m = new THREE.Mesh(s, mat("#f6e7c1", { p: 0.4 }));
        m.position.set(Math.sin(th) * Math.cos(fi) * 1.1, Math.cos(th) * 1.1 * 0.62, Math.sin(th) * Math.sin(fi) * 1.1);
        m.lookAt(m.position.clone().multiplyScalar(2)); g.add(m);
      }
    }
    return { grup: g, yukseklik: 0.7 };
  },
  ekmekAlt(t) {
    const g = new THREE.Group();
    const c = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.02, 0.34, 64), [mat(t.renk || "#c9802f", { p: 0.6 }), mat("#ecc98f"), mat(t.renk || "#c9802f")]);
    c.position.y = 0.17; g.add(c);
    return { grup: g, yukseklik: 0.34 };
  },
  kofte(t) {
    const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(1.12, 1.12, 0.38, 64, 6);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const d = Math.hypot(x, z); if (d < 1.1) continue; const a = Math.atan2(z, x); const k = 1 + 0.025 * Math.sin(a * 7) + 0.012 * Math.sin(a * 23); p.setX(i, x * k); p.setZ(i, z * k); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat(t.renk || "#5b3520", { p: 0.95 })); m.position.y = 0.19; g.add(m);
    return { grup: g, yukseklik: 0.38 };
  },
  yaprak(t) { // marul, roka, göbek
    const g = new THREE.Group();
    const m = dalgaliDisk(t.r || 1.22, 0.05, 0.09, 9, t.renk || "#6abf3c", { p: 0.6, egim: 0.06, ek: { side: THREE.DoubleSide } });
    m.position.y = 0.06; g.add(m);
    const m2 = dalgaliDisk((t.r || 1.22) * 0.9, 0.04, 0.12, 7, t.renk2 || "#8ad35a", { p: 0.6, egim: 0.05 });
    m2.position.y = 0.11; m2.rotation.y = 0.6; g.add(m2);
    return { grup: g, yukseklik: 0.16 };
  },
  dilimler(t) { // domates, salatalık, turşu, limon
    const g = new THREE.Group(); const n = t.sayi || 3, r = t.r || 0.48;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.3, d = n === 1 ? 0 : (t.yay || 0.55);
      const dis = new THREE.Mesh(new THREE.CylinderGeometry(r, r, t.h || 0.09, 40), [mat(t.kabuk || t.renk), mat(t.renk), mat(t.renk)]);
      dis.position.set(Math.cos(a) * d, (t.h || 0.09) / 2, Math.sin(a) * d); g.add(dis);
      if (t.ic) { const ic = new THREE.Mesh(new THREE.CircleGeometry(r * 0.62, 24), mat(t.ic)); ic.rotation.x = -Math.PI / 2; ic.position.set(dis.position.x, (t.h || 0.09) + 0.002, dis.position.z); g.add(ic); }
    }
    return { grup: g, yukseklik: t.h || 0.09 };
  },
  peynir(t) {
    const g = new THREE.Group();
    const geo = new THREE.BoxGeometry(t.en || 2.05, 0.05, t.boy || 2.05, 24, 1, 24); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const d = Math.hypot(x, z); if (d > 1.0) p.setY(i, p.getY(i) - (d - 1.0) * 0.75); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat(t.renk || "#f4b41d", { p: 0.45 })); m.rotation.y = Math.PI / 4; m.position.y = 0.05; g.add(m);
    return { grup: g, yukseklik: 0.08 };
  },
  halkalar(t) { // soğan, jalapeno
    const g = dagit(t.sayi || 9, t.yayil || 0.8, new THREE.TorusGeometry(t.r || 0.26, t.k || 0.05, 10, 28), t.renkler || ["#9a5a2a"], 0.05, { rx: Math.PI / 2, p: 0.5 });
    return { grup: g, yukseklik: 0.1 };
  },
  serit(t) { // pastırma / bacon, hindi füme
    const g = new THREE.Group(); const n = t.sayi || 3;
    for (let i = 0; i < n; i++) {
      const geo = new THREE.PlaneGeometry(t.boy || 2.1, t.en || 0.34, 48, 1); const p = geo.attributes.position;
      for (let j = 0; j < p.count; j++) p.setZ(j, Math.sin(p.getX(j) * 5 + i) * 0.06);
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat(t.renk || "#a3432b", { p: 0.6, ek: { side: THREE.DoubleSide } }));
      m.rotation.x = -Math.PI / 2; m.rotation.z = (i - (n - 1) / 2) * 0.5; m.position.y = 0.06 + i * 0.02; g.add(m);
    }
    return { grup: g, yukseklik: 0.12 };
  },
  sos(t, seviye = 2) { // kalınlık + kenardan damla = seviye (1-4)
    const g = new THREE.Group(); const s = Math.max(1, Math.min(4, seviye)); const r = t.r || 0.98;
    const h = 0.02 + s * 0.022;
    const disk = dalgaliDisk(r * (0.86 + s * 0.04), h, 0.05, 11, t.renk, { p: 0.25, ek: { emissive: new THREE.Color(t.renk).multiplyScalar(0.05) } });
    disk.position.y = h / 2; g.add(disk);
    // kenardan sarkan damlalar: düzensiz, kısa, kenara yapışık
    const adet = s * 2 + 1, rr = r * (0.86 + s * 0.04);
    for (let i = 0; i < adet; i++) {
      const a = (i / adet) * Math.PI * 2 + rnd() * 0.9, boy = 0.6 + rnd() * (0.5 + s * 0.35);
      const geo = new THREE.SphereGeometry(0.05 + s * 0.012, 12, 10); geo.scale(1, boy * 1.8, 0.8);
      const m = new THREE.Mesh(geo, mat(t.renk, { p: 0.25 }));
      m.position.set(Math.cos(a) * rr, h * 0.4 - (0.05 + s * 0.012) * boy * 1.2, Math.sin(a) * rr);
      m.rotation.y = -a; g.add(m);
    }
    return { grup: g, yukseklik: h };
  },
  dagilim(t) { // genel: zeytin, mısır, mantar, sucuk, nane, maydanoz...
    let geo;
    if (t.parca === "disk") geo = new THREE.CylinderGeometry(t.r || 0.16, t.r || 0.16, t.h || 0.04, 24);
    else if (t.parca === "kure") geo = new THREE.SphereGeometry(t.r || 0.06, 10, 8);
    else if (t.parca === "halka") geo = new THREE.TorusGeometry(t.r || 0.1, t.k || 0.04, 8, 18);
    else if (t.parca === "kutu") geo = new THREE.BoxGeometry(t.en || 0.12, t.h || 0.08, t.boy || 0.5);
    else if (t.parca === "yaprakcik") { geo = new THREE.SphereGeometry(t.r || 0.1, 10, 6); geo.scale(1, 0.18, 0.6); }
    else if (t.parca === "kapsul") { geo = new THREE.CapsuleGeometry(t.r || 0.14, t.boy || 0.55, 6, 12); geo.rotateZ(Math.PI / 2); }
    else if (t.parca === "mantar") { geo = new THREE.SphereGeometry(t.r || 0.14, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); geo.scale(1, 0.55, 1); }
    else geo = new THREE.SphereGeometry(0.08, 8, 6);
    const g = dagit(t.sayi || 20, t.yayil || 0.95, geo, t.renkler || ["#333"], (t.h || 0.05) / 2 + 0.02, { dondur: t.dondur, p: t.p ?? 0.6, sx: t.sx, sz: t.sz, yRast: t.yRast });
    return { grup: g, yukseklik: (t.h || 0.08) + (t.yRast || 0) };
  },
  pizzaTaban(t) {
    const g = new THREE.Group();
    const taban = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.12, 72), [mat("#d9a35a"), mat("#ecc890"), mat("#d9a35a")]);
    taban.position.y = 0.06; g.add(taban);
    const kenar = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.13, 16, 80), mat("#c88a3e", { p: 0.75 }));
    kenar.rotation.x = Math.PI / 2; kenar.position.y = 0.13; g.add(kenar);
    return { grup: g, yukseklik: 0.24 };
  },
  pizzaKat(t, seviye = 2) { // domates sosu / mozzarella tabakası
    const s = t.seviyeli ? Math.max(1, Math.min(4, seviye)) : 2;
    const g = new THREE.Group();
    const m = dalgaliDisk(1.34, 0.025 + s * 0.012, 0.03, 13, t.renk, { p: t.p ?? 0.4 }); m.position.y = 0.03; g.add(m);
    if (t.kabarcik) g.add(dagit(30 + s * 8, 1.15, new THREE.SphereGeometry(0.12, 10, 6).scale(1, 0.3, 1), [t.kabarcik], 0.05, { p: 0.4 }));
    return { grup: g, yukseklik: 0.06 + s * 0.01 };
  },
  dilimEkmek(t) { // sandviç ekmeği (yuvarlatılmış kutu)
    const g = new THREE.Group(); const en = 2.3, boy = 1.8, h = t.h || 0.36;
    const sekil = new THREE.Shape(); const rr = 0.35;
    sekil.moveTo(-en / 2 + rr, -boy / 2); sekil.lineTo(en / 2 - rr, -boy / 2); sekil.quadraticCurveTo(en / 2, -boy / 2, en / 2, -boy / 2 + rr);
    sekil.lineTo(en / 2, boy / 2 - rr); sekil.quadraticCurveTo(en / 2, boy / 2, en / 2 - rr, boy / 2); sekil.lineTo(-en / 2 + rr, boy / 2);
    sekil.quadraticCurveTo(-en / 2, boy / 2, -en / 2, boy / 2 - rr); sekil.lineTo(-en / 2, -boy / 2 + rr); sekil.quadraticCurveTo(-en / 2, -boy / 2, -en / 2 + rr, -boy / 2);
    const geo = new THREE.ExtrudeGeometry(sekil, { depth: h, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 12 });
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, [mat(t.ic || "#efd7a6"), mat(t.renk || "#b77a3c", { p: 0.7 })]); g.add(m);
    if (t.tohum) g.add(dagit(40, 0.95, new THREE.SphereGeometry(0.035, 6, 4), [t.tohum], h + 0.05, { sx: 1.1, sz: 0.85 }));
    return { grup: g, yukseklik: h + 0.1 };
  },
  lavas(t) {
    const g = new THREE.Group();
    const m = dalgaliDisk(1.5, 0.04, 0.03, 9, t.renk || "#e9cf98", { p: 0.85, egim: 0.04 }); m.scale.set(1.15, 1, 0.85); m.position.y = 0.03; g.add(m);
    g.add(dagit(26, 1.3, new THREE.CircleGeometry(0.07, 10).rotateX(-Math.PI / 2), ["#b9874a"], 0.055, { sx: 1.1, sz: 0.8 }));
    return { grup: g, yukseklik: 0.07 };
  },
  donerEt(t) { // ince kıvrık et parçaları
    const g = new THREE.Group(); const geo = new THREE.BoxGeometry(0.55, 0.035, 0.22, 6, 1, 1);
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.sin(p.getX(i) * 6) * 0.03);
    geo.computeVertexNormals();
    const mats = [mat("#8a4b25", { p: 0.85 }), mat("#a65f2e", { p: 0.85 }), mat("#6e3a1c", { p: 0.9 })];
    for (let i = 0; i < 46; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * 1.05; const m = new THREE.Mesh(geo, mats[i % 3]); m.position.set(Math.cos(a) * d * 1.1, 0.04 + rnd() * 0.16, Math.sin(a) * d * 0.8); m.rotation.set(rnd() * 0.5, rnd() * 6, rnd() * 0.5); g.add(m); }
    return { grup: g, yukseklik: 0.26 };
  },
};

Object.assign(SEKIL, GERCEKCI); // gerçekçi sürümler eskilerin yerine geçer

export function sekilYap(tanim, seviye) {
  const f = SEKIL[tanim.tip];
  if (!f) throw new Error("bilinmeyen şekil: " + tanim.tip);
  const s = f(tanim, seviye);
  s.grup.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return s;
}
