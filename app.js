(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* 1. Scroll progress hairline + back-to-top */
  const progressBar = document.getElementById("scroll-progress");
  const backToTop = document.getElementById("back-to-top");
  const syncScroll = () => {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / max));
    if (progressBar) progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    if (backToTop) backToTop.classList.toggle("is-visible", window.scrollY > 420);
  };
  window.addEventListener("scroll", syncScroll, { passive: true });
  syncScroll();
  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });

  /* 2. Restrained custom cursor (desktop fine pointer only) */
  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  if (finePointer && dot && ring) {
    let tx = -100, ty = -100, rx = -100, ry = -100;
    let enabled = false;

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        if (!enabled) {
          enabled = true;
          document.body.classList.add("has-cursor");
        }
        tx = e.clientX;
        ty = e.clientY;
        dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        if (reducedMotion) ring.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => document.body.classList.remove("has-cursor"));
    document.addEventListener("mouseenter", () => {
      if (enabled) document.body.classList.add("has-cursor");
    });

    const interactive = "a, button, .radar-pt";
    document.addEventListener("pointerover", (e) => {
      if (e.target.closest(interactive)) document.body.classList.add("cursor-active");
    });
    document.addEventListener("pointerout", (e) => {
      const hit = e.target.closest(interactive);
      if (hit && (!e.relatedTarget || !e.relatedTarget.closest(interactive))) {
        document.body.classList.remove("cursor-active");
      }
    });

    if (!reducedMotion) {
      const tick = () => {
        rx += (tx - rx) * 0.18;
        ry += (ty - ry) * 0.18;
        ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
        window.requestAnimationFrame(tick);
      };
      tick();
    }
  }

  /* 3. Mobile menu */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const setMenu = (open) => {
    if (!menuToggle || !mobileMenu) return;
    mobileMenu.hidden = !open;
    menuToggle.setAttribute("aria-expanded", String(open));
  };
  menuToggle?.addEventListener("click", () => setMenu(mobileMenu?.hidden));
  mobileMenu?.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("click", () => setMenu(false));
  });

  /* 4. Project filters with automatic Featured slot promotion */
  const filterPills = [...document.querySelectorAll(".filter-pill")];
  const cards = [...document.querySelectorAll(".project-card")];

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const filter = pill.dataset.filter;
      filterPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-selected", String(active));
      });

      let firstShown = null;
      cards.forEach((card) => {
        const cats = (card.dataset.cat || "").split(/\s+/);
        const match = filter === "all" || cats.includes(filter);
        card.classList.toggle("is-hidden", !match);
        card.classList.remove("is-featured");
        if (match && !firstShown) firstShown = card;
      });
      if (firstShown && filter === "all") firstShown.classList.add("is-featured");
    });
  });

  /* 5. Radar vertex readout */
  const readout = document.getElementById("radar-readout");
  document.querySelectorAll(".radar-pt").forEach((pt) => {
    pt.addEventListener("pointerenter", () => {
      if (readout) readout.textContent = pt.getAttribute("data-label") || "Hover a point";
    });
    pt.addEventListener("pointerleave", () => {
      if (readout) readout.textContent = "Hover a point";
    });
  });

  /* 6. Live GitHub repo count (safe static fallback) */
  const ghCount = document.getElementById("gh-repo-count");
  const ghLbl = document.getElementById("gh-repo-lbl");
  if (ghCount && window.fetch) {
    window
      .fetch("https://api.github.com/users/suryakrishna17", {
        headers: { Accept: "application/vnd.github+json" },
      })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || typeof data.public_repos !== "number") return;
        ghCount.textContent = String(data.public_repos);
        if (ghLbl && data.updated_at) {
          const dt = new Date(data.updated_at).toLocaleDateString("en-US", { month: "short", year: "numeric" });
          ghLbl.textContent = `Public repos · ${dt}`;
        }
      })
      .catch(() => {
        // retain fallback
      });
  }

  /* 7. Copy email + toast */
  const toast = document.getElementById("toast");
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-show"), 2200);
  };
  const copyEmail = async () => {
    const email = "suryakrishnalko@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email}`);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };
  document.getElementById("copy-email-hero")?.addEventListener("click", copyEmail);
  document.getElementById("copy-email-btn")?.addEventListener("click", copyEmail);

  /* 8. Modals (Now + subtle keyboard easter egg) */
  const nowModal = document.getElementById("now-modal");
  const easterModal = document.getElementById("easter-modal");
  const setModal = (m, open) => {
    if (!m) return;
    m.hidden = !open;
    if (open) m.querySelector("[data-close]")?.focus();
  };

  ["nav-now-btn", "mobile-now-btn", "footer-now-btn"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", () => setModal(nowModal, true));
  });
  document.getElementById("easter-btn")?.addEventListener("click", () => setModal(easterModal, true));

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => setModal(document.getElementById(btn.getAttribute("data-close")), false));
  });
  [nowModal, easterModal].forEach((m) => {
    m?.addEventListener("click", (e) => {
      if (e.target === m) setModal(m, false);
    });
  });

  let buf = "";
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setModal(nowModal, false);
      setModal(easterModal, false);
      setMenu(false);
      return;
    }
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.length === 1) {
      buf = (buf + e.key.toLowerCase()).slice(-8);
      if (buf.endsWith("whoami") || buf.endsWith("codeio")) {
        buf = "";
        setModal(easterModal, true);
      }
    }
  });
})();
