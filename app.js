(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Splash Preloader */
  const loader = document.getElementById("gr-loader");
  if (loader) {
    const dismiss = () => loader.classList.add("is-done");
    if (reducedMotion) {
      dismiss();
    } else {
      window.setTimeout(dismiss, 700);
    }
  }

  /* 2. Flicker-in Nav Tagline */
  const tagline = document.getElementById("nav-tagline");
  if (tagline) {
    const text = tagline.textContent.trim();
    tagline.textContent = "";
    const chars = [...text].map((ch) => {
      const span = document.createElement("span");
      span.className = "tg-ch";
      span.textContent = ch === " " ? "\u00a0" : ch;
      tagline.appendChild(span);
      return span;
    });

    if (reducedMotion) {
      chars.forEach((c) => c.classList.add("is-lit"));
    } else {
      chars.forEach((c, idx) => {
        const delay = 450 + Math.random() * 480 + idx * 14;
        window.setTimeout(() => c.classList.add("is-lit"), delay);
      });
    }
  }

  /* 3. Typewriter Hero Heading with Blinking Cursor */
  const heroHeading = document.getElementById("hero-heading");
  if (heroHeading) {
    const fullText = heroHeading.dataset.text || heroHeading.textContent.trim();
    const cursor = document.createElement("span");
    cursor.className = "hero-cursor";
    cursor.setAttribute("aria-hidden", "true");

    if (reducedMotion) {
      heroHeading.textContent = fullText;
      heroHeading.appendChild(cursor);
    } else {
      heroHeading.textContent = "";
      const textNode = document.createTextNode("");
      heroHeading.appendChild(textNode);
      heroHeading.appendChild(cursor);

      let i = 0;
      const step = () => {
        i += 1;
        textNode.textContent = fullText.slice(0, i);
        if (i < fullText.length) {
          window.setTimeout(step, 24);
        }
      };
      window.setTimeout(step, 520);
    }
  }

  /* 4. Live Clock inside Card 01 */
  const clockEl = document.getElementById("live-clock");
  const tickClock = () => {
    if (!clockEl) return;
    const now = new Date();
    clockEl.textContent = now.toTimeString().slice(0, 8);
  };
  tickClock();
  window.setInterval(tickClock, 1000);

  /* 5. Auto-Hide Sticky Navbar on Scroll Down */
  const navbar = document.getElementById("navbar");
  let lastY = window.scrollY;
  window.addEventListener(
    "scroll",
    () => {
      if (!navbar || document.body.classList.contains("no-scroll")) return;
      const y = window.scrollY;
      if (y > 140 && y > lastY + 4) {
        navbar.classList.add("gn-hidden");
      } else if (y < lastY - 4 || y < 80) {
        navbar.classList.remove("gn-hidden");
      }
      lastY = y;
    },
    { passive: true }
  );

  /* 6. Diagonal Clip-Path Menu Drawer */
  const menuToggle = document.getElementById("menu-toggle");
  const menuClose = document.getElementById("menu-close");
  const menuPanel = document.getElementById("gm-panel");
  const menuBackdrop = document.getElementById("gm-backdrop");

  const setMenuOpen = (open) => {
    if (!menuPanel || !menuToggle || !menuBackdrop) return;
    menuPanel.classList.toggle("is-open", open);
    menuPanel.setAttribute("aria-hidden", String(!open));
    menuToggle.setAttribute("aria-expanded", String(open));
    menuBackdrop.hidden = !open;
    document.body.classList.toggle("no-scroll", open);
    if (navbar && open) navbar.classList.remove("gn-hidden");
    if (open) menuClose?.focus();
    else menuToggle.focus();
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = menuPanel?.classList.contains("is-open");
    setMenuOpen(!isOpen);
  });
  menuClose?.addEventListener("click", () => setMenuOpen(false));
  menuBackdrop?.addEventListener("click", () => setMenuOpen(false));
  menuPanel?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  /* 7. Kinetic Wave Particle Canvas + Horizontal Row Drift */
  const canvas = document.getElementById("wave-canvas");
  const wvRows = [...document.querySelectorAll(".wv-row")];
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let t = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      t += 0.012;
      ctx.clearRect(0, 0, width, height);
      const cols = 38;
      const rows = 9;
      for (let r = 0; r < rows; r += 1) {
        const yBase = (r / (rows - 1)) * (height * 0.78) + height * 0.12;
        ctx.beginPath();
        for (let c = 0; c <= cols; c += 1) {
          const x = (c / cols) * width;
          const wave =
            Math.sin(c * 0.36 + t + r * 0.45) * 16 +
            Math.cos(c * 0.18 - t * 0.7) * 8;
          const y = yBase + wave;
          if (c === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          r % 3 === 0 ? "rgba(145, 228, 186, 0.28)" : "rgba(255, 255, 255, 0.1)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  if (wvRows.length && !reducedMotion) {
    const updateDrift = () => {
      const section = wvRows[0].parentElement;
      const rect = section.getBoundingClientRect();
      const progress = Math.max(
        -1,
        Math.min(1, (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight)
      );
      const driftMax = window.innerWidth < 768 ? 8 : 28;
      wvRows.forEach((row) => {
        const dir = Number(row.dataset.dir || 1);
        row.style.transform = `translateX(${(progress * driftMax * dir).toFixed(2)}px)`;
      });
    };
    window.addEventListener("scroll", updateDrift, { passive: true });
    updateDrift();
  }

  /* 8. Touch-Friendly Scroll Highlight for Stat Cards */
  const isTouch = window.matchMedia("(hover: none)").matches;
  if (isTouch && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-lit", entry.isIntersecting);
        });
      },
      { threshold: 0.65 }
    );
    document.querySelectorAll(".data-card").forEach((card) => observer.observe(card));
  }

  /* 9. Project Category Filter */
  const filterBtns = [...document.querySelectorAll(".filter-btn")];
  const ocCards = [...document.querySelectorAll(".oc-card")];

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      ocCards.forEach((card) => {
        const cats = (card.dataset.cat || "").split(/\s+/);
        const match = filter === "all" || cats.includes(filter);
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  /* 10. Expandable Chamfered Case-Study Accordions */
  ocCards.forEach((card) => {
    const trigger = card.querySelector(".oc-trigger");
    const body = card.querySelector(".oc-body");
    if (!trigger || !body) return;

    trigger.addEventListener("click", () => {
      const willOpen = !card.classList.contains("is-open");

      // Collapse sibling cards for clean single-focus reading
      ocCards.forEach((other) => {
        if (other !== card && other.classList.contains("is-open")) {
          other.classList.remove("is-open");
          other.querySelector(".oc-trigger")?.setAttribute("aria-expanded", "false");
          const otherBody = other.querySelector(".oc-body");
          if (otherBody) otherBody.hidden = true;
        }
      });

      card.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
      body.hidden = !willOpen;
    });
  });

  /* 11. Frosted Console Modal */
  const csBackdrop = document.getElementById("cs-backdrop");
  const csClose = document.getElementById("cs-close");
  const openTriggers = [
    document.getElementById("open-console"),
    document.getElementById("footer-apps-btn"),
  ].filter(Boolean);

  const setModalOpen = (open) => {
    if (!csBackdrop) return;
    csBackdrop.hidden = !open;
    document.body.classList.toggle("no-scroll", open);
    if (open) csClose?.focus();
  };

  openTriggers.forEach((el) => el.addEventListener("click", () => setModalOpen(true)));
  csClose?.addEventListener("click", () => setModalOpen(false));
  csBackdrop?.addEventListener("click", (e) => {
    if (e.target === csBackdrop) setModalOpen(false);
  });

  /* Escape key closes drawer or modal */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (csBackdrop && !csBackdrop.hidden) setModalOpen(false);
      else if (menuPanel?.classList.contains("is-open")) setMenuOpen(false);
    }
  });

  /* 12. Toast + Copy Email Helper */
  const toast = document.getElementById("toast");
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-show"), 2600);
  };

  const copyEmail = async (e) => {
    if (e) e.preventDefault();
    const email = "suryakrishnalko@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      showToast(`COPIED: ${email}`);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  document.getElementById("copy-email-btn")?.addEventListener("click", copyEmail);
  document.getElementById("copy-email-link")?.addEventListener("click", copyEmail);
})();
