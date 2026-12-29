(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* -------------------------------------------------------------------------
     0. Once-per-Session Minimalist Preloader (xplict inspired)
     ------------------------------------------------------------------------- */
  const introLoader = document.getElementById("intro-loader");
  if (introLoader) {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem("sk_intro_seen") === "1";
    } catch {
      seen = false;
    }
    if (seen || reducedMotion) {
      introLoader.classList.add("is-done");
    } else {
      window.setTimeout(() => {
        introLoader.classList.add("is-done");
        try {
          window.sessionStorage.setItem("sk_intro_seen", "1");
        } catch {
          // ignore storage restrictions
        }
      }, 850);
    }
  }

  /* -------------------------------------------------------------------------
     0b. Top Scroll Progress Hairline + Floating Back-to-Top Button
     ------------------------------------------------------------------------- */
  const scrollBar = document.getElementById("scroll-progress");
  const backToTop = document.getElementById("back-to-top");
  const updateScrollUI = () => {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    if (scrollBar) scrollBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    if (backToTop) backToTop.classList.toggle("is-visible", window.scrollY > 520);
  };
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();
  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });

  /* -------------------------------------------------------------------------
     0c. Ambient Radial Spotlight on Dark CAD Surfaces
     ------------------------------------------------------------------------- */
  if (finePointer && !reducedMotion) {
    document.querySelectorAll(".cad-dark").forEach((surface) => {
      surface.classList.add("spotlight-surface");
      surface.addEventListener(
        "pointermove",
        (e) => {
          const rect = surface.getBoundingClientRect();
          surface.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(0)}px`);
          surface.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(0)}px`);
          surface.classList.add("is-spot-active");
        },
        { passive: true }
      );
      surface.addEventListener("pointerleave", () => {
        surface.classList.remove("is-spot-active");
      });
    });
  }

  /* -------------------------------------------------------------------------
     1. Cooth × Minoic Dual-Layer Interactive Custom Cursor
        (Concentric filled core + trailing outer stroke ring + hover labels)
     ------------------------------------------------------------------------- */
  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  const label = document.getElementById("cursor-label");

  if (finePointer && dot && ring && label) {
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let active = false;

    const enableCursor = () => {
      if (!active) {
        active = true;
        document.body.classList.add("has-custom-cursor");
      }
    };

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        enableCursor();
        targetX = e.clientX;
        targetY = e.clientY;
        dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;

        if (reducedMotion) {
          ring.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
        }
      },
      { passive: true }
    );

    window.addEventListener("pointerdown", () => document.body.classList.add("cursor-down"));
    window.addEventListener("pointerup", () => document.body.classList.remove("cursor-down"));
    document.addEventListener("mouseleave", () => document.body.classList.remove("has-custom-cursor"));
    document.addEventListener("mouseenter", () => {
      if (active) document.body.classList.add("has-custom-cursor");
    });

    const interactiveSelector = "a, button, [data-cursor]";
    document.addEventListener("pointerover", (e) => {
      const target = e.target.closest(interactiveSelector);
      if (!target) return;
      const text = target.getAttribute("data-cursor");
      if (target.id === "showcase-preview" || target.classList.contains("process-col")) {
        document.body.classList.add("cursor-reticle");
        document.body.classList.remove("cursor-hover");
        label.textContent = text || "";
      } else {
        document.body.classList.add("cursor-hover");
        document.body.classList.remove("cursor-reticle");
        label.textContent = text || "VIEW";
      }
    });

    document.addEventListener("pointerout", (e) => {
      const target = e.target.closest(interactiveSelector);
      if (!target) return;
      if (!e.relatedTarget || !e.relatedTarget.closest(interactiveSelector)) {
        document.body.classList.remove("cursor-hover", "cursor-reticle");
        label.textContent = "";
      }
    });

    if (!reducedMotion) {
      const tick = () => {
        ringX += (targetX - ringX) * 0.16;
        ringY += (targetY - ringY) * 0.16;
        ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
        window.requestAnimationFrame(tick);
      };
      tick();
    }
  }

  /* -------------------------------------------------------------------------
     2. Adaptive Pill Header Theme (dark vs light section behind header)
     ------------------------------------------------------------------------- */
  const header = document.getElementById("site-header");
  const themedSections = [...document.querySelectorAll("section[id]")];

  const syncHeaderTheme = () => {
    if (!header) return;
    const probeY = 60;
    let onDark = true;
    for (const sec of themedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom >= probeY) {
        onDark = sec.classList.contains("cad-dark") || sec.classList.contains("section-difference");
        break;
      }
    }
    header.classList.toggle("is-on-dark", onDark);
    header.classList.toggle("is-on-light", !onDark);
  };

  window.addEventListener("scroll", syncHeaderTheme, { passive: true });
  syncHeaderTheme();

  /* -------------------------------------------------------------------------
     3. CAD Blueprint Grid Toggle (Cooth Mode Switch)
     ------------------------------------------------------------------------- */
  const modeSwitch = document.getElementById("mode-switch");
  modeSwitch?.addEventListener("click", () => {
    const enabled = document.body.classList.toggle("theme-cad");
    modeSwitch.setAttribute("aria-checked", String(enabled));
  });

  /* -------------------------------------------------------------------------
     4. Mobile Drawer
     ------------------------------------------------------------------------- */
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const setMobileOpen = (open) => {
    if (!mobileBtn || !mobileDrawer) return;
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    mobileBtn.setAttribute("aria-expanded", String(open));
  };

  mobileBtn?.addEventListener("click", () => {
    setMobileOpen(!mobileDrawer?.classList.contains("is-open"));
  });
  mobileDrawer?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => setMobileOpen(false));
  });

  /* -------------------------------------------------------------------------
     5. Minoic Hero Reticle Telemetry Cycling
     ------------------------------------------------------------------------- */
  const readout = document.getElementById("reticle-readout");
  const readouts = [
    "Observing… 86 features",
    "VeriScope · 24 rules active",
    "JavaHire · 0 web asset files",
    "SpeakSense · 23 ms Praat F0",
    "ESP32 · Isolation Forest OK",
  ];
  let rIdx = 0;
  if (readout && !reducedMotion) {
    window.setInterval(() => {
      rIdx = (rIdx + 1) % readouts.length;
      readout.textContent = readouts[rIdx];
    }, 3200);
  }

  /* -------------------------------------------------------------------------
     6. Selected Work Interactive Showcase (Cooth List × Minoic Preview Card)
     ------------------------------------------------------------------------- */
  const PROJECTS = {
    veriscope: {
      idx: "01",
      eyebrow: "SIH26261 · REGULATORY AI",
      metric: "24",
      unit: "rules",
      title: "Evidence-grounded AI copilot for AICTE institutional validation.",
      desc: "Eliminates manual cross-checking across Land Deeds, Fire Safety NOCs, Building Certificates, and Affiliation Orders using multi-tier spatial OCR (pdfplumber → Tesseract → Groq Vision fallback), 24 deterministic APH 2024–27 rules with exact bounding-box provenance, prompt-injection defense, and a SHA-256 hash-chained Merkle audit trail.",
      tags: ["Python 3.12", "React 19", "TypeScript", "Docker", "153 Tests"],
      meta1: "Lead Systems & AI Engineer",
      meta2: "Hard-gated human approval",
      live: "https://veriscope-pi.vercel.app",
      repo: "https://github.com/suryakrishna17/Veriscope",
    },
    speaksense: {
      idx: "02",
      eyebrow: "CLINICAL DSP · V3.2",
      metric: "99+",
      unit: "languages",
      title: "Universal speech diagnostic engine & acoustic telemetry studio.",
      desc: "Extracts 86 language-agnostic vocal biomarkers (true dB shimmer, jitter, HNR, F0 contours, formants, MFCCs, SNR) in under 0.5 s within Render Free's 512 MB RAM budget. v3.2 adds SHA-256 caching, Redis async workers, optional Postgres store, Prometheus metrics, Groq Whisper ASR + English translation, and 5 speaker-disjoint ML ensembles.",
      tags: ["FastAPI", "Praat C++", "Groq Whisper", "Redis", "React 19"],
      meta1: "23 ms pitch vs 5.16 s librosa",
      meta2: "96.6% age · 92.5% gender CV",
      live: "https://speak-sense-eight.vercel.app",
      repo: "https://github.com/suryakrishna17/SpeakSense",
    },
    javahire: {
      idx: "03",
      eyebrow: "PURE JVM · FULL-STACK",
      metric: "65",
      unit: "Java files",
      title: "100% pure-Java job portal with zero HTML, CSS, or JS files.",
      desc: "Built completely inside Java 25 LTS with a custom XSS-safe HTML5 AST DSL (Html.java), Java-served stylesheets and SVG icons, Virtual Threads, live multi-API job aggregation across 12 categories, BCrypt(12), magic-byte upload checks, Flyway + Neon PostgreSQL 18, RFC 7807 errors, and OpenAPI 3.1 Swagger UI.",
      tags: ["Java 25 LTS", "Spring Boot 4", "PostgreSQL 18", "Flyway", "OpenAPI 3.1"],
      meta1: "Virtual Threads runtime",
      meta2: "0 .html / .css / .js files",
      live: "https://javahire-job-portal.onrender.com",
      repo: "https://github.com/suryakrishna17/JavaHire",
    },
    astrum: {
      idx: "04",
      eyebrow: "EDGE · WORKERS AI",
      metric: "337",
      unit: "bindus",
      title: "Dual-tradition astrology & 78-card tarot observatory.",
      desc: "Combines JPL/VSOP87 ephemeris calculations across Western Tropical (Whole Sign, Placidus, 90-day transit peaks) and Vedic Sidereal (D1/D9/D10/SR Kundli, 3-level Vimshottari Dasha, 337-bindu Ashtakavarga, Panchang, Kundli Milan) with Cloudflare Workers AI streaming, historical-DST geocoding, and SSRF/CSP hardening.",
      tags: ["React 19", "TypeScript", "Cloudflare Workers", "Workers AI", "Tailwind v4"],
      meta1: "astronomy-engine math core",
      meta2: "Multi-provider AI + local fallback",
      live: "https://astrumoracle.sk17.workers.dev",
      repo: "https://github.com/suryakrishna17/AstrumOracle",
    },
    evguard: {
      idx: "05",
      eyebrow: "EDGE-AI · SDG 7",
      metric: "ESP32",
      unit: "C++",
      title: "EV battery monitoring & dual-paradigm fault diagnosis.",
      desc: "5th-semester BMSCE mini project (with Saachi R Katti, Rohan Raghu Prasad & Rudra Singh, guided by Dr. Umadevi V). Pairs a zero-dependency C++ Isolation Forest header on ESP32 (verified for bit-level parity) with server-side Random Forest & XGBoost 6-class diagnostics, live Wi-Fi/Serial BMS telemetry, and a 24-page LaTeX/PDF report.",
      tags: ["ESP32 C++", "FastAPI", "XGBoost", "Isolation Forest", "React 19"],
      meta1: "6 fault classes · 240 rows",
      meta2: "Guarded unsupervised retraining",
      live: null,
      repo: "https://github.com/suryakrishna17/Mini_Project",
    },
    resqnet: {
      idx: "06",
      eyebrow: "DISASTER RESPONSE · APK",
      metric: "SOS",
      unit: "8 types",
      title: "Cross-platform offline-first emergency coordination network.",
      desc: "Convertible to an Android APK via Capacitor v7. Supports one-tap & voice-triggered SOS ('Send SOS', 'Find shelter', 'Call ambulance'), Leaflet/OpenStreetMap hazard layers, crowdsourced hazard voting, Low Power Mode, EN/HI/TA switching, offline queue auto-sync, rule-based first-aid chat, and simulated damage-severity workflow.",
      tags: ["React 18", "Leaflet", "Capacitor v7", "Firebase / FCM", "Offline Sync"],
      meta1: "EN / HI / TA multilingual",
      meta2: "Optional Firestore + FCM",
      live: null,
      repo: "https://github.com/suryakrishna17/ResQNet",
    },
  };

  const scItems = [...document.querySelectorAll(".sc-item")];
  const spEyebrow = document.getElementById("sp-eyebrow");
  const spMetric = document.getElementById("sp-metric");
  const spWatermark = document.getElementById("sp-watermark");
  const spTitle = document.getElementById("sp-title");
  const spDesc = document.getElementById("sp-desc");
  const spTags = document.getElementById("sp-tags");
  const spMeta1 = document.getElementById("sp-meta-1");
  const spMeta2 = document.getElementById("sp-meta-2");
  const spLive = document.getElementById("sp-live");
  const spRepo = document.getElementById("sp-repo");

  const selectProject = (id) => {
    const p = PROJECTS[id];
    if (!p) return;

    scItems.forEach((btn) => {
      const active = btn.dataset.id === id;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (spEyebrow) spEyebrow.textContent = p.eyebrow;
    if (spWatermark) spWatermark.textContent = p.idx;
    if (spTitle) spTitle.textContent = p.title;
    if (spDesc) spDesc.textContent = p.desc;
    if (spMeta1) spMeta1.textContent = p.meta1;
    if (spMeta2) spMeta2.textContent = p.meta2;

    if (spMetric) {
      spMetric.textContent = "";
      spMetric.appendChild(document.createTextNode(p.metric + " "));
      const sm = document.createElement("small");
      sm.textContent = p.unit;
      spMetric.appendChild(sm);
    }

    if (spTags) {
      spTags.textContent = "";
      p.tags.forEach((tag) => {
        const span = document.createElement("span");
        span.className = "tag-pill";
        span.textContent = tag;
        spTags.appendChild(span);
      });
    }

    if (spLive) {
      if (p.live) {
        spLive.href = p.live;
        spLive.style.display = "inline-flex";
      } else {
        spLive.style.display = "none";
      }
    }
    if (spRepo) spRepo.href = p.repo;
  };

  scItems.forEach((btn) => {
    btn.addEventListener("click", () => selectProject(btn.dataset.id));
  });

  /* Filter pills */
  const filterPills = [...document.querySelectorAll(".fpill")];
  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const filter = pill.dataset.filter;
      filterPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-selected", String(active));
      });

      let firstVisible = null;
      scItems.forEach((btn) => {
        const cats = (btn.dataset.cat || "").split(/\s+/);
        const match = filter === "all" || cats.includes(filter);
        btn.classList.toggle("is-hidden", !match);
        if (match && !firstVisible) firstVisible = btn;
      });

      const activeHidden = scItems.find((b) => b.classList.contains("is-active") && b.classList.contains("is-hidden"));
      if (activeHidden && firstVisible) selectProject(firstVisible.dataset.id);
    });
  });

  /* -------------------------------------------------------------------------
     7. Cooth FAQ / Experience Accordion
     ------------------------------------------------------------------------- */
  const faqItems = [...document.querySelectorAll(".faq-item")];
  faqItems.forEach((item) => {
    const q = item.querySelector(".faq-q");
    q?.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      faqItems.forEach((other) => {
        if (other !== item) {
          other.classList.remove("is-open");
          other.querySelector(".faq-q")?.setAttribute("aria-expanded", "false");
        }
      });
      item.classList.toggle("is-open", willOpen);
      q.setAttribute("aria-expanded", String(willOpen));
    });
  });

  /* -------------------------------------------------------------------------
     8. Copy Email Helper + Toast
     ------------------------------------------------------------------------- */
  const toast = document.getElementById("toast");
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-show"), 2600);
  };

  const copyEmail = async () => {
    const email = "suryakrishnalko@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      showToast(`COPIED · ${email}`);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  document.getElementById("copy-email-btn")?.addEventListener("click", copyEmail);
  document.getElementById("copy-email-top")?.addEventListener("click", copyEmail);

  /* -------------------------------------------------------------------------
     9. Live GitHub Stats Badge (safe fallback if rate-limited / offline)
     ------------------------------------------------------------------------- */
  const ghStatsText = document.getElementById("gh-stats-text");
  if (ghStatsText && window.fetch) {
    window
      .fetch("https://api.github.com/users/suryakrishna17", {
        headers: { Accept: "application/vnd.github+json" },
      })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || typeof data.public_repos !== "number") return;
        const updated = data.updated_at
          ? new Date(data.updated_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })
          : "Dec 2026";
        ghStatsText.textContent = `${data.public_repos} public repos · updated ${updated}`;
      })
      .catch(() => {
        // retain hardcoded fallback text
      });
  }

  /* -------------------------------------------------------------------------
     10. Interactive Radar Vertex Readout
     ------------------------------------------------------------------------- */
  const radarReadout = document.getElementById("radar-readout");
  document.querySelectorAll(".radar-pt").forEach((pt) => {
    pt.addEventListener("pointerenter", () => {
      if (radarReadout) radarReadout.textContent = pt.getAttribute("data-label") || "ALL DOMAINS";
    });
    pt.addEventListener("pointerleave", () => {
      if (radarReadout) radarReadout.textContent = "ALL DOMAINS";
    });
  });

  /* -------------------------------------------------------------------------
     11. /now Modal & Hidden Easter Egg (whoami / codeio / // sk)
     ------------------------------------------------------------------------- */
  const nowModal = document.getElementById("now-modal");
  const easterModal = document.getElementById("easter-modal");

  const setDialogOpen = (modal, open) => {
    if (!modal) return;
    modal.hidden = !open;
    if (open) {
      modal.querySelector("[data-close-modal]")?.focus();
    }
  };

  document.getElementById("open-now-btn")?.addEventListener("click", () => setDialogOpen(nowModal, true));
  document.getElementById("easter-trigger")?.addEventListener("click", () => setDialogOpen(easterModal, true));

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-close-modal");
      setDialogOpen(document.getElementById(id), false);
    });
  });

  [nowModal, easterModal].forEach((m) => {
    m?.addEventListener("click", (e) => {
      if (e.target === m) setDialogOpen(m, false);
    });
  });

  let keyBuf = "";
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (nowModal && !nowModal.hidden) setDialogOpen(nowModal, false);
      if (easterModal && !easterModal.hidden) setDialogOpen(easterModal, false);
      return;
    }
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.length === 1) {
      keyBuf = (keyBuf + e.key.toLowerCase()).slice(-8);
      if (keyBuf.endsWith("whoami") || keyBuf.endsWith("codeio")) {
        keyBuf = "";
        setDialogOpen(easterModal, true);
      }
    }
  });
})();
