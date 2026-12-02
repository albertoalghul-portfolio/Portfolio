/* ==========================================================================
   FUNCIONAMIENTO DE LA WEB
   Menú, fondos, cuadrícula de obras, visor de imágenes y "Sobre mí".
   Normalmente no hace falta tocar este archivo: el contenido se cambia
   desde el gestor (/admin), que genera js/data.js
   ========================================================================== */

const mainApp = document.getElementById("main-content");
const navMenu = document.getElementById("nav-menu");
const navMenuUl = navMenu.querySelector("ul");
const burgerToggle = document.getElementById("burger-toggle");
const bgLayers = [document.getElementById("bg-layer-1"), document.getElementById("bg-layer-2")];

/* --------------------------------------------------------------------------
   REDES SOCIALES (iconos en js/icons.js, lista en el gestor de contenidos)
   -------------------------------------------------------------------------- */
function socialLinksHtml() {
  return (SITE.social || []).map(({ type, url, name }) => {
    const net = NETWORKS[type];
    const label = name || (net ? net.label : url);
    const inner = net && type !== "otra" ? net.icon : `<span class="social-text">${label}</span>`;
    return `<a class="social-icon-btn" href="${url}" target="_blank" rel="noopener" aria-label="${label}">${inner}</a>`;
  }).join("");
}

function setupHomeSocial() {
  const email = document.querySelector("[data-email]");
  email.href = `mailto:${SITE.contact.email}`;
  email.textContent = SITE.contact.email;
  document.querySelector("[data-social]").innerHTML = socialLinksHtml();
}

/* --------------------------------------------------------------------------
   FONDOS (fijos, con fundido entre secciones)
   -------------------------------------------------------------------------- */
let currentBgIndex = 0;
let currentBgUrl = null;

function setBackground(url) {
  if (!url || url === currentBgUrl) return;
  currentBgUrl = url;
  const next = 1 - currentBgIndex;
  bgLayers[next].style.backgroundImage = `url("${url}")`;
  bgLayers[next].classList.add("active");
  bgLayers[currentBgIndex].classList.remove("active");
  currentBgIndex = next;
}

/* --------------------------------------------------------------------------
   MENÚ
   -------------------------------------------------------------------------- */
function renderMenu() {
  navMenuUl.innerHTML = SECTIONS.map(sec =>
    `<li><a href="#/${sec.id}" class="nav-link" data-id="${sec.id}">${sec.name}</a></li>`
  ).join("");
}

function setActiveNavLink(id) {
  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.id === id);
  });
}

burgerToggle.addEventListener("click", () => navMenu.classList.toggle("open"));

/* --------------------------------------------------------------------------
   VISTAS
   -------------------------------------------------------------------------- */
const worksOf = (sectionId) => WORKS.filter(w => w.section === sectionId);

/* Las secciones con formato A4 vertical (A4_SECTIONS) se eligen en el gestor de contenidos */
const formatClass = (sectionId) => A4_SECTIONS.includes(sectionId) ? " is-a4" : "";

function metaLine(work) {
  if (work.hideArtist) return work.year || "";
  return work.year ? `${SITE.artist}, ${work.year}` : SITE.artist;
}

/* Triángulo de "play" dibujado (el carácter ▶ se convierte en emoji azul en los móviles) */
const PLAY_ICON = `<svg class="play-icon" viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0l10 6-10 6z"/></svg>`;

/* Botones "Ver vídeo" y "Ver en IMDb".
   En data.js: video = [["Ver vídeo", "https://..."]] (puede haber varios) e imdb = "https://..." */
function workActionsHtml(work) {
  const buttons = [];
  (work.video || []).forEach(([label, url]) =>
    buttons.push(`<a class="work-btn" href="${url}" target="_blank" rel="noopener">${PLAY_ICON}${label}</a>`)
  );
  if (work.imdb) buttons.push(`<a class="work-btn" href="${work.imdb}" target="_blank" rel="noopener">Ver en IMDb</a>`);
  return buttons.length ? `<div class="work-actions">${buttons.join("")}</div>` : "";
}

function renderHome() {
  document.body.className = "is-home";
  document.title = `${SITE.artist} | Inicio`;
  setBackground(BACKGROUNDS.home);
  setActiveNavLink("");
  mainApp.innerHTML = "";
}

function renderAbout(section) {
  document.title = `${section.name} | ${SITE.artist}`;
  setBackground(BACKGROUNDS[section.id]);

  mainApp.innerHTML = `
    <div class="bio-container">
      <h1 class="page-title">${SITE.artist}</h1>
      ${BIO.map(p => `<p>${p}</p>`).join("")}
      <a href="${SITE.contact.cvPdf}" target="_blank" rel="noopener" class="cv-btn">Descargar CV (PDF)</a>
      <div class="bio-contact">
        <p><strong>Contacto:</strong> <a href="mailto:${SITE.contact.email}">${SITE.contact.email}</a></p>
        <div class="social-links-list">${socialLinksHtml()}</div>
      </div>
    </div>`;
}

function renderGrid(section) {
  document.title = `${section.name} | ${SITE.artist}`;
  setBackground(BACKGROUNDS[section.id]);

  const works = worksOf(section.id);
  if (!works.length) {
    mainApp.innerHTML = `<p class="empty-msg">Próximamente obras en ${section.name}.</p>`;
    return;
  }

  mainApp.innerHTML = `
    <div class="works-grid${formatClass(section.id)}">
      ${works.map(w => `
        <a href="#/${section.id}/${w.slug}" class="work-item">
          <div class="work-card">
            <img src="${w.thumb}" alt="${w.title}" loading="lazy"${w.thumbPos ? ` style="object-position: ${w.thumbPos}"` : ""}>
            <div class="title-overlay"><span>${w.title}</span></div>
          </div>
          <span class="work-caption-mobile">${w.title}</span>
          <span class="work-year">${w.year || ""}</span>
        </a>`).join("")}
    </div>`;
}

/* Visor de una obra: muestra una imagen cada vez con Anterior / Siguiente.
   Solo se descargan la imagen visible y sus vecinas, para que cargue rápido. */
let mediaKeyHandler = null;
document.addEventListener("keydown", (e) => { if (mediaKeyHandler) mediaKeyHandler(e); });

function renderWork(section, work) {
  document.title = `${work.title} | ${SITE.artist}`;
  setBackground(BACKGROUNDS[section.id]);

  const total = work.media.length;
  const multi = total > 1;
  const others = worksOf(section.id).filter(w => w.slug !== work.slug);
  /* Descripción principal y, debajo en pequeño, los bloques (ficha técnica,
     créditos, "Selecciones y reconocimientos"...) tal como se escriben en el gestor */
  const blocks = work.blocks || [];

  mainApp.innerHTML = `
    <div class="work-detail">
      <div class="work-detail-nav">
        <a href="#/${section.id}">← Volver a ${section.name}</a>
        ${multi ? `
          <div class="media-nav">
            <button type="button" class="media-nav-btn" data-dir="-1" aria-label="Imagen anterior">‹ Anterior</button>
            <span class="media-counter">1 / ${total}</span>
            <button type="button" class="media-nav-btn" data-dir="1" aria-label="Imagen siguiente">Siguiente ›</button>
          </div>` : ""}
      </div>

      <div class="work-media-list">
        ${work.media.map((src, i) =>
          `<img class="media-slide" data-src="${src}" alt="${work.title} (${i + 1}/${total})" ${i ? "hidden" : ""}>`
        ).join("")}
      </div>

      <div class="work-caption">
        <h2>${work.title}</h2>
        <p class="work-meta">${metaLine(work)}</p>
        ${work.text ? `<p class="work-text">${work.text}</p>` : ""}
        ${blocks.length ? `<div class="work-details">${blocks.map(b =>
          (b.title ? `<h3 class="details-heading">${b.title}</h3>` : "") + b.lines.map(l => `<p>${l}</p>`).join("")
        ).join("")}</div>` : ""}
        ${workActionsHtml(work)}
        ${work.links && work.links.length ? `
          <div class="work-links">
            <h3 class="details-heading">Enlaces de interés</h3>
            ${work.links.map(([label, url]) => `<p><a href="${url}" target="_blank" rel="noopener">${label}</a></p>`).join("")}
          </div>` : ""}
      </div>

      ${others.length ? `
        <div class="related-works${formatClass(section.id)}">
          ${others.map(w => `
            <a href="#/${section.id}/${w.slug}" class="related-card">
              <div class="related-thumb"><img src="${w.thumb}" alt="${w.title}" loading="lazy"${w.thumbPos ? ` style="object-position: ${w.thumbPos}"` : ""}></div>
              <span class="related-title">${w.title}</span>
            </a>`).join("")}
        </div>` : ""}
    </div>`;

  const slides = mainApp.querySelectorAll(".media-slide");
  const counter = mainApp.querySelector(".media-counter");
  const load = (i) => {
    const el = slides[(i + total) % total];
    if (!el.src) el.src = el.dataset.src;
  };
  let idx = 0;
  const show = (n) => {
    idx = (n + total) % total;
    slides.forEach((el, i) => { el.hidden = i !== idx; });
    load(idx); load(idx + 1); load(idx - 1);
    if (counter) counter.textContent = `${idx + 1} / ${total}`;
  };
  show(0);

  if (multi) {
    mainApp.querySelectorAll(".media-nav-btn").forEach(btn =>
      btn.addEventListener("click", () => show(idx + Number(btn.dataset.dir)))
    );
    mediaKeyHandler = (e) => {
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    };

    /* En el móvil: deslizar el dedo sobre la imagen, o tocar su mitad izquierda / derecha */
    const viewer = mainApp.querySelector(".work-media-list");
    let startX = null, startY = null;
    viewer.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX; startY = e.touches[0].clientY;
    }, { passive: true });
    viewer.addEventListener("touchend", (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      startX = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
    });
    viewer.addEventListener("click", (e) => {
      const r = viewer.getBoundingClientRect();
      show(idx + (e.clientX < r.left + r.width / 2 ? -1 : 1));
    });
    viewer.classList.add("is-clickable");
  }
}

/* --------------------------------------------------------------------------
   NAVEGACIÓN (#/seccion/obra)
   -------------------------------------------------------------------------- */
function router() {
  const [sectionId, workSlug] = window.location.hash.replace(/^#\//, "").split("/");
  const section = SECTIONS.find(s => s.id === sectionId);

  navMenu.classList.remove("open");
  mediaKeyHandler = null;
  mainApp.scrollTop = 0;

  if (!section) return renderHome();

  document.body.className = "is-page";
  setActiveNavLink(section.id);

  if (section.id === "sobre-mi") return renderAbout(section);

  const work = workSlug && worksOf(section.id).find(w => w.slug === workSlug);
  if (work) return renderWork(section, work);

  renderGrid(section);
}

/* --------------------------------------------------------------------------
   PROTECCIÓN DE IMÁGENES
   Desactiva el clic derecho ("Guardar imagen como...") y arrastrar las fotos.
   -------------------------------------------------------------------------- */
document.addEventListener("contextmenu", (e) => {
  if (e.target.closest("img, .bg-layer")) e.preventDefault();
});
document.addEventListener("dragstart", (e) => {
  if (e.target.tagName === "IMG") e.preventDefault();
});
/* Ctrl+S / Cmd+S ("Guardar página como...", que descarga las imágenes visibles) */
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") e.preventDefault();
});

renderMenu();
setupHomeSocial();
window.addEventListener("hashchange", router);
router();
