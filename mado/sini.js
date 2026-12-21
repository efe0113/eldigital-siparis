// Sini sitesi motoru (MADO konsept + Köz & Sini). Veri: veri.js (SITE, TABAKLAR, MALZEMELER, DONDURMA, DEFTER, GALERI, AKAN, ICECEK, SON)
(() => {
  const $ = (s) => document.querySelector(s);
  const R = SITE.resim, F = SITE.foto;
  const sabit = new URLSearchParams(location.search).has("sabit");
  const tost = (m) => { const t = $("#tost"); t.textContent = m; t.classList.add("acik"); clearTimeout(tost.z); tost.z = setTimeout(() => t.classList.remove("acik"), 2200); };

  // üst çubuk
  const ust = $("#ust"); const kaydir = () => ust.classList.toggle("dolu", scrollY > 40); addEventListener("scroll", kaydir, { passive: true }); kaydir();

  // 1 · dönen sini
  $("#siniBos").src = R + SITE.sini + ".webp";
  $("#dYazi").textContent = SITE.dairesel.repeat(3);
  let ti = 0, otomatik;
  $("#tNokta").innerHTML = TABAKLAR.map((t, i) => `<button type="button" role="tab" aria-label="${t[1]}" data-t="${i}"></button>`).join("");
  const tabak = (i, ilk) => {
    ti = (i + TABAKLAR.length) % TABAKLAR.length; const [dosya, ad, kat, ic] = TABAKLAR[ti];
    $("#tKat").textContent = kat; $("#tAd").textContent = ad; $("#tSay").textContent = `· ${ic.length}`;
    $("#tIc").innerHTML = ic.map((x, k) => `<li style="animation-delay:${sabit ? 0 : 0.35 + k * 0.045}s">${x}</li>`).join("");
    if (sabit) $("#tIc").querySelectorAll("li").forEach((l) => (l.style.animation = "none", l.style.opacity = 1, l.style.translate = "0 0"));
    document.querySelectorAll("#tNokta button").forEach((b, k) => b.setAttribute("aria-selected", k === ti));
    const yer = $("#tabakYer"); yer.querySelectorAll("img").forEach((e) => { e.classList.remove("gir"); e.classList.add("cik"); setTimeout(() => e.remove(), 560); });
    const img = new Image(); img.alt = ad; img.src = R + dosya + ".webp"; if (!ilk && !sabit) img.classList.add("gir"); yer.appendChild(img);
  };
  const sonraki = (y) => { tabak(ti + y); clearInterval(otomatik); if (!sabit) otomatik = setInterval(() => tabak(ti + 1), 7000); };
  $("#tGeri").onclick = () => sonraki(-1); $("#tIleri").onclick = () => sonraki(1);
  $("#tNokta").onclick = (e) => { const b = e.target.closest("[data-t]"); if (b) { tabak(+b.dataset.t); sonraki(0); } };
  $("#tabakYer").onclick = () => sonraki(1);
  tabak(+new URLSearchParams(location.search).get("t") || 0, true); if (!sabit) otomatik = setInterval(() => tabak(ti + 1), 7000);

  // akan şerit
  const ak = AKAN.map((a) => `<span>${a}</span>`).join(""); $("#akan").innerHTML = ak + ak;

  // 2 · sinini kur (sınırsız; aynı tabak birden çok kez eklenebilir)
  const kat = []; // malzeme indeksleri, eklenme sırasıyla
  $("#masa").style.backgroundImage = `url(${F + SITE.arka.genis}.webp)`;
  $("#kurSiniImg").src = R + SITE.sini + ".webp";
  $("#malzeme").innerHTML = MALZEMELER.map(([d, ad, not], i) => `<div class="karo" role="button" tabindex="0" data-m="${i}" aria-label="${ad} ekle"><img src="${R + d}.webp" alt="" loading="lazy"><span>${ad}</span>${not ? `<small>${not}</small>` : ""}<b class="adet"></b><button type="button" class="eksi" data-eksi aria-label="${ad} bir tane çıkar">−</button></div>`).join("");
  const sini = $("#kurSini");
  const yerlesim = (n) => { // n tabak için sini üstünde konumlar (sininin yüzdesi): merkez + halkalar
    const out = []; const boy = n <= 1 ? 46 : n <= 4 ? 36 : n <= 7 ? 30 : n <= 13 ? 24 : 19;
    if (n === 1) return [[50, 50, boy]];
    const halka = n <= 7 ? [n <= 4 ? n : n - 1] : n <= 13 ? [6, n - 7] : [6, 12, n - 19];
    if (n > 4) out.push([50, 50, boy]);
    const yar = n <= 4 ? [21] : n <= 7 ? [27] : n <= 13 ? [23, 37] : [18, 30, 40];
    halka.forEach((adet, h) => { for (let k = 0; k < adet; k++) { const a = (k / adet) * Math.PI * 2 + h * 0.4 - Math.PI / 2; out.push([50 + Math.cos(a) * yar[h], 50 + Math.sin(a) * yar[h], boy * (h === 2 ? 0.85 : 1)]); } });
    return out;
  };
  const ciz = (yeniIdx) => {
    const yer = yerlesim(kat.length); const mevcut = [...sini.querySelectorAll(".koy")];
    while (mevcut.length > kat.length) mevcut.pop().remove();
    kat.forEach((m, i) => {
      let el = mevcut[i]; if (!el) { el = new Image(); el.className = "koy"; sini.appendChild(el); }
      if (el.dataset.m !== String(m)) { el.src = R + MALZEMELER[m][0] + ".webp"; el.alt = MALZEMELER[m][1]; el.dataset.m = m; }
      el.dataset.i = i; el.title = MALZEMELER[m][1] + " · çıkarmak için dokun";
      const [x, y, b] = yer[Math.min(i, yer.length - 1)]; Object.assign(el.style, { left: x - b / 2 + "%", top: y - b / 2 + "%", width: b + "%", height: b + "%", zIndex: i + 1 });
      if (i === yeniIdx) el.style.visibility = "hidden";
    });
    $("#bosYazi").style.opacity = kat.length ? 0 : 1;
    $("#kurSay").textContent = `${kat.length} tabak`;
    document.querySelectorAll(".karo").forEach((k) => { const n = kat.filter((m) => m === +k.dataset.m).length; k.classList.toggle("var", n > 0); k.querySelector(".adet").textContent = n > 1 ? "×" + n : "✓"; });
  };
  const ucur = (kaynakImg, hedef) => {
    if (sabit || !kaynakImg) { hedef.style.visibility = ""; return; }
    const a = kaynakImg.getBoundingClientRect(), b = hedef.getBoundingClientRect();
    const u = new Image(); u.src = kaynakImg.src; u.className = "ucan"; Object.assign(u.style, { left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px" }); document.body.appendChild(u);
    const dx = b.left - a.left, dy = b.top - a.top, s = b.width / a.width;
    u.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) scale(${(1 + s) / 2}) rotate(-20deg)`, offset: 0.55 }, { transform: `translate(${dx}px,${dy}px) scale(${s})` }], { duration: 750, easing: "cubic-bezier(.3,.7,.3,1)" }).onfinish = () => { u.remove(); hedef.style.visibility = ""; hedef.animate([{ transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: 300, easing: "ease-out" }); };
  };
  const ekle = (m, karo) => { kat.push(m); ciz(kat.length - 1); ucur(karo?.querySelector("img"), sini.querySelector(`.koy[data-i="${kat.length - 1}"]`)); };
  const cikar = (m) => { const i = kat.lastIndexOf(m); if (i >= 0) { kat.splice(i, 1); ciz(); } };
  $("#malzeme").addEventListener("click", (e) => { const k = e.target.closest(".karo"); if (!k) return; if (e.target.closest("[data-eksi]")) return cikar(+k.dataset.m); ekle(+k.dataset.m, k); });
  $("#malzeme").addEventListener("keydown", (e) => { const k = e.target.closest(".karo"); if (k && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); ekle(+k.dataset.m, k); } });
  sini.addEventListener("click", (e) => { const el = e.target.closest(".koy"); if (el) { kat.splice(+el.dataset.i, 1); ciz(); } });
  $("#kurBosalt").onclick = () => { kat.length = 0; ciz(); };
  $("#kurGoster").onclick = () => {
    if (!kat.length) return tost("Sinin boş, önce bir tabak ekle");
    const say = {}; kat.forEach((m) => (say[m] = (say[m] || 0) + 1));
    $("#garsonListe").innerHTML = Object.entries(say).map(([m, n]) => `<li>${MALZEMELER[m][1]}${n > 1 ? ` <b>× ${n}</b>` : ""}</li>`).join("");
    $("#garson").hidden = false; $("#garsonKapat").focus();
  };
  $("#garsonKapat").onclick = () => ($("#garson").hidden = true);
  $("#garson").onclick = (e) => { if (e.target.id === "garson") e.currentTarget.hidden = true; };
  addEventListener("keydown", (e) => { if (e.key === "Escape") $("#garson").hidden = true; });
  ciz();
  const hazirKur = new URLSearchParams(location.search).get("kur"); if (hazirKur) hazirKur.split(",").forEach((m) => { kat.push(+m); }), ciz();

  // 3 · kat kat dondurma (menü: 1–4 kat)
  const don = [];
  $("#donCesit").innerHTML = DONDURMA.cesit.map(([d, ad, renk], i) => `<button type="button" data-d="${i}"><i style="background:${renk}"></i>${ad}</button>`).join("");
  const donCiz = (yeni) => {
    $("#donYigin").innerHTML = don.map((d, k) => `<img src="${R + DONDURMA.cesit[d][0]}.webp" alt="${DONDURMA.cesit[d][1]}" style="bottom:${k * 20}%;z-index:${k + 1};${k === yeni && !sabit ? "" : "animation:none"}">`).join("");
    $("#donKatYazi").textContent = `${don.length} / ${DONDURMA.enFazla} kat`;
    $("#donListe").innerHTML = don.map((d, k) => `<li>${k + 1}. kat · ${DONDURMA.cesit[d][1]}</li>`).join("");
  };
  $("#donCesit").onclick = (e) => { const b = e.target.closest("[data-d]"); if (!b) return; if (don.length >= DONDURMA.enFazla) return tost(`Menüde en fazla ${DONDURMA.enFazla} kat var`); don.push(+b.dataset.d); donCiz(don.length - 1); };
  $("#donSil").onclick = () => { don.length = 0; donCiz(); };
  const hazirDon = new URLSearchParams(location.search).get("don"); if (hazirDon) hazirDon.split(",").forEach((d) => don.push(+d));
  donCiz();

  // 4 · menü defteri
  let si = 0;
  $("#defSekme").innerHTML = DEFTER.map(([b], i) => `<button type="button" role="tab" data-s="${i}">${b}</button>`).join("");
  const sayfa = (i, ilk) => {
    si = i; const s = $("#sayfa"); const yaz = () => { s.innerHTML = `<h3>${DEFTER[i][0]}</h3>` + DEFTER[i][1].map(([a, c]) => `<div><b>${a}</b>${c ? `<p>${c}</p>` : ""}</div>`).join(""); };
    document.querySelectorAll("#defSekme button").forEach((b, k) => b.setAttribute("aria-selected", k === i));
    if (ilk || sabit) return yaz();
    s.classList.remove("cevir"); void s.offsetWidth; s.classList.add("cevir"); setTimeout(yaz, 320);
  };
  $("#defSekme").onclick = (e) => { const b = e.target.closest("[data-s]"); if (b && +b.dataset.s !== si) sayfa(+b.dataset.s); };
  sayfa(0, true);

  // 5 · kartlar
  $("#kartRay").innerHTML = ICECEK.map(([d, ad, alt]) => `<article class="kart"><img src="${R + d}.webp" alt="" loading="lazy"><b>${ad}</b><small>${alt}</small></article>`).join("");

  // 6 · şeritler
  $("#seritler").innerHTML = GALERI.map(([d, b, a], i) => `<button type="button" class="serit${i === 0 ? " acik" : ""}" aria-label="${b}"><img src="${F + d}.webp" alt="" loading="lazy"><span><b>${b}</b><small>${a}</small></span></button>`).join("");
  const seritAc = (el) => document.querySelectorAll(".serit").forEach((s) => s.classList.toggle("acik", s === el));
  $("#seritler").addEventListener("mouseover", (e) => { const s = e.target.closest(".serit"); if (s && matchMedia("(hover:hover)").matches) seritAc(s); });
  $("#seritler").addEventListener("click", (e) => { const s = e.target.closest(".serit"); if (s) seritAc(s); });

  // 7 · şube + alt bilgi
  $("#subeFoto").src = F + GALERI[2][0] + ".webp"; $("#subeB").textContent = SON.baslik; $("#subeYazi").textContent = SON.yazi;
  const l = $("#subeLink"); l.textContent = SON.dugme; l.href = SON.link;
  $("#konsept").textContent = SITE.konsept;
  // EL Digital iletişim kutusu
  const elK = $("#elKutu");
  if (elK) {
    const kap = () => { elK.hidden = true; $("#elBtn").focus(); };
    $("#elBtn").onclick = () => { elK.hidden = false; $("#elKapat").focus(); };
    $("#elKapat").onclick = kap; elK.addEventListener("click", (e) => { if (e.target === elK) kap(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !elK.hidden) kap(); });
  }
  // kahraman görünmüyorken dönen sini durur (performans)
  new IntersectionObserver(([g]) => $(".kahraman").classList.toggle("durdu", !g.isIntersecting)).observe($(".kahraman"));
})();
