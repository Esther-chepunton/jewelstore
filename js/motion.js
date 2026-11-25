/* Korava motion — GSAP + ScrollTrigger with gentle Lenis smooth scroll.
   Kept deliberately small: things fade and settle; only the jewellery changes. */
(() => {
  const reduceMQ = matchMedia("(prefers-reduced-motion: reduce)");
  const EASE = "power3.out";

  const ready = (fn) =>
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : fn();

  const imgLoaded = (img) =>
    new Promise((resolve) => {
      if (!img || (img.complete && img.naturalWidth)) return resolve();
      img.addEventListener("load", resolve, { once: true });
      img.addEventListener("error", resolve, { once: true });
    });

  ready(() => {
    if (!(window.gsap && window.ScrollTrigger)) {
      document.documentElement.classList.add("no-motion");
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    const reduce = reduceMQ.matches;

    let lenis = null;
    if (!reduce && window.Lenis) {
      lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
      new MutationObserver(() => {
        document.body.classList.contains("no-scroll") ? lenis.stop() : lenis.start();
      }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    }
    const scrollToY = (y) =>
      lenis ? lenis.scrollTo(y, { duration: 1.3 }) : window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });

    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      const el = document.querySelector(a.getAttribute("href"));
      if (!el) return;
      e.preventDefault();
      scrollToY(el.getBoundingClientRect().top + window.scrollY);
    });

    initHeader();
    if (!reduce) initReveals();
    if (document.body.dataset.page === "home") {
      hero(reduce);
      tryOn(reduce, scrollToY);
      spotlight(reduce);
    }

    window.addEventListener("load", () => ScrollTrigger.refresh());
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  });

  function initHeader() {
    const header = document.querySelector("[data-header]");
    if (!header) return;
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate(self) {
        const y = self.scroll();
        header.classList.toggle("is-scrolled", y > 12);
        header.classList.toggle("is-tucked", self.direction === 1 && y > 240 && !header.classList.contains("nav-open"));
      },
    });
  }

  function initReveals() {
    gsap.utils.toArray("[data-reveal]").forEach((el) => {
      gsap.fromTo(
        el,
        { y: 20, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 1.1, ease: EASE, scrollTrigger: { trigger: el, start: "top 90%", once: true } }
      );
    });
    const pageHero = document.querySelectorAll(".page-hero > *");
    if (pageHero.length) gsap.from(pageHero, { y: 20, autoAlpha: 0, duration: 1.1, ease: EASE, stagger: 0.1 });
  }

  /* The headline settles, then the bare bust is quietly adorned. */
  function hero(reduce) {
    const root = document.querySelector("[data-hero]");
    if (!root) return;
    const q = gsap.utils.selector(root);
    const look = q("[data-hero-look]")[0];
    if (reduce) {
      gsap.set(look, { autoAlpha: 1 });
      return;
    }

    gsap.set(q("[data-line]"), { yPercent: 105 });
    gsap.set(q("[data-hero-item]"), { autoAlpha: 0, y: 12 });
    gsap.set(q(".bust-base"), { autoAlpha: 0, y: 24 });
    gsap.set(look, { autoAlpha: 0 });

    const go = () =>
      gsap
        .timeline({ defaults: { ease: EASE } })
        .to(q("[data-line]"), { yPercent: 0, duration: 1.3, stagger: 0.12, ease: "expo.out" })
        .to(q(".bust-base"), { autoAlpha: 1, y: 0, duration: 1.6 }, "<0.1")
        .to(q("[data-hero-item]"), { autoAlpha: 1, y: 0, duration: 1, stagger: 0.12 }, "<0.5")
        .to(look, { autoAlpha: 1, duration: 2, ease: "power2.inOut" }, "-=0.2");

    const wait = new Promise((r) => setTimeout(r, 1800));
    Promise.race([Promise.all([document.fonts?.ready, imgLoaded(q(".bust-base")[0]), imgLoaded(look)]), wait]).then(go);

    gsap.to(q(".hero-figure"), {
      y: -50,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
    });
  }

  /* Bare → day → evening, scrubbed while the scene is pinned. */
  function tryOn(reduce, scrollToY) {
    const section = document.querySelector("[data-tryon]");
    if (!section) return;
    const pin = section.querySelector("[data-tryon-pin]");
    const steps = [...section.querySelectorAll("[data-look]")];
    const cards = [...section.querySelectorAll("[data-look-card]")];
    const imgs = [...section.querySelectorAll("[data-look-img]")];
    const bust = section.querySelector("[data-tryon-bust]");
    let current = -1;

    const setLook = (i) => {
      if (i === current) return;
      current = i;
      section.dataset.look = String(i);
      steps.forEach((s, k) => {
        s.classList.toggle("is-active", k === i);
        s.setAttribute("aria-pressed", String(k === i));
      });
      cards.forEach((c, k) => c.classList.toggle("is-active", k === i));
    };

    if (reduce) {
      section.classList.add("is-static");
      const show = (i) => {
        setLook(i);
        imgs.forEach((img) => (img.style.opacity = Number(img.dataset.lookImg) === i ? 1 : 0));
      };
      show(0);
      steps.forEach((s, k) => s.addEventListener("click", () => show(k)));
      return;
    }

    gsap.set(imgs, { autoAlpha: 0 });
    const tones = [
      { bg: "#f4efe6", fg: "#221e1a" },
      { bg: "#ebe1d0", fg: "#221e1a" },
      { bg: "#221d19", fg: "#ece3d4" },
    ];
    gsap.set(section, { backgroundColor: tones[0].bg, color: tones[0].fg });

    const HOLD = 1.2;
    const FADE = 1;
    const tl = gsap.timeline({ defaults: { ease: "power1.inOut" } });
    tl.to({}, { duration: HOLD });
    imgs.forEach((img, k) => {
      const label = `look${k + 1}`;
      tl.addLabel(label);
      tl.to(img, { autoAlpha: 1, duration: FADE }, label);
      if (imgs[k - 1]) tl.to(imgs[k - 1], { autoAlpha: 0, duration: FADE * 0.8 }, `${label}+=0.2`);
      tl.to(section, { backgroundColor: tones[k + 1].bg, color: tones[k + 1].fg, duration: FADE }, label);
      tl.to({}, { duration: HOLD });
    });
    tl.fromTo(bust, { scale: 0.97 }, { scale: 1.03, duration: tl.duration(), ease: "none" }, 0);

    const total = tl.duration();
    const thresholds = imgs.map((_, k) => (tl.labels[`look${k + 1}`] + FADE / 2) / total);
    const centres = [HOLD / 2 / total, ...imgs.map((_, k) => (tl.labels[`look${k + 1}`] + FADE + HOLD / 2) / total)];

    const st = ScrollTrigger.create({
      trigger: section,
      pin,
      start: "top top",
      end: () => `+=${window.innerHeight * (steps.length + 0.6)}`,
      scrub: 0.9,
      animation: tl,
      anticipatePin: 1,
      onUpdate(self) {
        let i = 0;
        thresholds.forEach((t, k) => {
          if (self.progress >= t) i = k + 1;
        });
        setLook(i);
      },
    });
    setLook(0);
    steps.forEach((s, k) => s.addEventListener("click", () => scrollToY(st.start + (st.end - st.start) * centres[k])));
  }

  function spotlight(reduce) {
    const section = document.querySelector("[data-spotlight]");
    if (!section || reduce) return;
    gsap.fromTo(
      section.querySelector("[data-spot-img]"),
      { rotation: -6, y: 30 },
      {
        rotation: 3,
        y: -20,
        ease: "none",
        scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 1 },
      }
    );
  }
})();
