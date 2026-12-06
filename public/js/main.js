(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

  // =========================================
  // 0. Preloader (صفحة التحميل)
  // =========================================
  const preloader = document.getElementById("preloader");
  if (preloader) {
    const startTime = performance.now();
    const hidePreloader = () => {
      const elapsed = performance.now() - startTime;
      const delay = Math.max(0, 380 - elapsed);
      setTimeout(() => {
        preloader.classList.add("hidden");
      }, delay);
    };

    if (document.readyState === "complete") {
      hidePreloader();
    } else {
      window.addEventListener("load", hidePreloader, { once: true });
      setTimeout(hidePreloader, 2500);
    }
  }

  // =========================================
  // 0.5 Smooth Page Transition Between Standalone Pages
  // =========================================
  const transitionOverlay = document.createElement("div");
  transitionOverlay.className = "page-transition";
  transitionOverlay.setAttribute("aria-hidden", "true");
  document.body.appendChild(transitionOverlay);

  window.addEventListener("pageshow", () => {
    document.body.classList.remove("page-leaving");
    transitionOverlay.classList.remove("active");
    if (preloader) preloader.classList.add("hidden");
  });

  if (!prefersReducedMotion) {
    document.querySelectorAll("a[href]").forEach((link) => {
      link.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
        if (link.getAttribute("target") === "_blank") return;

        const href = link.getAttribute("href") || "";
        if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) {
          return;
        }

        e.preventDefault();
        document.body.classList.add("page-leaving");
        transitionOverlay.classList.add("active");
        setTimeout(() => {
          window.location.href = href;
        }, 260);
      });
    });
  }

  // =========================================
  // 1. Header Menu, Scroll Progress & Back-to-Top
  // =========================================
  const header = document.querySelector("header");
  const menuBtn = document.querySelector("header .menu-toggle");
  const navList = document.querySelector("header ul");
  const progressBar = document.querySelector(".scroll-progress");
  const backToTopBtn = document.querySelector(".back-to-top");

  if (menuBtn && navList) {
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      navList.classList.toggle("show");
    });

    navList.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => navList.classList.remove("show"));
    });

    document.addEventListener("click", (e) => {
      if (navList.classList.contains("show") && !navList.contains(e.target) && e.target !== menuBtn) {
        navList.classList.remove("show");
      }
    });
  }

  const onScroll = () => {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", scrollY > 30);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min((scrollY / docHeight) * 100, 100) : 0;
      progressBar.style.width = `${pct}%`;
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("visible", scrollY > 320);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // =========================================
  // 2. Ambient Cursor Glow (GPU-composited)
  // =========================================
  const cursorGlow = document.querySelector(".cursor-glow");
  if (hasFinePointer && !prefersReducedMotion && cursorGlow) {
    document.body.classList.add("has-pointer");
    let rafPending = false;
    let cx = -999;
    let cy = -999;
    window.addEventListener(
      "pointermove",
      (e) => {
        cx = e.clientX - 150;
        cy = e.clientY - 150;
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(() => {
            cursorGlow.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
            rafPending = false;
          });
        }
      },
      { passive: true }
    );
  }

  // =========================================
  // 3. 3D Interactive Tilt Cards
  // =========================================
  if (hasFinePointer && !prefersReducedMotion) {
    document.querySelectorAll(".tilt-3d").forEach((card) => {
      const maxTilt = Number(card.dataset.tiltMax || 10);

      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rotateY = x * maxTilt * 2;
        const rotateX = -y * maxTilt * 2;

        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      });
    });
  }

  // =========================================
  // 4. Scroll Reveal & Stats Counter
  // =========================================
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length > 0 && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("active"));
  }

  const statNumbers = document.querySelectorAll(".stat-number[data-target]");
  if (statNumbers.length > 0 && "IntersectionObserver" in window) {
    const statObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.target, 10) || 0;
          const suffix = el.dataset.suffix || "";
          const duration = 1200;
          const start = performance.now();

          const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = `${Math.floor(eased * target)}${suffix}`;
            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = `${target}${suffix}`;
            }
          };
          requestAnimationFrame(step);
          observer.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    statNumbers.forEach((el) => statObserver.observe(el));
  }

  // =========================================
  // 5. Typing Role Effect
  // =========================================
  const typingEl = document.querySelector(".typing-text");
  if (typingEl) {
    const roles = [
      "مطور واجهات أمامية (Front-End)",
      "مصمم مواقع ويب تفاعلية",
      "محرر صور وفيديوهات إبداعية",
    ];
    let roleIdx = 0;
    let charIdx = 0;
    let isDeleting = false;

    const tick = () => {
      const current = roles[roleIdx];
      if (isDeleting) {
        charIdx--;
      } else {
        charIdx++;
      }

      typingEl.textContent = current.slice(0, charIdx);

      let delay = isDeleting ? 45 : 85;
      if (!isDeleting && charIdx === current.length) {
        isDeleting = true;
        delay = 1600;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        delay = 350;
      }

      if (!prefersReducedMotion) {
        setTimeout(tick, delay);
      } else {
        typingEl.textContent = roles[0];
      }
    };
    tick();
  }

  // =========================================
  // 6. Project Category Filtering
  // =========================================
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".projects .project");

  if (filterBtns.length > 0 && projectCards.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const filter = btn.dataset.filter;

        projectCards.forEach((card) => {
          const category = card.dataset.category || "";
          const match = filter === "all" || category.includes(filter);
          card.classList.toggle("hidden", !match);
        });
      });
    });
  }

  // =========================================
  // 7. WhatsApp-Only Contact Form
  // =========================================
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const nameInput = document.getElementById("Uname");
    const msgInput = document.getElementById("message");
    const resultEl = document.getElementById("form-result");
    const WHATSAPP_NUMBER = "201158181534";

    const showResult = (text, color, bg) => {
      if (!resultEl) return;
      resultEl.style.display = "block";
      resultEl.style.color = color;
      resultEl.style.background = bg;
      resultEl.textContent = text;
    };

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const senderName = (nameInput?.value || "").trim();
      const senderMsg = (msgInput?.value || "").trim();

      if (!senderName || !senderMsg) {
        showResult(
          "من فضلك اكتب اسمك ورسالتك قبل الإرسال.",
          "#ff8a8a",
          "rgba(255, 30, 30, 0.16)"
        );
        return;
      }

      const formattedText = `مرحباً حازم، أنا ${senderName}.\n\n${senderMsg}`;
      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(formattedText)}`;

      showResult(
        "جاري تحويلك إلى واتساب لإرسال رسالتك...",
        "#7dffab",
        "rgba(37, 211, 102, 0.16)"
      );

      const opened = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      if (!opened) {
        window.location.href = whatsappUrl;
      }

      contactForm.reset();
      setTimeout(() => {
        if (resultEl) resultEl.style.display = "none";
      }, 5000);
    });
  }

  // =========================================
  // 8. 3D Wireframe & Particle Canvas Engine
  // =========================================
  const canvas = document.getElementById("bg-3d");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let mouseX = 0;
    let mouseY = 0;

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    if (hasFinePointer) {
      window.addEventListener(
        "pointermove",
        (e) => {
          mouseX = (e.clientX / width - 0.5) * 2;
          mouseY = (e.clientY / height - 0.5) * 2;
        },
        { passive: true }
      );
    }

    const FOV = 420;
    const particleCount = width < 700 ? 22 : 42;
    const particles = Array.from({ length: particleCount }, () => ({
      x: (Math.random() - 0.5) * 1200,
      y: (Math.random() - 0.5) * 900,
      z: Math.random() * 900 + 80,
      vz: Math.random() * 0.7 + 0.3,
      size: Math.random() * 2 + 1,
      isRed: Math.random() > 0.35,
    }));

    // 3D Octahedron wireframe shapes floating in depth
    const createOctahedron = (cx, cy, cz, radius, speedX, speedY) => ({
      cx,
      cy,
      cz,
      radius,
      rx: Math.random() * Math.PI,
      ry: Math.random() * Math.PI,
      speedX,
      speedY,
      vertices: [
        [0, 1, 0],
        [1, 0, 0],
        [0, 0, 1],
        [-1, 0, 0],
        [0, 0, -1],
        [0, -1, 0],
      ],
      edges: [
        [0, 1], [0, 2], [0, 3], [0, 4],
        [5, 1], [5, 2], [5, 3], [5, 4],
        [1, 2], [2, 3], [3, 4], [4, 1],
      ],
    });

    const shapes = [
      createOctahedron(-320, -140, 460, 85, 0.005, 0.007),
      createOctahedron(340, 150, 520, 95, -0.004, 0.006),
      createOctahedron(40, -240, 680, 65, 0.006, -0.005),
    ];

    const project = (x, y, z) => {
      const scale = FOV / (FOV + z);
      return {
        x: width / 2 + (x - mouseX * 45) * scale,
        y: height / 2 + (y - mouseY * 35) * scale,
        scale,
      };
    };

    const rotatePoint = ([x, y, z], rx, ry) => {
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = x * cosY - z * sinY;
      const z1 = z * cosY + x * sinY;

      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y2 = y * cosX - z1 * sinX;
      const z2 = z1 * cosX + y * sinX;

      return [x1, y2, z2];
    };

    let animId = null;
    const render = () => {
      if (document.hidden) {
        animId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);

      // Draw & update 3D particles (lightweight, zero O(N^2) loops)
      for (const p of particles) {
        p.z -= p.vz;
        if (p.z <= 20) {
          p.z = 950;
          p.x = (Math.random() - 0.5) * 1200;
          p.y = (Math.random() - 0.5) * 900;
        }
        const pt = project(p.x, p.y, p.z);
        const alpha = Math.max(0.12, Math.min(0.85, 1 - p.z / 980));
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(0.9, p.size * pt.scale), 0, Math.PI * 2);
        ctx.fillStyle = p.isRed
          ? `rgba(255, 45, 45, ${alpha})`
          : `rgba(255, 255, 255, ${alpha * 0.7})`;
        ctx.fill();
      }

      // Draw 3D rotating wireframe shapes
      ctx.strokeStyle = "rgba(255, 45, 45, 0.25)";
      ctx.lineWidth = 1.2;
      for (const s of shapes) {
        s.rx += s.speedX;
        s.ry += s.speedY;

        const pts = s.vertices.map((v) => {
          const [rx, ry, rz] = rotatePoint(v, s.rx, s.ry);
          return project(
            s.cx + rx * s.radius,
            s.cy + ry * s.radius,
            s.cz + rz * s.radius
          );
        });

        ctx.beginPath();
        for (const [a, b] of s.edges) {
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
        }
        ctx.stroke();
      }

      animId = requestAnimationFrame(render);
    };

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && animId === null) {
        render();
      }
    });

    render();
  }
})();
