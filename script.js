/* =====================================================
   MILITEJAS – script.js
   Funcionalidad: WhatsApp, validación, scroll, FAQ,
   hamburguesa, animaciones, año footer.
   ===================================================== */

// ── NÚMERO DE WHATSAPP ──────────────────────────────
// Reemplaza este valor con tu número real (formato: código_país + número sin espacios)
const telefono = "51998604919";
// ────────────────────────────────────────────────────

// Precios por tipo de caja
const precios = { "3": 9, "5": 14, "6": 17, "10": 27 };

/* ══════════════════════
   NAVBAR – scroll & hamburger
══════════════════════ */
const navbar    = document.getElementById("navbar");
const hamburger = document.getElementById("hamburger");
const navLinks  = document.getElementById("navLinks");

// Clase scrolled al hacer scroll
window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 40);
  toggleBtnTop();
});

// Hamburger menu
hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("open");
  navLinks.classList.toggle("open");
  document.body.style.overflow = navLinks.classList.contains("open") ? "hidden" : "";
});

// Cerrar menú al hacer clic en un enlace
navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    hamburger.classList.remove("open");
    navLinks.classList.remove("open");
    document.body.style.overflow = "";
  });
});

/* ══════════════════════
   BOTÓN VOLVER ARRIBA
══════════════════════ */
const btnTop = document.getElementById("btnTop");

function toggleBtnTop() {
  btnTop.classList.toggle("visible", window.scrollY > 400);
}

btnTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ══════════════════════
   SCROLL REVEAL
══════════════════════ */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Escalonar tarjetas hijas si existen
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add("visible");
        }, Number(delay));
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);

// Observar todos los elementos .reveal
document.querySelectorAll(".reveal").forEach((el, i) => {
  // Calcular pequeño delay para efecto cascada en grids
  const parent = el.parentElement;
  if (parent) {
    const siblings = Array.from(parent.querySelectorAll(".reveal"));
    const idx = siblings.indexOf(el);
    el.dataset.delay = Math.min(idx * 90, 450);
  }
  revealObserver.observe(el);
});

/* ══════════════════════
   FAQ – ACORDEÓN
══════════════════════ */
document.querySelectorAll(".faq-q").forEach(btn => {
  btn.addEventListener("click", () => {
    const isOpen = btn.getAttribute("aria-expanded") === "true";
    // Cerrar todos
    document.querySelectorAll(".faq-q").forEach(b => {
      b.setAttribute("aria-expanded", "false");
      b.nextElementSibling.classList.remove("open");
    });
    // Abrir el clicado si estaba cerrado
    if (!isOpen) {
      btn.setAttribute("aria-expanded", "true");
      btn.nextElementSibling.classList.add("open");
    }
  });
});

/* ══════════════════════
   PEDIR DESDE TARJETA DE PRECIO
   (scroll a formulario + preseleccionar)
══════════════════════ */
function pedirCaja(cantidad, precio) {
  // Prellenar la cantidad de chocotejas según la caja elegida
  const inputCant = document.getElementById("cantChocotejas");
  if (inputCant) inputCant.value = cantidad;

  // Scroll suave al formulario
  document.getElementById("pedido").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ══════════════════════
   GENERAR LINK WHATSAPP
══════════════════════ */
const sabores = ["Pecana", "Maní", "Almendra", "Nuez", "Pasas", "Castaña"];

function cambiarQty(sabor, delta) {
  const input   = document.getElementById("qty-" + sabor);
  if (!input) return;
  const pedido  = parseInt(document.getElementById("cantChocotejas")?.value || 0) || 0;
  const suma    = getSuma();
  const actual  = parseInt(input.value || 0);

  // Bloquear + si ya se alcanzó el total pedido
  if (delta > 0 && pedido > 0 && suma >= pedido) return;

  input.value = Math.max(0, actual + delta);
  actualizarTotal();
}

function getSuma() {
  return sabores.reduce((acc, s) => {
    const el = document.getElementById("qty-" + s);
    return acc + (el ? parseInt(el.value || 0) : 0);
  }, 0);
}

function actualizarTotal() {
  const totalEl  = document.getElementById("saboresTotal");
  const pedidoEl = document.getElementById("cantChocotejas");
  if (!totalEl) return;

  const suma   = getSuma();
  const pedido = parseInt(pedidoEl?.value || 0) || 0;

  // Habilitar/deshabilitar botones +
  sabores.forEach(s => {
    const btn = document.querySelector(`button[onclick="cambiarQty('${s}',1)"]`);
    if (btn) btn.disabled = pedido > 0 && suma >= pedido;
  });

  if (suma === 0) {
    totalEl.textContent = pedido > 0 ? `Faltan ${pedido} por distribuir` : "";
    totalEl.className = "sabores-total";
    return;
  }

  if (pedido > 0 && suma === pedido) {
    totalEl.textContent = `✓ ¡Listo! ${suma} chocoteja${suma !== 1 ? "s" : ""} distribuidas.`;
    totalEl.className = "sabores-total ok";
  } else if (pedido > 0) {
    const faltan = pedido - suma;
    totalEl.textContent = faltan > 0
      ? `Llevas ${suma} de ${pedido} — faltan ${faltan}`
      : "";
    totalEl.className = "sabores-total warn";
  } else {
    totalEl.textContent = `Total: ${suma}`;
    totalEl.className = "sabores-total";
  }
}

function enviarWhatsApp() {
  const cantInput = document.getElementById("cantChocotejas");
  const cantidad  = cantInput ? parseInt(cantInput.value, 10) : 0;
  const obs       = document.getElementById("obs").value.trim();
  const errorEl   = document.getElementById("formError");

  errorEl.textContent = "";

  if (!cantidad || cantidad < 1) {
    errorEl.textContent = "⚠️ Por favor ingresa la cantidad de chocotejas.";
    cantInput && cantInput.focus();
    return;
  }

  // Construir detalle de sabores
  const detalleSabores = sabores
    .map(s => {
      const el = document.getElementById("qty-" + s);
      const q  = el ? parseInt(el.value || 0) : 0;
      return q > 0 ? `  • ${q} x ${s}` : null;
    })
    .filter(Boolean);

  if (detalleSabores.length === 0) {
    errorEl.textContent = "⚠️ Por favor indica al menos un sabor.";
    return;
  }

  const sumaSabores = sabores.reduce((acc, s) => {
    const el = document.getElementById("qty-" + s);
    return acc + (el ? parseInt(el.value || 0) : 0);
  }, 0);

  const obsTexto = obs || "Sin observaciones";
  const notaDistrib = sumaSabores !== cantidad
    ? `\nNota: pediste ${cantidad} pero distribuiste ${sumaSabores} — coordinamos.`
    : "";

  const mensaje = `Hola! Quiero hacer un pedido de Militejas.

*Total:* ${cantidad} chocoteja${cantidad !== 1 ? "s" : ""}

*Sabores:*
${detalleSabores.join("\n")}${notaDistrib}

*Observaciones:* ${obsTexto}`;

  const url = `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

/* ══════════════════════
   HERO – WHATSAPP DIRECTO
══════════════════════ */
const heroWa = document.getElementById("heroWhatsApp");
if (heroWa) {
  heroWa.addEventListener("click", (e) => {
    e.preventDefault();
    const msg = "Hola 😊 Me gustaría hacer un pedido de Militejas. ¿Podrían ayudarme?";
    window.open(`https://wa.me/${telefono}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  });
}

/* ══════════════════════
   IMÁGENES – fallback placeholder
   Si la imagen no carga, mostrar emoji placeholder
══════════════════════ */
document.querySelectorAll(".sabor-img, .gal-item img, .hero-img").forEach(img => {
  img.addEventListener("error", function () {
    this.style.display = "none";
  });
});

/* ══════════════════════
   AÑO FOOTER
══════════════════════ */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ══════════════════════
   SMOOTH SCROLL – offset por navbar fija
══════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener("click", function (e) {
    const targetId = this.getAttribute("href");
    if (targetId === "#") return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      const offset = navbar.offsetHeight + 8;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  });
});

/* ══════════════════════
   FAB WHATSAPP – actualizar href con número
══════════════════════ */
document.querySelectorAll('.fab-whatsapp, .social-icon[href*="wa.me"]').forEach(el => {
  el.href = `https://wa.me/${telefono}`;
});
