/* =========================================================
   HIDROSERVIC S.R.L. — Interacciones
   ========================================================= */
(() => {
  const WA_NUMBER = "595981456739";
  const EMAIL = "hidroservicsrl@gmail.com";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasIO = "IntersectionObserver" in window;

  /* ---------- Año del footer ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Logos de clientes: si falta el archivo, mostrar el nombre ---------- */
  document.querySelectorAll(".client img").forEach((img) => {
    const li = img.closest(".client");
    const ok = () => { li.classList.add("has-logo"); li.classList.remove("no-logo"); };
    const fail = () => { li.classList.add("no-logo"); li.classList.remove("has-logo"); };
    if (img.complete) { img.naturalWidth ? ok() : fail(); }
    img.addEventListener("load", ok);
    img.addEventListener("error", fail);
  });

  /* ---------- Nav: fondo blanco al hacer scroll ---------- */
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  const burger = document.querySelector(".nav__burger");
  const menu = document.getElementById("menu");
  const toggleMenu = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.classList.toggle("is-open", open);
    nav.classList.toggle("menu-open", open);
  };
  burger.addEventListener("click", () => toggleMenu(burger.getAttribute("aria-expanded") !== "true"));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggleMenu(false)));

  /* ---------- Revelado al hacer scroll ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if (hasIO && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const siblings = [...e.target.parentElement.children].filter((c) => c.classList.contains("reveal"));
        e.target.style.transitionDelay = `${Math.max(0, siblings.indexOf(e.target)) * 70}ms`;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Contadores de cifras ---------- */
  const runCounter = (el) => {
    const target = Number(el.dataset.count);
    const start = performance.now();
    const dur = 1400;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (hasIO && !reduceMotion) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    document.querySelectorAll("[data-count]").forEach((c) => { c.textContent = "0"; cio.observe(c); });
  }

  /* ---------- 04 Capacidad: simulador de profundidad ---------- */
  const range = document.getElementById("depthRange");
  const out = document.getElementById("depthOut");
  const well = document.getElementById("well");
  const wellLabel = document.getElementById("wellLabel");
  const MIN = 20, MAX = 300;
  // Profundidad (m) a la que termina cada capa del esquema (coincide con las filas de .earth__layers en el CSS)
  const layers = [
    { until: 22, name: "Suelo" },
    { until: 65, name: "Arena" },
    { until: 124, name: "Arcilla" },
    { until: 196, name: "Roca" },
    { until: Infinity, name: "Acuífero" },
  ];

  const setDepth = (v) => {
    out.textContent = v;
    range.style.setProperty("--progress", `${((v - MIN) / (MAX - MIN)) * 100}%`);
    // el pozo baja proporcional: 300 m ≈ 86 % de la columna
    well.style.height = `${(v / MAX) * 86}%`;
    const layer = layers.find((l) => v <= l.until).name;
    wellLabel.textContent = `${v} m · ${layer}`;
    well.classList.toggle("is-water", layer === "Acuífero");
  };

  if (range) {
    let touched = false;
    range.addEventListener("input", () => { touched = true; setDepth(Number(range.value)); });
    setDepth(MIN);

    // Demostración automática la primera vez que se ve la sección
    if (hasIO && !reduceMotion) {
      const dio = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting || touched) return;
        dio.disconnect();
        const start = performance.now();
        const dur = 2600;
        const step = (t) => {
          if (touched) return;
          const p = Math.min(1, (t - start) / dur);
          const v = Math.round(MIN + (MAX - MIN) * (1 - Math.pow(1 - p, 2)));
          range.value = v;
          setDepth(v);
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, { threshold: 0.45 });
      dio.observe(document.getElementById("profundidad"));
    }
  }

  /* ---------- Lightbox de trabajos ---------- */
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  const triggers = [...document.querySelectorAll(".project__image")];
  let current = 0;
  let lastFocus = null;

  const show = (i) => {
    current = (i + triggers.length) % triggers.length;
    const btn = triggers[current];
    const img = btn.querySelector("img");
    const project = btn.closest(".project");
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = `${project.querySelector("h3").textContent} — ${project.querySelector(".project__tag").textContent}`;
  };
  const open = (btn) => {
    lastFocus = btn;
    show(triggers.indexOf(btn));
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lb.querySelector(".lightbox__close").focus();
  };
  const close = () => {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };

  triggers.forEach((btn) => btn.addEventListener("click", () => open(btn)));
  lb.querySelector(".lightbox__close").addEventListener("click", close);
  lb.querySelector(".prev").addEventListener("click", () => show(current - 1));
  lb.querySelector(".next").addEventListener("click", () => show(current + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });

  /* ---------- Formulario de contacto ---------- */
  const form = document.getElementById("contactForm");
  const errorBox = document.getElementById("formError");
  const val = (id) => document.getElementById(id).value.trim();

  const buildMessage = () => {
    const lines = [
      "Hola Hidroservic, quiero hacer una consulta.",
      "",
      `• Nombre: ${val("f-nombre")}`,
      `• Teléfono: ${val("f-tel")}`,
    ];
    if (val("f-zona")) lines.push(`• Zona: ${val("f-zona")}`);
    lines.push(`• Servicio: ${val("f-servicio")}`);
    if (val("f-msg")) lines.push("", val("f-msg"));
    return lines.join("\n");
  };

  const validate = () => {
    let ok = true;
    ["f-nombre", "f-tel"].forEach((id) => {
      const el = document.getElementById(id);
      const valid = el.value.trim().length >= 2;
      el.classList.toggle("is-invalid", !valid);
      if (!valid) ok = false;
    });
    errorBox.textContent = ok ? "" : "Completá tu nombre y teléfono para poder responderte.";
    return ok;
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) return;
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(buildMessage())}`, "_blank", "noopener");
    if (typeof gtag === "function") gtag("event", "contacto_whatsapp");
  });

  document.getElementById("sendMail").addEventListener("click", () => {
    if (!validate()) return;
    const subject = `Consulta desde la web — ${val("f-servicio")}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildMessage())}`;
    if (typeof gtag === "function") gtag("event", "contacto_email");
  });

  form.querySelectorAll("input").forEach((el) =>
    el.addEventListener("input", () => el.classList.remove("is-invalid"))
  );

  /* ---------- Analytics: clics en teléfono y WhatsApp ---------- */
  document.querySelectorAll('a[href^="tel:"], a[href*="wa.me"]').forEach((a) => {
    a.addEventListener("click", () => {
      if (typeof gtag === "function") {
        gtag("event", a.href.startsWith("tel:") ? "click_telefono" : "click_whatsapp");
      }
    });
  });
})();
