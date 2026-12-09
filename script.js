/* syaif. — Interactive Stage & Control Deck
   Persona pill (klik / panah keyboard) · magnetic dock (spring physics)
   kinetic type (scroll-velocity) · sticky impact · bento spring + 3D tilt
   v2: kursor mata · ripple · parallax · strip horizontal · misi jelajah ·
       mini-game Tangkap Sudut Pandang · easter egg */
(function () {
  "use strict";
  const html = document.documentElement;
  html.classList.add("js");
  const liveRegion = document.getElementById("liveRegion");
  function announce(msg) { if (liveRegion) liveRegion.textContent = msg; }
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
  let persona = "stage";
  const triedPersonas = {};   /* untuk misi "Mencoba keempat peran" */

  const pill = document.getElementById("personaPill");
  const pillWord = document.getElementById("personaWord");
  const personaDesc = document.getElementById("personaDesc");
  const deckRoles = document.querySelectorAll("[data-set-persona]");
  const deck = document.querySelector(".deck");

  function setPersona(key) {
    if (!PERSONAS[key]) return;
    persona = key;
    html.dataset.persona = key;
    triedPersonas[key] = true;
    if (ORDER.every(function (k) { return triedPersonas[k]; })) unlock("persona");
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
    announce("Peran: " + PERSONAS[key].word);
  }
  function cyclePersona(dir) {
    const i = ORDER.indexOf(persona);
    setPersona(ORDER[(i + dir + ORDER.length) % ORDER.length]);
  }

  if (pill) {
    /* Klik / tap untuk berganti peran */
    pill.addEventListener("click", function () { cyclePersona(1); });

    /* Keyboard: panah atas/bawah saat pill fokus */
    pill.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); cyclePersona(1); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); cyclePersona(-1); }
    });
  }
  deckRoles.forEach(function (b, idx) {
    b.addEventListener("click", function () { setPersona(b.dataset.setPersona); });
    b.addEventListener("keydown", function (e) {
      const n = deckRoles.length;
      let next = null;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (idx + 1) % n;
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (idx - 1 + n) % n;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = n - 1;
      if (next !== null) {
        e.preventDefault();
        setPersona(deckRoles[next].dataset.setPersona);
        deckRoles[next].focus();
      }
    });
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


  /* ================= Header, progress & scroll velocity ================= */
  const header = document.getElementById("siteHeader");
  const dockEl = document.getElementById("dock");
  const progressBar = document.getElementById("progressBar");
  const hero = document.getElementById("hero");
  let lastY = window.scrollY, scrollVel = 0;
  function onScrollFrame() {
    const y = window.scrollY;
    scrollVel = y - lastY;
    lastY = y;
    const heroBottom = hero ? hero.offsetTop + hero.offsetHeight - 90 : 400;
    header.classList.toggle("is-scrolled", y > heroBottom);
    if (dockEl && !reduced) {
      if (scrollVel > 3 && y > 260) dockEl.classList.add("is-hidden");
      else if (scrollVel < -3) dockEl.classList.remove("is-hidden");
    }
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
    announce(step.dataset.year + " — " + step.dataset.title);
  }
  if ("IntersectionObserver" in window) {
    const stepIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setImpact(en.target); });
    }, { threshold: 0, rootMargin: "-45% 0px -45% 0px" });
    steps.forEach(function (s) { stepIO.observe(s); });
  }

  /* ================= Dock — spring physics sungguhan ================= */
  const dock = dockEl;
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

  /* ================= Bento 3D tilt — khusus pointer halus (mouse);
     perangkat sentuh tidak diberi efek miring (audit M-04) ================= */
  if (!reduced && finePointer) {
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


  /* ============================================================
     LAPISAN INTERAKSI v2
     ============================================================ */

  /* ---- Toast & konfeti (dipakai misi & easter egg) ---- */
  const fxLayer = document.getElementById("fxLayer");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    const span = toastEl.querySelector("span:last-child");
    if (span) span.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3400);
    announce(msg);
  }
  function confetti(x, y, n) {
    if (!fxLayer || reduced) return;
    const colors = ["#D6EB78", "#E3DDEF", "#F4F3ED", "#D6EB78"];
    for (let i = 0; i < (n || 20); i++) {
      const c = document.createElement("i");
      c.className = "confetti";
      c.style.left = x + "px";
      c.style.top = y + "px";
      c.style.background = colors[i % colors.length];
      c.style.setProperty("--dx", (Math.random() * 320 - 160).toFixed(0) + "px");
      c.style.setProperty("--dy", (80 + Math.random() * 220).toFixed(0) + "px");
      c.style.setProperty("--rot", (Math.random() * 720 - 360).toFixed(0) + "deg");
      c.style.setProperty("--dur", (0.9 + Math.random() * 0.7).toFixed(2) + "s");
      fxLayer.appendChild(c);
      setTimeout(function () { c.remove(); }, 1700);
    }
  }

  /* ---- Misi jelajah (gamifikasi) ---- */
  const ACH = ["tour", "persona", "more", "strip", "game", "secret"];
  const QKEY = "syaif.quest.v1";
  let done = {};
  try { done = JSON.parse(localStorage.getItem(QKEY) || "{}") || {}; } catch (e) { done = {}; }
  const questItems = document.querySelectorAll("#questList li");
  const questBox = document.getElementById("quest");
  const questDoneEl = document.getElementById("questDone");
  const questBarEl = document.getElementById("questBar");
  const questChip = document.getElementById("questChip");
  const questChipN = document.getElementById("questChipN");
  const ACH_LABEL = {
    tour: "Semua bab dikunjungi",
    persona: "Keempat peran dicoba",
    more: "\u201cLihat semua\u201d dibuka",
    strip: "Strip angka diselesaikan",
    game: "Skor 8+ diraih",
    secret: "Menemukan mode rahasia"
  };
  function renderQuest(animate) {
    let n = 0;
    questItems.forEach(function (li) {
      const on = !!done[li.dataset.quest];
      li.classList.toggle("is-done", on);
      if (!on) return;
      n++;
      if (animate) { li.classList.remove("is-new"); void li.offsetWidth; li.classList.add("is-new"); }
      if (li.dataset.quest === "secret") {
        const label = li.querySelector(".q-label");
        if (label) label.textContent = ACH_LABEL.secret;
      }
    });
    if (questDoneEl) questDoneEl.textContent = String(n);
    if (questBarEl) {
      questBarEl.setAttribute("aria-valuenow", String(n));
      const fill = questBarEl.firstElementChild;
      if (fill) fill.style.width = (n / ACH.length * 100) + "%";
    }
    if (questChipN) questChipN.textContent = String(n);
    if (questChip) {
      questChip.setAttribute("aria-label", "Progres jelajah: " + n + " dari " + ACH.length + " — buka ruang main");
      questChip.classList.toggle("is-complete", n === ACH.length);
    }
    if (questBox) questBox.classList.toggle("is-complete", n === ACH.length);
  }
  function unlock(id) {
    if (!id || done[id]) return;
    done[id] = Date.now();
    try { localStorage.setItem(QKEY, JSON.stringify(done)); } catch (e) { /* penyimpanan tidak tersedia */ }
    renderQuest(true);
    toast("Misi selesai: " + (ACH_LABEL[id] || id));
    if (ACH.every(function (k) { return done[k]; })) {
      setTimeout(function () {
        toast("Semua misi selesai — lencana Kolektor milikmu.");
        confetti(window.innerWidth / 2, 110, 48);
      }, 1400);
    }
  }
  renderQuest(false);
  if (questChip) {
    questChip.addEventListener("click", function () {
      const target = document.getElementById("main");
      if (target) target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    });
  }
  /* Misi: semua bab dikunjungi */
  if ("IntersectionObserver" in window) {
    const seen = {};
    const tourIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        seen[en.target.id] = true;
        if (["stage", "impact", "studio", "tentang", "connect"].every(function (k) { return seen[k]; })) {
          unlock("tour");
          tourIO.disconnect();
        }
      });
    }, { rootMargin: "-35% 0px -35% 0px" });
    ["stage", "impact", "studio", "tentang", "connect"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) tourIO.observe(el);
    });
  }
  /* Misi: “Lihat semua” dibuka */
  document.querySelectorAll("details.more-box").forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open) unlock("more"); });
  });

  /* ---- Easter egg: logo diklik 5× atau kode Konami ---- */
  (function secretMode() {
    let clicks = 0, resetTimer = null;
    function hit(x, y) {
      clicks++;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(function () { clicks = 0; }, 4000);
      if (clicks < 5) return;
      clicks = 0;
      unlock("secret");
      const eyes = document.getElementById("cursorEyes");
      if (eyes && !reduced) { eyes.classList.remove("spin"); void eyes.offsetWidth; eyes.classList.add("spin"); }
      confetti(x || window.innerWidth / 2, y || 120, 32);
    }
    document.querySelectorAll(".brand, .footer-brand .brand-word").forEach(function (el) {
      el.addEventListener("click", function (e) { hit(e.clientX, e.clientY); });
    });
    const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let ki = 0;
    window.addEventListener("keydown", function (e) {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      ki = (k === KONAMI[ki]) ? ki + 1 : (k === KONAMI[0] ? 1 : 0);
      if (ki === KONAMI.length) {
        ki = 0;
        if (!done.secret) hit(window.innerWidth / 2, window.innerHeight / 2);
      }
    });
  })();

  /* ---- Ripple pada klik/ketuk ---- */
  if (fxLayer && !reduced) {
    window.addEventListener("pointerdown", function (e) {
      if (typeof e.button === "number" && e.button !== 0) return;
      const t = e.target;
      const dark = t && t.closest && t.closest(".hero, .section-forest, .site-footer, .dock, .game, .hs-panel.p-forest, .p-forest");
      const r = document.createElement("span");
      r.className = "ripple" + (dark ? " on-dark" : "");
      r.style.left = e.clientX + "px";
      r.style.top = e.clientY + "px";
      fxLayer.appendChild(r);
      setTimeout(function () { r.remove(); }, 750);
    }, { passive: true });
  }

  /* ---- Kursor mata: mengikuti pointer, pupil melihat ke kursor,
         berkedip & membesar di elemen interaktif (desktop saja) ---- */
  (function cursorEyes() {
    const el = document.getElementById("cursorEyes");
    if (!el || reduced || !finePointer || !window.matchMedia("(hover: hover)").matches) return;
    const pupils = el.querySelectorAll(".pupil");
    const OFF_X = 28, OFF_Y = -10;         /* posisi mata di samping kanan kursor */
    let mx = -200, my = -200, x = -200, y = -200, tx = -200, ty = -200;
    let seen = false, lastMove = 0, blinkTimer = null;

    function blink() {
      el.classList.remove("blink"); void el.offsetWidth; el.classList.add("blink");
      setTimeout(function () { el.classList.remove("blink"); }, 220);
    }
    (function loop(now) {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      /* Arah pandang: menuju pointer; bila diam lama, mata berkeliaran pelan */
      let dx, dy;
      if (now - lastMove > 3200) {
        dx = Math.sin(now / 700) * 40;
        dy = Math.cos(now / 900) * 30;
      } else {
        dx = mx - (x + 22);
        dy = my - (y + 10);
      }
      const d = Math.hypot(dx, dy) || 1;
      const amp = Math.min(1, d / 90) * 3.2;
      const t = "translate(" + (dx / d * amp).toFixed(2) + "px," + (dy / d * amp).toFixed(2) + "px)";
      pupils.forEach(function (p) { p.style.transform = t; });
      requestAnimationFrame(loop);
    })(performance.now());

    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      tx = mx + OFF_X; ty = my + OFF_Y;
      lastMove = performance.now();
      if (!seen) { seen = true; x = tx; y = ty; el.style.opacity = "1"; }
      const t = e.target;
      const hot = t && t.closest && t.closest("a, button, [role='button'], summary, [role='radio'], label");
      el.classList.toggle("is-hot", !!hot);
      const dark = t && t.closest && t.closest(".hero, .section-forest, .site-footer, .dock, .game, .hs-panel.p-forest");
      el.classList.toggle("is-dark", !!dark);
    }, { passive: true });
    document.addEventListener("mouseleave", function () { el.style.opacity = "0"; });
    document.addEventListener("mouseenter", function () { if (seen) el.style.opacity = "1"; });
    window.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse") blink();
    }, { passive: true });
    blinkTimer = setInterval(function () { if (Math.random() < 0.4) blink(); }, 3800);
    void blinkTimer;
  })();

  /* ---- Parallax dekorasi (transform saja; desktop; bukan reduced-motion) ---- */
  (function parallax() {
    const els = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
    if (!els.length || reduced || !finePointer) return;
    let vh = window.innerHeight, ticking = false;
    function update() {
      ticking = false;
      els.forEach(function (el) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -240 || r.top > vh + 240) return;
        const speed = parseFloat(el.dataset.parallax) || 0;
        const current = parseFloat(el.style.getPropertyValue("--py")) || 0;
        const mid = (r.top - current) + r.height / 2 - vh / 2;
        el.style.setProperty("--py", (-mid * speed).toFixed(1) + "px");
      });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { vh = window.innerHeight; update(); });
    update();
  })();

  /* ---- Strip horizontal "Dalam angka": sticky di desktop (gulir vertikal →
         gerak horizontal), geser native di mobile / tanpa JS / reduced-motion ---- */
  (function hscroll() {
    const section = document.getElementById("angka");
    const track = document.getElementById("hsTrack");
    const bar = document.getElementById("hsBar");
    const counter = document.getElementById("hsNow");
    if (!section || !track) return;
    const panels = track.querySelectorAll(".hs-panel");
    const mqDesk = window.matchMedia("(min-width:1024px)");
    let sticky = false, travel = 0;

    function measure() {
      sticky = !reduced && mqDesk.matches;
      section.classList.toggle("is-sticky", sticky);
      track.style.transform = "";
      if (sticky) {
        const last = panels[panels.length - 1];
        const padRight = parseFloat(getComputedStyle(track).paddingRight) || 0;
        const contentW = last.offsetLeft + last.offsetWidth + padRight;
        travel = Math.max(0, contentW - track.clientWidth);
        section.style.setProperty("--hs-h", Math.round(travel + window.innerHeight) + "px");
      } else {
        travel = 0;
        section.style.removeProperty("--hs-h");
      }
      update();
    }
    function update() {
      let p = 0;
      if (sticky) {
        const rect = section.getBoundingClientRect();
        const total = section.offsetHeight - window.innerHeight;
        p = total > 0 ? Math.max(0, Math.min(1, -rect.top / total)) : 0;
        track.style.transform = "translate3d(" + (-p * travel).toFixed(1) + "px,0,0)";
      } else {
        const max = track.scrollWidth - track.clientWidth;
        p = max > 0 ? track.scrollLeft / max : 0;
      }
      if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
      if (counter) {
        const idx = Math.min(panels.length, Math.round(p * (panels.length - 1)) + 1);
        counter.textContent = (idx < 10 ? "0" : "") + idx;
      }
      if (p > 0.985) unlock("strip");
    }
    window.addEventListener("scroll", function () { requestAnimationFrame(update); }, { passive: true });
    track.addEventListener("scroll", function () { requestAnimationFrame(update); }, { passive: true });
    window.addEventListener("resize", measure);
    if (mqDesk.addEventListener) mqDesk.addEventListener("change", measure); else mqDesk.addListener(measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
    setTimeout(measure, 700); /* setelah font web termuat & reveal selesai */
  })();

  /* ---- Mini-game: Tangkap Sudut Pandang (20 detik) ---- */
  (function miniGame() {
    const arena = document.getElementById("gameArena");
    const start = document.getElementById("gameStart");
    const btn = document.getElementById("gameBtn");
    const result = document.getElementById("gameResult");
    const scoreEl = document.getElementById("gameScore");
    const timeEl = document.getElementById("gameTime");
    const bestEl = document.getElementById("gameBest");
    if (!arena || !btn || !start) return;
    const DURATION = 20, TARGET = 8, GKEY = "syaif.game.best.v1";
    let best = parseInt(localStorage.getItem(GKEY) || "0", 10) || 0;
    if (bestEl) bestEl.textContent = best ? String(best) : "—";
    let running = false, score = 0, tLeft = DURATION, timer = null, spawner = null, orbs = [];
    const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/></svg>';
    const CLASSES = ["o-lime", "o-lilac", "o-paper"];
    function rand(min, max) { return min + Math.random() * (max - min); }
    function alive() { return orbs.filter(function (o) { return !o._gone; }).length; }

    function spawn() {
      if (!running || alive() >= 6) return;
      const o = document.createElement("button");
      o.type = "button";
      o.className = "orb " + CLASSES[Math.floor(Math.random() * CLASSES.length)];
      o.setAttribute("aria-label", "Sudut pandang — ketuk untuk menangkap");
      o.innerHTML = ICON;
      const aw = arena.clientWidth, ah = arena.clientHeight;
      o.style.left = rand(42, Math.max(43, aw - 42)) + "px";
      o.style.top = rand(42, Math.max(43, ah - 42)) + "px";
      if (!reduced) {
        o.classList.add("is-drift");
        o.style.setProperty("--dx0", rand(-14, -4).toFixed(0) + "px");
        o.style.setProperty("--dy0", rand(-10, 10).toFixed(0) + "px");
        o.style.setProperty("--dx1", rand(4, 14).toFixed(0) + "px");
        o.style.setProperty("--dy1", rand(-10, 10).toFixed(0) + "px");
        o.style.setProperty("--dur", rand(1.8, 3).toFixed(2) + "s");
        o._t = setTimeout(function () { expire(o); }, rand(1400, 2200));
      }
      o.addEventListener("pointerdown", function () { catchOrb(o); });
      o.addEventListener("click", function () { catchOrb(o); }); /* keyboard: Enter/Spasi */
      arena.appendChild(o);
      orbs.push(o);
    }
    function catchOrb(o) {
      if (!running || o._gone) return;
      o._gone = true;
      clearTimeout(o._t);
      score++;
      if (scoreEl) scoreEl.textContent = String(score);
      o.classList.add("is-caught");
      setTimeout(function () { o.remove(); }, 400);
      arena.classList.remove("is-hit"); void arena.offsetWidth; arena.classList.add("is-hit");
      if (score >= TARGET) unlock("game");
    }
    function expire(o) {
      if (o._gone) return;
      o._gone = true;
      o.classList.add("is-expired");
      setTimeout(function () { o.remove(); }, 320);
    }
    function clearOrbs() {
      orbs.forEach(function (o) { clearTimeout(o._t); o.remove(); });
      orbs = [];
    }
    function end() {
      running = false;
      clearInterval(timer);
      clearInterval(spawner);
      clearOrbs();
      let msg = "Waktu habis — skor " + score + ".";
      if (score > best) {
        best = score;
        try { localStorage.setItem(GKEY, String(best)); } catch (e) { /* abaikan */ }
        if (bestEl) bestEl.textContent = String(best);
        msg += " Rekor baru!";
      }
      msg += score >= TARGET ? " Refleks tajam — tidak ada sudut pandang yang luput." : " Coba lagi?";
      if (result) { result.textContent = msg; result.classList.add("show"); }
      start.classList.remove("is-hidden");
      btn.textContent = "Main lagi";
    }
    function startGame() {
      running = true;
      score = 0;
      tLeft = DURATION;
      if (scoreEl) scoreEl.textContent = "0";
      if (timeEl) timeEl.textContent = String(DURATION);
      if (result) result.classList.remove("show");
      start.classList.add("is-hidden");
      spawn();
      spawn();
      spawner = setInterval(spawn, reduced ? 650 : 520);
      timer = setInterval(function () {
        tLeft -= 0.1;
        if (tLeft <= 0) { tLeft = 0; if (timeEl) timeEl.textContent = "0"; end(); return; }
        if (timeEl) timeEl.textContent = String(Math.ceil(tLeft));
      }, 100);
    }
    btn.addEventListener("click", startGame);
    document.addEventListener("visibilitychange", function () { if (document.hidden && running) end(); });
  })();

  /* ================= Footer year ================= */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
