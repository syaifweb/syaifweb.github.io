/* syaif. — Interactive Stage & Control Deck
   Persona pill · magnetic dock · kinetic type · sticky impact · bento tilt */
(function () {
  "use strict";
  const html = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Persona (Role-Switcher) ---------- */
  const PERSONAS = {
    diskusi: {
      word: "pendengar & teman diskusi",
      desc: "Pendengar dan teman berdiskusi yang baik — membuka ruang untuk lebih dari satu sudut pandang, sebelum kita menyimpulkan bersama."
    },
    stage: {
      word: "pembicara & pendebat",
      desc: "Dari panggung debat nasional hingga forum diskusi — argumen yang jernih, disampaikan dengan berwibawa namun hangat."
    },
    impact: {
      word: "pelayan publik",
      desc: "Pengalaman pelayanan publik dan perbaikan layanan — bergerak berarti, berangkat dari konteks nyata."
    },
    studio: {
      word: "perancang visual & web",
      desc: "Menerjemahkan gagasan menjadi visual dan pengalaman digital yang berguna — sisi eksekusi kreatif saya."
    }
  };
  const ORDER = ["diskusi", "stage", "impact", "studio"];
  let persona = "diskusi";

  const pill = document.getElementById("personaPill");
  const pillWord = document.getElementById("personaWord");
  const personaDesc = document.getElementById("personaDesc");
  const deckRoles = document.querySelectorAll("[data-set-persona]");

  function setPersona(key, opts) {
    if (!PERSONAS[key]) return;
    persona = key;
    html.dataset.persona = key;
    if (pillWord) pillWord.textContent = PERSONAS[key].word;
    if (personaDesc) {
      personaDesc.textContent = PERSONAS[key].desc;
      if (!reduced) { personaDesc.classList.remove("swap"); void personaDesc.offsetWidth; personaDesc.classList.add("swap"); }
    }
    if (pill && !reduced && (!opts || !opts.quiet)) {
      pill.classList.remove("swap"); void pill.offsetWidth; pill.classList.add("swap");
    }
    deckRoles.forEach(function (b) {
      const on = b.dataset.setPersona === key;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-checked", on ? "true" : "false");
    });
  }
  function cyclePersona(dir) {
    const i = ORDER.indexOf(persona);
    setPersona(ORDER[(i + dir + ORDER.length) % ORDER.length]);
  }
  if (pill) {
    pill.addEventListener("click", function () { cyclePersona(1); });
    pill.addEventListener("wheel", function (e) {
      e.preventDefault();
      cyclePersona(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });
  }
  deckRoles.forEach(function (b) {
    b.addEventListener("click", function () { setPersona(b.dataset.setPersona); });
  });

  /* ---------- Reveal on scroll (staggered spring) ---------- */
  const revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); revealIO.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".reveal").forEach(function (el) { revealIO.observe(el); });

  /* ---------- Skill bars ---------- */
  const skillIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.querySelectorAll(".bar i").forEach(function (bar) {
          bar.style.width = bar.dataset.w + "%";
        });
        skillIO.unobserve(en.target);
      }
    });
  }, { threshold: 0.3 });
  document.querySelectorAll(".skills").forEach(function (el) { skillIO.observe(el); });

  /* ---------- Header state + progress ---------- */
  const header = document.getElementById("siteHeader");
  const progressBar = document.getElementById("progressBar");
  const hero = document.getElementById("hero");
  function onScrollHeader() {
    const y = window.scrollY;
    const heroBottom = hero ? hero.offsetTop + hero.offsetHeight - 90 : 400;
    header.classList.toggle("is-scrolled", y > heroBottom);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
  }

  /* ---------- Kinetic marquee (scroll-velocity aware) ---------- */
  const marqueeTrack = document.getElementById("marqueeTrack");
  let mqOffset = 0, mqHalf = 0, lastY = window.scrollY, velocity = 0;
  function measureMarquee() {
    if (marqueeTrack && marqueeTrack.children[0]) mqHalf = marqueeTrack.children[0].offsetWidth;
  }
  measureMarquee();
  window.addEventListener("resize", measureMarquee);

  /* ---------- Stage kinetic typography (scroll-linked) ---------- */
  const kinetic = document.querySelector(".kinetic");
  const kineticTrack = document.getElementById("kineticTrack");
  function updateKinetic() {
    if (!kinetic || !kineticTrack || reduced) return;
    const r = kinetic.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = (vh - r.top) / (vh + r.height); // 0 → 1 through viewport
    const clamped = Math.max(0, Math.min(1, progress));
    const shift = clamped * Math.min(340, kineticTrack.scrollWidth * 0.22);
    kineticTrack.style.transform = "translateX(" + (-shift) + "px)";
  }

  /* ---------- Impact sticky scrollytelling ---------- */
  const impactPanel = document.getElementById("impactPanel");
  const impactYear = document.getElementById("impactYear");
  const impactTitle = document.getElementById("impactTitle");
  const impactText = document.getElementById("impactText");
  const impactDots = document.querySelectorAll(".impact-dots span");
  const steps = document.querySelectorAll(".step");
  function setImpact(step) {
    if (!impactPanel || !step) return;
    impactYear.textContent = step.dataset.year;
    impactTitle.textContent = step.dataset.title;
    impactText.textContent = step.dataset.text;
    if (!reduced) { impactPanel.classList.remove("swap"); void impactPanel.offsetWidth; impactPanel.classList.add("swap"); }
    const idx = Array.prototype.indexOf.call(steps, step);
    impactDots.forEach(function (d, i) { d.classList.toggle("is-on", i === idx); });
  }
  const stepIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) setImpact(en.target); });
  }, { threshold: 0.45, rootMargin: "-15% 0px -15% 0px" });
  steps.forEach(function (s) { stepIO.observe(s); });

  /* ---------- Scroll loop: header, velocity, marquee, kinetic ---------- */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      const y = window.scrollY;
      velocity = y - lastY;
      lastY = y;
      onScrollHeader();
      updateKinetic();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScrollHeader();

  if (!reduced && marqueeTrack) {
    (function marqueeLoop() {
      velocity *= 0.92; // decay
      const speed = 0.55 + Math.min(Math.abs(velocity), 60) * 0.045;
      mqOffset -= speed;
      if (mqHalf > 0 && mqOffset <= -mqHalf) mqOffset += mqHalf;
      if (mqHalf > 0 && mqOffset > 0) mqOffset -= mqHalf;
      marqueeTrack.style.transform = "translateX(" + mqOffset + "px)";
      requestAnimationFrame(marqueeLoop);
    })();
  }

  /* ---------- Dock: magnetic magnification + active section ---------- */
  const dock = document.getElementById("dock");
  const dockItems = dock ? dock.querySelectorAll(".dock-item") : [];
  if (dock && finePointer && !reduced) {
    dock.addEventListener("mousemove", function (e) {
      dockItems.forEach(function (item) {
        const r = item.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const dist = Math.abs(e.clientX - cx);
        const range = 110;
        const t = Math.max(0, 1 - dist / range);
        const scale = 1 + t * t * 0.42;
        const lift = t * t * 12;
        item.style.transform = "scale(" + scale + ") translateY(" + (-lift) + "px)";
      });
    });
    dock.addEventListener("mouseleave", function () {
      dockItems.forEach(function (item) { item.style.transform = ""; });
    });
  }
  dockItems.forEach(function (item) {
    item.addEventListener("click", function () {
      const target = document.getElementById(item.dataset.target);
      if (target) target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      if (item.dataset.personaLink) setPersona(item.dataset.personaLink);
    });
  });
  const dockIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        dockItems.forEach(function (item) {
          item.classList.toggle("is-active", item.dataset.target === en.target.id);
        });
      }
    });
  }, { rootMargin: "-40% 0px -45% 0px" });
  ["stage", "impact", "studio", "connect"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) dockIO.observe(el);
  });

  /* ---------- Bento 3D tilt ---------- */
  if (finePointer && !reduced) {
    document.querySelectorAll(".tilt").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateY(" + (px * 9) + "deg) rotateX(" + (-py * 9) + "deg) translateY(-3px)";
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* ---------- Listen: speechSynthesis (no fake audio file) ---------- */
  const QUOTE = "Kadang, persoalan terasa rumit karena kita melihatnya dari satu sisi. Mari buka sudut pandang lain.";
  const listenBtn = document.getElementById("listenBtn");
  const listenLabel = document.getElementById("listenLabel");
  const listenNote = document.getElementById("listenNote");
  const floatPlayer = document.getElementById("floatPlayer");
  const supported = "speechSynthesis" in window;
  if (!supported && listenNote) {
    listenNote.textContent = "Browser ini tidak mendukung text-to-speech — kutipan tetap dapat dibaca pada teks kinetik di atas.";
    if (listenBtn) listenBtn.disabled = true;
    if (floatPlayer) floatPlayer.hidden = true;
  }
  function stopSpeech() {
    if (supported) window.speechSynthesis.cancel();
    [listenBtn, floatPlayer].forEach(function (b) { if (b) b.setAttribute("aria-pressed", "false"); });
    if (listenLabel) listenLabel.textContent = "Dengarkan kutipan ini";
  }
  function toggleSpeech() {
    if (!supported) return;
    if (window.speechSynthesis.speaking) { stopSpeech(); return; }
    const u = new SpeechSynthesisUtterance(QUOTE);
    u.lang = "id-ID";
    u.rate = 0.96;
    u.onend = stopSpeech;
    u.onerror = stopSpeech;
    [listenBtn, floatPlayer].forEach(function (b) { if (b) b.setAttribute("aria-pressed", "true"); });
    if (listenLabel) listenLabel.textContent = "Sedang memutar… ketuk untuk berhenti";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }
  if (listenBtn) listenBtn.addEventListener("click", toggleSpeech);
  if (floatPlayer) floatPlayer.addEventListener("click", toggleSpeech);

  /* Floating player appears while Stage is in view */
  const stageEl = document.getElementById("stage");
  if (floatPlayer && stageEl && supported) {
    const fpIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        floatPlayer.hidden = !en.isIntersecting;
      });
    }, { threshold: 0.08 });
    fpIO.observe(stageEl);
  }

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
