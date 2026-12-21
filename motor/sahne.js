// EL Digital 3D Sipariş · sahne: katları ayrık ürün, havada süzülme, ekle/çıkar animasyonu, basılı tutunca seçilen kat parmağı takip eder.
// İki çeşit kat: fotoğraf katmanı (resim varsa; fotoğraf gerçekliği, kameraya dönük) ve kodla çizilen 3D şekil (yedek).
import * as THREE from "three";
import { sekilYap } from "./sekiller.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const yukleyici = new THREE.TextureLoader();
const resimOnbellek = new Map();
function resimDoku(url) {
  if (!resimOnbellek.has(url)) resimOnbellek.set(url, new Promise((ok) => yukleyici.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, () => ok(null))));
  return resimOnbellek.get(url);
}

export function sahneKur(kap, urun) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  const mobil = matchMedia("(max-width: 860px), (pointer: coarse)").matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobil ? 1.5 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = mobil ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  kap.appendChild(renderer.domElement);

  const sahne = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer); sahne.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; pmrem.dispose();
  const k = urun.kamera || { y: 3.4, z: 9.6, bakY: 1.0 };
  const kamera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  kamera.position.set(0, k.y, k.z); kamera.lookAt(0, k.bakY, 0);

  sahne.add(new THREE.HemisphereLight(0xfff4e6, 0x2a1a10, 0.35));
  const ana = new THREE.DirectionalLight(urun.tema.isik || 0xffe2c0, 2.6); ana.position.set(3.5, 7, 4.5); ana.castShadow = true;
  ana.shadow.mapSize.set(mobil ? 512 : 1024, mobil ? 512 : 1024); ana.shadow.camera.left = -4; ana.shadow.camera.right = 4; ana.shadow.camera.top = 6; ana.shadow.camera.bottom = -3; ana.shadow.bias = -0.0005;
  sahne.add(ana);
  const arka = new THREE.DirectionalLight(urun.tema.vurgu || 0xffb347, 2.0); arka.position.set(-4, 3, -4); sahne.add(arka);
  const kontur = new THREE.DirectionalLight(0xcfe3ff, 1.6); kontur.position.set(2, 5, -6); sahne.add(kontur);
  const zemin = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.ShadowMaterial({ opacity: 0.32 }));
  zemin.rotation.x = -Math.PI / 2; zemin.position.y = -0.9; zemin.receiveShadow = true; sahne.add(zemin);
  // fotoğraf katmanları için yumuşak yer gölgesi
  const golgeTuval = document.createElement("canvas"); golgeTuval.width = golgeTuval.height = 128;
  { const x = golgeTuval.getContext("2d"); const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const lekeGolge = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(golgeTuval), transparent: true, depthWrite: false }));
  lekeGolge.rotation.x = -Math.PI / 2; lekeGolge.position.y = -0.88; lekeGolge.visible = false; sahne.add(lekeGolge);

  const yigin = new THREE.Group(); sahne.add(yigin);
  const katlar = new Map();
  const aralik = urun.aralik ?? 0.62;
  const vekilMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
  let donus = 0, hedefDonus = 0, surukluDonus = null, hover = null, tutulan = null, tutDuzlem = null, tutHedef = null, resimModu = false, sonListe = [];

  function boyut() { const w = kap.clientWidth || 1, h = kap.clientHeight || 1; renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); }
  new ResizeObserver(boyut).observe(kap); boyut();

  // fotoğraf katmanı: kameraya dönük düzlem
  function resimKat(it, doku) {
    const g = new THREE.Group(); const W = 3.1 * (it.olcek || 1), oran = doku.image.height / doku.image.width, H = W * oran;
    const sv = it.tur === "sos" ? Math.max(1, Math.min(4, it.seviye)) : 2;
    // görseller yukarıdan çekildiği için biraz basıklaştırılır: katlar yandan, aralarında boşlukla görünür
    const sy = (urun.basiklik ?? 0.6) * (it.tur === "sos" ? 0.8 + sv * 0.1 : 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W * (it.tur === "sos" ? 0.92 + sv * 0.03 : 1), H * sy), new THREE.MeshBasicMaterial({ map: doku, transparent: true, depthWrite: false, toneMapped: false }));
    m.position.y = (H * sy) / 2; m.userData.yuz = true; g.add(m);
    return { grup: g, yukseklik: H * sy * (it.katKalinlik ?? 0.8), resim: true, H: H * sy };
  }

  async function kur(liste) {
    sonListe = liste;
    // önce gerekli fotoğrafları yükle (yoksa 3D şekle düş)
    const dokular = await Promise.all(liste.map((it) => (it.resim ? resimDoku(it.resim) : null)));
    if (liste !== sonListe) return; // bu arada yeni liste geldi
    resimModu = dokular.some(Boolean); lekeGolge.visible = resimModu; zemin.visible = !resimModu;
    const yeni = new Set(liste.map((x) => x.anahtar));
    for (const [a, kk] of katlar) if (!yeni.has(a) && !kk.cikiyor) kk.cikiyor = performance.now();
    let y = 0; const bosluk = resimModu ? (urun.resimAralik ?? 0.32) : aralik;
    liste.forEach((it, i) => {
      let kk = katlar.get(it.anahtar);
      if (kk && kk.imza !== it.imza + (dokular[i] ? ":r" : "")) { yigin.remove(kk.grup); katlar.delete(it.anahtar); kk = null; }
      if (!kk) {
        const s = dokular[i] ? resimKat(it, dokular[i]) : sekilYap(it.sekil, it.seviye);
        s.grup.traverse((o) => (o.userData.anahtar = it.anahtar));
        const vekilH = (s.H || s.yukseklik) + aralik * 0.9;
        const vekil = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, vekilH, 20), vekilMat);
        vekil.position.y = (s.H || s.yukseklik) / 2; vekil.userData = { anahtar: it.anahtar, vekil: true }; s.grup.add(vekil);
        const mats = []; s.grup.traverse((o) => { if (o.isMesh && !o.userData.vekil) [].concat(o.material).forEach((m) => { if (!mats.includes(m)) mats.push(m); }); });
        kk = { grup: s.grup, yukseklik: s.yukseklik, H: s.H || s.yukseklik, imza: it.imza + (dokular[i] ? ":r" : ""), mats, opak: 1, resim: !!s.resim, faz: Math.random() * 6 };
        s.grup.position.y = y + 2.4; s.grup.scale.setScalar(0.01); yigin.add(s.grup); katlar.set(it.anahtar, kk);
      }
      kk.hedefY = y; kk.sira = i; y += kk.yukseklik + bosluk;
    });
    yigin.userData.toplam = Math.max(0, y - bosluk + (resimModu ? 0.4 : 0));
  }

  const ray = new THREE.Raycaster(), fare = new THREE.Vector2();
  function isin(x, y) { const r = renderer.domElement.getBoundingClientRect(); fare.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(fare, kamera); }
  function vur(x, y) {
    isin(x, y);
    const hits = ray.intersectObjects(yigin.children, true).filter((h) => { const a = h.object.userData.anahtar; return a && !katlar.get(a)?.cikiyor; });
    const hit = hits.find((h) => !h.object.userData.vekil && !h.object.userData.yuz) || hits[0];
    return hit ? hit.object.userData.anahtar : null;
  }
  function ekranKonumu(anahtar) {
    const kk = katlar.get(anahtar); if (!kk) return null;
    const v = new THREE.Vector3(); kk.grup.getWorldPosition(v); v.y += kk.H / 2; v.project(kamera);
    const r = renderer.domElement.getBoundingClientRect();
    return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
  }

  let son = performance.now(), calis = true;
  document.addEventListener("visibilitychange", () => { calis = !document.hidden; if (calis) { son = performance.now(); requestAnimationFrame(dongu); } });
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const kq = new THREE.Quaternion(), yq = new THREE.Quaternion();
  function dongu(t) {
    if (!calis) return;
    const dt = Math.min(0.05, (t - son) / 1000); son = t; const sure = t / 1000;
    const H = yigin.userData.toplam || 0;
    const oran = kamera.aspect, yari = H / 2 + (resimModu ? 0.55 : 0.75), yatay = resimModu ? 1.9 : 1.7;
    const tan = Math.tan((kamera.fov * Math.PI) / 360);
    const hedefZ = Math.max(k.z * 0.82, yari / tan, yatay / (tan * oran)) * 1.04;
    const kz = kamera.position.z + (hedefZ - kamera.position.z) * Math.min(1, dt * 3);
    const ky = resimModu ? k.bakY + 0.6 : k.y * (kz / k.z);
    kamera.position.set(0, ky, kz); kamera.lookAt(0, k.bakY ?? 1.0, 0);
    const merkez = -H / 2 + (k.bakY ?? 1.0) + (resimModu ? 0.25 : 0);
    const suz = azHareket ? 0 : Math.sin(sure * 1.1) * 0.14;
    yigin.position.y += (merkez + suz - yigin.position.y) * Math.min(1, dt * 4);
    if (resimModu) { hedefDonus = surukluDonus ?? hedefDonus; donus += ((surukluDonus === null ? 0 : hedefDonus) - donus) * Math.min(1, dt * 4); yigin.rotation.y = 0; yigin.rotation.z = azHareket ? 0 : Math.sin(sure * 0.6) * 0.025; }
    else { if (surukluDonus === null && !tutulan) hedefDonus += azHareket ? 0 : dt * 0.18; donus += (hedefDonus - donus) * Math.min(1, dt * 5); yigin.rotation.y = donus; yigin.rotation.z = 0; }
    zemin.material.opacity = 0.32 - (azHareket ? 0 : Math.sin(sure * 1.1) * 0.06);
    lekeGolge.material.opacity = 0.85 - suz * 1.5; lekeGolge.scale.setScalar(1 - suz * 0.4);
    yigin.getWorldQuaternion(yq); kq.copy(yq).invert().multiply(kamera.quaternion);
    for (const [a, kk] of katlar) {
      if (kk.resim) kk.grup.children.forEach((c) => { if (c.userData.yuz) c.quaternion.copy(kq); });
      if (kk.cikiyor) {
        const p = (t - kk.cikiyor) / 450; kk.grup.position.x += dt * 9; kk.grup.position.y += dt * 1.5; kk.grup.scale.setScalar(Math.max(0.01, 1 - p));
        for (const m of kk.mats) { m.transparent = true; m.opacity = Math.max(0, 1 - p); }
        if (p >= 1) { yigin.remove(kk.grup); kk.grup.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach((m) => { if (!m.map || !resimOnbellek.size) m.dispose(); }); } }); katlar.delete(a); }
        continue;
      }
      const tutuluyor = tutulan === a && tutHedef;
      const hedefOlcek = tutuluyor ? 1.1 : hover === a && !tutulan ? 1.05 : 1;
      if (tutuluyor) kk.grup.position.lerp(tutHedef, Math.min(1, dt * 18));
      else {
        const sallan = resimModu && !azHareket ? Math.sin(sure * 1.3 + kk.faz) * 0.035 : 0; // katlar hafifçe ayrı ayrı süzülür
        kk.grup.position.y += (kk.hedefY + sallan - kk.grup.position.y) * Math.min(1, dt * 7);
        kk.grup.position.x += (0 - kk.grup.position.x) * Math.min(1, dt * 8); kk.grup.position.z += (0 - kk.grup.position.z) * Math.min(1, dt * 8);
      }
      const s = kk.grup.scale.x + (hedefOlcek - kk.grup.scale.x) * Math.min(1, dt * 8); kk.grup.scale.setScalar(s);
      // basılı tutulan dışındakiler soluklaşıp kaybolur
      const hedefOpak = tutulan && tutulan !== a ? 0.06 : 1;
      kk.opak += (hedefOpak - kk.opak) * Math.min(1, dt * 10);
      const saydam = kk.opak < 0.995 || kk.resim;
      for (const m of kk.mats) { if (m.transparent !== saydam) { m.transparent = saydam; m.needsUpdate = true; } m.opacity = kk.opak; if (!kk.resim) m.depthWrite = kk.opak > 0.5; }
      kk.grup.renderOrder = kk.sira ?? 0;
      kk.grup.traverse((o) => { if (o.isMesh) o.renderOrder = tutuluyor ? 999 : kk.sira ?? 0; });
    }
    renderer.render(sahne, kamera);
    requestAnimationFrame(dongu);
  }
  requestAnimationFrame(dongu);

  return {
    kur, vur, ekranKonumu,
    hover(a) { hover = a; renderer.domElement.style.cursor = a ? "grab" : "default"; },
    tutBasla(a, x, y) {
      const kk = katlar.get(a); if (!kk) return; tutulan = a; surukluDonus = hedefDonus;
      const w = new THREE.Vector3(); kk.grup.getWorldPosition(w); w.y += kk.H / 2;
      tutDuzlem = new THREE.Plane().setFromNormalAndCoplanarPoint(kamera.getWorldDirection(new THREE.Vector3()).negate(), w);
      renderer.domElement.style.cursor = "grabbing"; this.tutTasi(x, y);
    },
    tutTasi(x, y) {
      if (!tutulan || !tutDuzlem) return; const kk = katlar.get(tutulan); if (!kk) return;
      isin(x, y); const nokta = new THREE.Vector3(); if (!ray.ray.intersectPlane(tutDuzlem, nokta)) return;
      tutHedef = yigin.worldToLocal(nokta); tutHedef.y -= kk.H / 2;
    },
    tutBitir() { tutulan = null; tutHedef = null; tutDuzlem = null; surukluDonus = null; renderer.domElement.style.cursor = "default"; },
    donmeBasla() { surukluDonus = hedefDonus; },
    donmeSur(dx) { if (surukluDonus !== null && !resimModu) hedefDonus = surukluDonus + dx * 0.008; },
    donmeBitir() { surukluDonus = null; },
    get resimModu() { return resimModu; },
    durdur() { calis = false; renderer.dispose(); },
    tuval: renderer.domElement,
  };
}
