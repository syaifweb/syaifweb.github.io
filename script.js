/* syaif. — Interactive Stage & Control Deck
   Persona pill (klik / gulir / geser / panah) · magnetic dock (spring physics)
   kinetic type (scroll-velocity) · sticky impact · bento spring + 3D tilt */
(function () {
  "use strict";
  const html = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ================= Persona (Role-Switcher) ================= */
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
  const deck = document.querySelector(".deck");

  function setPersona(key) {
    if (!PERSONAS[key]) return;
    persona = key;
    html.dataset.persona = key;
    if (pillWord) pillWord.textContent = PERSONAS[key].word;
    if (personaDesc) {
      personaDesc.textContent = PERSONAS[key].desc;
      if (!reduced) { personaDesc.classList.remove("swap"); void personaDesc.offsetWidth; personaDesc.classList.add("swap"); }
    }
    if (pill && !reduced) { pill.classList.remove("swap"); void pill.offsetWidth; pill.classList.add("swap"); }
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
    /* Klik / tap (diabaikan bila baru selesai drag) */
    pill.addEventListener("click", function () {
      if (dragMoved) { dragMoved = false; return; }
      cyclePersona(1);
    });

    /* Gulir (mouse wheel / trackpad) tepat di atas pill — akumulasi delta, lalu ganti */
    let wheelAcc = 0, wheelTimer = null;
    function onWheel(e) {
      e.preventDefault();
      wheelAcc += e.deltaY;
      if (Math.abs(wheelAcc) >= 24) {
        cyclePersona(wheelAcc > 0 ? 1 : -1);
        wheelAcc = 0;
      }
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(function () { wheelAcc = 0; }, 180);
    }
    pill.addEventListener("wheel", onWheel, { passive: false });
    /* Sengaja tidak memasang wheel di seluruh Control Deck — agar gulir halaman tidak terjebak di hero. */

    /* Geser / drag vertikal (sentuh & mouse) pada pill */
    let dragY = null, dragMoved = false;
    pill.addEventListener("pointerdown", function (e) {
      dragY = e.clientY; dragMoved = false;
      try { pill.setPointerCapture(e.pointerId); } catch (err) {}
    });
    pill.addEventListener("pointermove", function (e) {
      if (dragY === null) return;
      const dy = e.clientY - dragY;
      if (Math.abs(dy) >= 34) {
        cyclePersona(dy < 0 ? 1 : -1); /* geser ke atas = peran berikutnya */
        dragY = e.clientY; dragMoved = true;
      }
    });
    ["pointerup", "pointercancel"].forEach(function (ev) {
      pill.addEventListener(ev, function () { dragY = null; });
    });
    /* Keyboard: panah atas/bawah saat pill fokus */
    pill.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); cyclePersona(1); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); cyclePersona(-1); }
    });
  }
  deckRoles.forEach(function (b) {
    b.addEventListener("click", function () { setPersona(b.dataset.setPersona); });
  });

  /* ================= Reveal (IO + fallback pemeriksa posisi) ================= */
  const revealEls = document.querySelectorAll(".reveal");
  function revealNow(el) { el.classList.add("in"); }
  if ("IntersectionObserver" in window) {
    const revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { revealNow(en.target); revealIO.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealEls.forEach(revealNow);
  }
  /* Jaring pengaman: periksa posisi tiap 350ms — tidak ada elemen yang tertinggal opacity:0 */
  const revealSafety = setInterval(function () {
    let pending = false;
    revealEls.forEach(function (el) {
      if (el.classList.contains("in")) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.96 && r.bottom > 0) revealNow(el);
      else pending = true;
    });
    if (!pending) clearInterval(revealSafety);
  }, 350);
  setTimeout(function () { clearInterval(revealSafety); }, 30000);

  /* ================= Skill bars ================= */
  const skillsEl = document.querySelector(".skills");
  if (skillsEl) {
    const fillSkills = function () {
      skillsEl.querySelectorAll(".bar i").forEach(function (bar) { bar.style.width = bar.dataset.w + "%"; });
    };
    if ("IntersectionObserver" in window) {
      const sIO = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { fillSkills(); sIO.disconnect(); } });
      }, { threshold: 0.25 });
      sIO.observe(skillsEl);
    } else fillSkills();
    setTimeout(fillSkills, 4000); /* fallback */
  }

  /* ================= Header, progress & scroll velocity ================= */
  const header = document.getElementById("siteHeader");
  const progressBar = document.getElementById("progressBar");
  const hero = document.getElementById("hero");
  let lastY = window.scrollY, scrollVel = 0;
  function onScrollFrame() {
    const y = window.scrollY;
    scrollVel = y - lastY;
    lastY = y;
    const heroBottom = hero ? hero.offsetTop + hero.offsetHeight - 90 : 400;
    header.classList.toggle("is-scrolled", y > heroBottom);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", function () {
    requestAnimationFrame(onScrollFrame);
  }, { passive: true });
  onScrollFrame();

  /* ================= Marquee & Kinetic — digerakkan animasi CSS,
     JS hanya menambah scrub mengikuti posisi scroll pada Stage =================
     Animasi dasar (mqMove/kinMove di CSS) selalu berjalan tanpa JS;
     wrapper .kinetic-scrub digeser JS sesuai progres section → efek
     scroll-linked yang terasa, tanpa bertabrakan dengan animasi CSS. */
  const kineticSection = document.getElementById("kinetic");
  const kineticScrub = document.getElementById("kineticScrub");
  function updateKineticScrub() {
    if (!kineticSection || !kineticScrub || reduced) return;
    const r = kineticSection.getBoundingClientRect();
    const vh = window.innerHeight;
    /* progress 0 → 1 saat section melintasi viewport */
    const p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
    kineticScrub.style.transform = "translateX(" + (-p * 300).toFixed(1) + "px)";
  }
  window.addEventListener("scroll", function () {
    requestAnimationFrame(updateKineticScrub);
  }, { passive: true });
  window.addEventListener("resize", updateKineticScrub);
  updateKineticScrub();

  /* Watchdog running-text: bila animasi CSS tidak berjalan di browser
     tertentu (animationName kosong), JS mengambil alih sebagai penggerak. */
  if (!reduced) {
    setTimeout(function () {
      const mq = document.getElementById("marqueeTrack");
      const kin = document.getElementById("kineticTrack");
      function cssAnimates(el) {
        if (!el) return false;
        const name = getComputedStyle(el).animationName;
        return name && name !== "none";
      }
      const needMq = mq && !cssAnimates(mq);
      const needKin = kin && !cssAnimates(kin);
      if (!needMq && !needKin) return;
      let mqOff = 0, kinOff = 0;
      function half(el) { return el && el.children[0] ? el.children[0].offsetWidth : 0; }
      (function drive() {
        if (needMq) {
          const h = half(mq);
          mqOff -= 1.15;
          if (h > 0) { while (mqOff <= -h) mqOff += h; while (mqOff > 0) mqOff -= h; }
          mq.style.transform = "translateX(" + mqOff + "px)";
        }
        if (needKin) {
          const h = half(kin);
          kinOff -= 1.35;
          if (h > 0) { while (kinOff <= -h) kinOff += h; while (kinOff > 0) kinOff -= h; }
          kin.style.transform = "translateX(" + kinOff + "px)";
        }
        requestAnimationFrame(drive);
      })();
    }, 900);
  }

  /* ================= Impact sticky scrollytelling ================= */
  const impactPanel = document.getElementById("impactPanel");
  const impactYear = document.getElementById("impactYear");
  const impactTitle = document.getElementById("impactTitle");
  const impactText = document.getElementById("impactText");
  const impactDots = document.querySelectorAll(".impact-dots span");
  const impactIcons = document.querySelectorAll(".impact-icon-item");
  const steps = document.querySelectorAll(".step");
  function setImpact(step) {
    if (!impactPanel || !step) return;
    impactYear.textContent = step.dataset.year;
    impactTitle.textContent = step.dataset.title;
    impactText.textContent = step.dataset.text;
    if (!reduced) { impactPanel.classList.remove("swap"); void impactPanel.offsetWidth; impactPanel.classList.add("swap"); }
    const idx = Array.prototype.indexOf.call(steps, step);
    impactDots.forEach(function (d, i) { d.classList.toggle("is-on", i === idx); });
    impactIcons.forEach(function (ic, i) { ic.classList.toggle("is-on", i === idx); });
  }
  if ("IntersectionObserver" in window) {
    const stepIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setImpact(en.target); });
    }, { threshold: 0, rootMargin: "-45% 0px -45% 0px" });
    steps.forEach(function (s) { stepIO.observe(s); });
  }

  /* ================= Dock — spring physics sungguhan ================= */
  const dock = document.getElementById("dock");
  const dockItems = dock ? Array.prototype.slice.call(dock.querySelectorAll(".dock-item")) : [];
  const dockState = dockItems.map(function () { return { x: 1, v: 0, target: 1 }; });
  let mouseX = -9999, mouseY = -9999, mouseInside = false;

  if (dock && !reduced) {
    window.addEventListener("mousemove", function (e) {
      mouseX = e.clientX; mouseY = e.clientY; mouseInside = true;
    }, { passive: true });
    document.addEventListener("mouseleave", function () { mouseInside = false; });

    (function dockLoop() {
      const dr = dock.getBoundingClientRect();
      const nearDock = mouseInside && mouseY > dr.top - 90 && mouseY < dr.bottom + 40 &&
                       mouseX > dr.left - 90 && mouseX < dr.right + 90;
      dockItems.forEach(function (item, i) {
        const st = dockState[i];
        let target = 1;
        if (nearDock) {
          const r = item.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const dist = Math.abs(mouseX - cx);
          const range = 120;
          const t = Math.max(0, 1 - dist / range);
          target = 1 + t * t * 0.45; /* puncak ~1.45x */
        }
        target = Math.max(target, st.focusTarget || 1);
        /* Integrator pegas: akselerasi menuju target + redaman = pantulan membal */
        st.v += (target - st.x) * 0.16;
        st.v *= 0.64;
        st.x += st.v;
        const lift = (st.x - 1) * 30;
        item.style.transform = "scale(" + st.x.toFixed(4) + ") translateY(" + (-lift).toFixed(2) + "px)";
      });
      requestAnimationFrame(dockLoop);
    })();
  }

  /* Fokus keyboard: ikon yang difokuskan ikut membesar */
  dockItems.forEach(function (item, i) {
    item.addEventListener("focus", function () { dockState[i].focusTarget = 1.3; });
    item.addEventListener("blur", function () { dockState[i].focusTarget = 1; });
    item.addEventListener("click", function () {
      const target = document.getElementById(item.dataset.target);
      if (target) target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      if (item.dataset.personaLink) setPersona(item.dataset.personaLink);
    });
  });
  if ("IntersectionObserver" in window) {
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
  }

  /* ================= Bento 3D tilt (halus via lerp, sentuh didukung) ================= */
  if (!reduced) {
    document.querySelectorAll(".tilt").forEach(function (card) {
      let trx = 0, try_ = 0, crx = 0, cry = 0, rafId = null;
      function render() {
        crx += (trx - crx) * 0.14;
        cry += (try_ - cry) * 0.14;
        card.style.transform = "perspective(900px) rotateY(" + cry.toFixed(2) + "deg) rotateX(" + (-crx).toFixed(2) + "deg) translateY(-3px)";
        if (Math.abs(trx - crx) > 0.02 || Math.abs(try_ - cry) > 0.02) {
          rafId = requestAnimationFrame(render);
        } else {
          rafId = null;
          if (trx === 0 && try_ === 0) card.style.transform = "";
        }
      }
      function kick() { if (!rafId) rafId = requestAnimationFrame(render); }
      function aim(e) {
        const r = card.getBoundingClientRect();
        try_ = ((e.clientX - r.left) / r.width - 0.5) * 10;
        trx = ((e.clientY - r.top) / r.height - 0.5) * 10;
        kick();
      }
      card.addEventListener("pointermove", function (e) {
        if (e.pointerType === "mouse" || e.buttons) aim(e);
      });
      card.addEventListener("pointerdown", aim);
      card.addEventListener("pointerleave", function () { trx = 0; try_ = 0; kick(); });
      card.addEventListener("pointerup", function () { trx = 0; try_ = 0; kick(); });
    });
  }

  /* ================= Footer year ================= */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
