// Kaydırma efektleri: Lenis (yumuşak kaydırma, MIT) + GSAP ScrollTrigger (ücretsiz standart lisans). Kütüphaneler yerel: motor/kutuphane.
// ?sabit=1 ve "hareketi azalt" tercihinde hiçbir efekt çalışmaz.
(() => {
  if (new URLSearchParams(location.search).has("sabit") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.gsap || !window.ScrollTrigger || !window.Lenis) return;
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ anchors: { offset: -70 }, lerp: 0.1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);

  // başlıklar ve açıklamalar alttan gelir
  gsap.utils.toArray("main section:not(.kahraman) h2, main section:not(.kahraman) .ust-etiket, .aciklama").forEach((el) =>
    gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } }));
  // karolar ve kartlar sırayla
  [".karo", ".kart", ".serit", ".don-cesit button"].forEach((s) =>
    ScrollTrigger.batch(s, { start: "top 92%", once: true, onEnter: (b) => gsap.from(b, { y: 40, opacity: 0, scale: 0.94, stagger: 0.05, duration: 0.6, ease: "back.out(1.6)" }) }));
  // kahraman: sini kaydırınca hafif büyür ve döner, yazı yukarı kayar
  gsap.to(".sini-dis", { scale: 1.08, rotate: 20, ease: "none", scrollTrigger: { trigger: ".kahraman", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".k-yazi", { y: -80, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".kahraman", start: "top top", end: "bottom top", scrub: true } });
  // kur masası ve dondurma tabağı girişte döner
  gsap.from(".kur-sini", { rotate: -120, scale: 0.7, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: ".masa", start: "top 80%" } });
  gsap.from(".don-tabak", { y: 120, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".don-sahne", start: "top 80%" } });
  // şube fotoğrafı yavaş kayar (parallax)
  gsap.fromTo(".sube>img", { yPercent: -12, scale: 1.15 }, { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".sube", start: "top bottom", end: "bottom top", scrub: true } });
})();
