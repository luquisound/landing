"use strict";

const header = document.getElementById("site-header");
const navigation = document.getElementById("navigation");
const menuToggle = document.getElementById("menu-toggle");
const video = document.getElementById("hero-video");
const hero = document.querySelector(".hero");
const featuredWork = document.querySelector(".home-work");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const connection = navigator.connection;
const serviceDialog = document.getElementById("service-dialog");
const consultationForm = document.getElementById("consultation-form");
const desktopNavigation = window.matchMedia("(min-width: 1000px)");
const dialogOpeners = new WeakMap();
let heroSource = "";
let heroLoadFailed = false;
let heroCovered = false;

document.documentElement.classList.add("js");

function setMenu(open) {
  if (!header || !navigation || !menuToggle) return;
  open = open && !desktopNavigation.matches;
  navigation.classList.toggle("is-open", open);
  header.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.innerHTML = open ? 'Cerrar <span aria-hidden="true">−</span>' : 'Menú <span aria-hidden="true">+</span>';
}

if (header && navigation && menuToggle) {
  menuToggle.hidden = false;
  menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", (event) => {
    if (menuToggle.getAttribute("aria-expanded") === "true" && !header.contains(event.target)) setMenu(false);
  });
  header.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  desktopNavigation.addEventListener("change", () => setMenu(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menuToggle.focus();
    }
  });
  window.addEventListener("scroll", () => header.classList.toggle("is-scrolled", window.scrollY > 40), { passive: true });
  header.classList.toggle("is-scrolled", window.scrollY > 40);
  const measureHeader = () => {
    if (!header.classList.contains("menu-open")) {
      document.documentElement.style.setProperty("--header-height", `${header.getBoundingClientRect().height}px`);
    }
  };
  new ResizeObserver(measureHeader).observe(header);
  measureHeader();
}

function syncDialogState() {
  document.body.classList.toggle("dialog-open", Boolean(document.querySelector("dialog[open]")));
}

function openDialog(dialog, opener = document.activeElement) {
  if (!dialog || typeof dialog.showModal !== "function") return false;
  setMenu(false);
  if (!dialog.open) {
    dialogOpeners.set(dialog, opener);
    dialog.showModal();
  }
  syncDialogState();
  return true;
}

function closeDialog(dialog) {
  if (dialog?.open) dialog.close();
}

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDialog(dialog);
  });
  dialog.addEventListener("close", () => {
    syncDialogState();
    const opener = dialogOpeners.get(dialog);
    if (!document.querySelector("dialog[open]") && opener?.isConnected && opener.getClientRects().length) {
      opener.focus({ preventScroll: true });
      const rect = opener.getBoundingClientRect();
      if (rect.bottom <= (header?.getBoundingClientRect().bottom ?? 0) || rect.top >= window.innerHeight) {
        opener.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
    }
  });
});
document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => closeDialog(button.closest("dialog")));
});
function createMediaCarousel({ region, stage, image, controls, error, onShow }) {
  let items = [];
  let displayedIndex = -1;
  let requestedIndex = -1;
  let generation = 0;
  let motionVersion = 0;
  let preparedImages = new Map();
  let swipe = null;
  const animations = new Set();
  const previous = document.createElement("button");
  const next = document.createElement("button");
  const counter = document.createElement("span");
  const announcement = document.createElement("span");
  const retry = document.createElement("button");
  previous.type = next.type = retry.type = "button";
  previous.textContent = "←";
  next.textContent = "→";
  previous.setAttribute("aria-label", "Foto o video anterior");
  next.setAttribute("aria-label", "Foto o video siguiente");
  counter.className = "media-carousel-counter";
  counter.setAttribute("aria-hidden", "true");
  announcement.className = "sr-only";
  announcement.setAttribute("aria-live", "polite");
  announcement.setAttribute("aria-atomic", "true");
  retry.className = "media-carousel-retry";
  retry.textContent = "Reintentar";
  retry.hidden = true;
  controls.classList.add("media-carousel-controls");
  controls.replaceChildren(previous, counter, next, retry, announcement);
  region.setAttribute("role", "group");
  region.setAttribute("aria-roledescription", "carrusel");
  if (!region.hasAttribute("aria-label") && !region.hasAttribute("aria-labelledby")) region.setAttribute("aria-label", "Fotos y videos del trabajo");
  stage.classList.add("media-carousel-stage");
  stage.tabIndex = 0;

  function cancelMotion() {
    motionVersion += 1;
    animations.forEach(animation => animation.cancel());
    animations.clear();
    stage.style.removeProperty("height");
    stage.style.removeProperty("overflow");
    image.style.removeProperty("opacity");
  }

  async function animate(element, keyframes, duration) {
    if (!element.animate || reducedMotion.matches || document.hidden) return;
    const animation = element.animate(keyframes, { duration, easing: "cubic-bezier(.16, 1, .3, 1)", fill: "forwards" });
    animations.add(animation);
    await animation.finished.catch(() => {});
    animations.delete(animation);
    animation.cancel();
  }

  function loadPhoto(media, priority = "high") {
    const cache = preparedImages;
    if (!cache.has(media.src)) {
      const prepared = new Image();
      prepared.fetchPriority = priority;
      prepared.src = media.src;
      const ready = prepared.decode().then(() => prepared).catch(cause => {
        cache.delete(media.src);
        throw cause;
      });
      cache.set(media.src, ready);
    }
    return cache.get(media.src);
  }

  function updateControls() {
    controls.hidden = items.length < 2;
    previous.disabled = next.disabled = items.length < 2;
    counter.textContent = `${displayedIndex < 0 ? "—" : displayedIndex + 1} / ${items.length}`;
  }

  function commit(media, index, prepared) {
    stage.dataset.mediaType = media.type;
    image.hidden = media.type !== "image";
    if (media.type === "image") {
      stage.style.setProperty("--media-ratio", String(prepared.naturalWidth / prepared.naturalHeight));
      image.width = prepared.naturalWidth;
      image.height = prepared.naturalHeight;
      image.src = media.src;
      image.alt = media.alt || media.title || "Fotografía del trabajo";
    } else {
      stage.style.removeProperty("--media-ratio");
    }
    onShow(media, index);
    displayedIndex = index;
    updateControls();
    announcement.textContent = `${media.type === "video" ? "Video" : "Foto"} ${index + 1} de ${items.length}: ${media.title || media.alt || "Trabajo Luquisound"}`;
    if (connection?.saveData) return;
    for (const offset of [-1, 1]) {
      const adjacent = items[(index + offset + items.length) % items.length];
      if (adjacent?.type === "image") loadPhoto(adjacent, "low").catch(() => {});
    }
  }

  async function select(index, animated) {
    if (!items.length) return;
    requestedIndex = (index % items.length + items.length) % items.length;
    const selection = requestedIndex;
    const media = items[selection];
    const request = ++generation;
    cancelMotion();
    const motion = motionVersion;
    const canAnimate = () => animated && motion === motionVersion && !reducedMotion.matches && !document.hidden;
    error.hidden = true;
    retry.hidden = true;
    stage.setAttribute("aria-busy", "true");
    try {
      const prepared = media.type === "image" ? await loadPhoto(media) : null;
      if (request !== generation) return;
      const previousPhoto = displayedIndex >= 0 && !image.hidden;
      if (canAnimate() && previousPhoto && media.type === "image") {
        await animate(image, [{ opacity: 1 }, { opacity: 0 }], 90);
        if (request !== generation) return;
        if (canAnimate()) image.style.opacity = "0";
        const fromHeight = stage.getBoundingClientRect().height;
        commit(media, selection, prepared);
        // The displayed image can retain its previous intrinsic size just after src changes.
        const toHeight = stage.getBoundingClientRect().width * prepared.naturalHeight / prepared.naturalWidth;
        if (canAnimate() && Math.abs(fromHeight - toHeight) > 1) {
          stage.style.height = `${toHeight}px`;
          stage.style.overflow = "hidden";
          await animate(stage, [{ height: `${fromHeight}px` }, { height: `${toHeight}px` }], 120);
          if (request !== generation) return;
        }
        stage.style.removeProperty("height");
        stage.style.removeProperty("overflow");
        if (canAnimate()) await animate(image, [{ opacity: 0 }, { opacity: 1 }], 120);
      } else {
        commit(media, selection, prepared);
      }
      if (request !== generation) return;
      image.style.removeProperty("opacity");
      stage.removeAttribute("aria-busy");
    } catch {
      if (request !== generation) return;
      cancelMotion();
      stage.removeAttribute("aria-busy");
      error.textContent = "No se pudo cargar la imagen. Podés reintentar o elegir otra con las flechas.";
      error.hidden = false;
      retry.hidden = false;
      controls.hidden = false;
      requestedIndex = displayedIndex;
      retry.onclick = () => select(selection, true);
    }
  }

  function show(index) {
    return select(index, true);
  }

  function navigate(direction) {
    if (items.length) show((requestedIndex < 0 ? 0 : requestedIndex) + direction);
  }

  function clear() {
    generation += 1;
    cancelMotion();
    items = [];
    displayedIndex = requestedIndex = -1;
    preparedImages = new Map();
    swipe = null;
    error.hidden = true;
    image.hidden = true;
    image.removeAttribute("src");
    delete stage.dataset.mediaType;
    stage.style.removeProperty("--media-ratio");
    retry.hidden = true;
    retry.onclick = null;
    controls.hidden = true;
    announcement.textContent = "";
    stage.removeAttribute("aria-busy");
  }

  function setItems(media, cover) {
    clear();
    items = media;
    // Use the existing cover dimensions only when the first slide is that exact photo.
    const first = items[0];
    if (first?.type === "image") {
      const matchesCover = cover?.getAttribute("src") === first.src;
      const width = first.width || (matchesCover && Number(cover.getAttribute("width")));
      const height = first.height || (matchesCover && Number(cover.getAttribute("height")));
      if (width && height) {
        stage.dataset.mediaType = "image";
        stage.style.setProperty("--media-ratio", String(width / height));
      }
    }
    updateControls();
    return select(0, false);
  }

  previous.addEventListener("click", () => navigate(-1));
  next.addEventListener("click", () => navigate(1));
  region.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || items.length < 2) return;
    if (!stage.contains(event.target) && !controls.contains(event.target)) return;
    if (event.target.closest("video, input, select, textarea, [contenteditable]")) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    navigate(event.key === "ArrowLeft" ? -1 : 1);
  });
  stage.addEventListener("pointerdown", event => {
    if (!event.isPrimary) {
      swipe = null;
      return;
    }
    if (!["touch", "pen"].includes(event.pointerType) || items.length < 2 || image.hidden || event.target.closest("video")) return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", event => {
    if (swipe?.id === event.pointerId && Math.abs(event.clientY - swipe.y) > 20 && Math.abs(event.clientY - swipe.y) > Math.abs(event.clientX - swipe.x)) swipe = null;
  });
  stage.addEventListener("pointerup", event => {
    const gesture = swipe;
    swipe = null;
    if (!gesture || gesture.id !== event.pointerId) return;
    const horizontal = event.clientX - gesture.x;
    const vertical = event.clientY - gesture.y;
    if (Math.abs(horizontal) >= 40 && Math.abs(horizontal) > Math.abs(vertical) * 1.5) navigate(horizontal < 0 ? 1 : -1);
  });
  stage.addEventListener("pointercancel", () => { swipe = null; });
  stage.addEventListener("lostpointercapture", () => { swipe = null; });
  stage.addEventListener("dragstart", event => { if (event.target === image) event.preventDefault(); });
  window.addEventListener("resize", cancelMotion);
  reducedMotion.addEventListener("change", cancelMotion);
  document.addEventListener("visibilitychange", () => { if (document.hidden) cancelMotion(); });
  clear();
  return { setItems, show, clear };
}

window.LuquisoundUI = { openDialog, closeDialog, createMediaCarousel };

function applyMotionPreference() {
  if (!video || !hero) return;
  const source = desktopNavigation.matches ? video.dataset.desktopSource : video.dataset.mobileSource;
  const poster = desktopNavigation.matches ? video.dataset.desktopPoster : video.dataset.mobilePoster;
  video.poster = poster;
  if (source !== heroSource) {
    video.pause();
    video.removeAttribute("src");
    video.load();
    heroSource = source;
    heroLoadFailed = false;
  }
  const staticHero = reducedMotion.matches || Boolean(connection?.saveData);
  hero.classList.toggle("hero-video-reduced", staticHero || heroLoadFailed);
  if (staticHero) {
    video.pause();
    if (video.hasAttribute("src")) {
      video.removeAttribute("src");
      video.load();
    }
    return;
  }
  if (document.hidden || heroCovered || heroLoadFailed) {
    video.pause();
    return;
  }
  if (!video.hasAttribute("src")) {
    video.src = source;
    video.load();
  }
  video.play().catch(error => {
    if (error.name === "AbortError" || source !== heroSource) return;
    heroLoadFailed = true;
    applyMotionPreference();
  });
}

if (video) {
  video.addEventListener("error", () => {
    if (!video.hasAttribute("src")) return;
    heroLoadFailed = true;
    applyMotionPreference();
  });
  reducedMotion.addEventListener("change", applyMotionPreference);
  connection?.addEventListener("change", applyMotionPreference);
  desktopNavigation.addEventListener("change", applyMotionPreference);
  document.addEventListener("visibilitychange", applyMotionPreference);
  let heroFrame = 0;
  function updateHeroCoverage() {
    heroFrame = 0;
    const heroRect = hero.getBoundingClientRect();
    const workTop = featuredWork?.getBoundingClientRect().top ?? heroRect.bottom;
    const viewportHeight = window.innerHeight;
    const progress = reducedMotion.matches ? 0 : Math.max(0, Math.min(1, (viewportHeight - workTop) / viewportHeight));
    const actionsBottom = hero.querySelector(".hero-actions")?.getBoundingClientRect().bottom ?? heroRect.bottom;
    hero.inert = Boolean(featuredWork && workTop <= actionsBottom);
    hero.style.setProperty("--hero-cover", String(progress));
    const covered = heroRect.bottom <= 0 || heroRect.top >= viewportHeight || workTop <= (header?.getBoundingClientRect().bottom ?? 0) + 24;
    if (covered !== heroCovered) {
      heroCovered = covered;
      applyMotionPreference();
    }
  }
  function scheduleHeroCoverage() {
    if (!heroFrame) heroFrame = requestAnimationFrame(updateHeroCoverage);
  }
  window.addEventListener("scroll", scheduleHeroCoverage, { passive: true });
  window.addEventListener("resize", scheduleHeroCoverage);
  window.addEventListener("pageshow", scheduleHeroCoverage);
  reducedMotion.addEventListener("change", scheduleHeroCoverage);
  updateHeroCoverage();
  applyMotionPreference();
}

const serviceCards = [...document.querySelectorAll("[data-open-service]")];
let restoringServiceHistory = false;
let leavingPage = false;
function openService(card, updateHistory = true) {
  if (!serviceDialog || !card || typeof serviceDialog.showModal !== "function") return false;
  const name = card.querySelector(".work-name").textContent;
  if (!window.LuquisoundServices?.prepare(card)) {
    const image = card.querySelector("img");
    const dialogImage = document.getElementById("service-dialog-image");
    dialogImage.src = image.getAttribute("src");
    dialogImage.alt = image.alt;
    document.getElementById("service-dialog-title").textContent = name;
    document.getElementById("service-dialog-description").textContent = "Conocé los detalles de este servicio y consultanos por tu vehículo.";
    document.getElementById("service-dialog-cta").href = "contacto.html?interes=" + encodeURIComponent(name);
  }
  const url = new URL(location.href);
  url.searchParams.set("servicio", card.dataset.openService);
  if (updateHistory) url.searchParams.delete("trabajo");
  if (updateHistory && url.href !== location.href) history.pushState({ ...history.state, luquisoundService: true }, "", url);
  return openDialog(serviceDialog, card);
}
serviceCards.forEach(card => card.addEventListener("click", (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (openService(card)) event.preventDefault();
}));
if (serviceDialog) {
  function restoreService() {
    const params = new URLSearchParams(location.search);
    const requestedService = params.get("servicio");
    const card = serviceCards.find(card => card.dataset.openService === requestedService);
    if (card && serviceDialog.open && serviceDialog.dataset.service === requestedService
      && (!params.has("trabajo") || params.get("trabajo") === serviceDialog.dataset.work)) return;
    if (card) openService(card, false);
    else if (serviceDialog.open) {
      restoringServiceHistory = true;
      closeDialog(serviceDialog);
    }
  }
  serviceDialog.addEventListener("close", () => {
    if (restoringServiceHistory) {
      restoringServiceHistory = false;
      return;
    }
    if (leavingPage) return;
    if (history.state?.luquisoundService) {
      const opener = dialogOpeners.get(serviceDialog);
      window.addEventListener("popstate", () => {
        requestAnimationFrame(() => {
          if (!leavingPage && !document.querySelector("dialog[open]") && opener?.isConnected && opener.getClientRects().length) {
            opener.focus({ preventScroll: true });
          }
        });
      }, { once: true });
      history.back();
      return;
    }
    const url = new URL(location.href);
    url.searchParams.delete("servicio");
    url.searchParams.delete("trabajo");
    history.replaceState(history.state, "", url);
  });
  window.addEventListener("popstate", restoreService);
  window.addEventListener("pagehide", () => { leavingPage = true; });
  window.addEventListener("pageshow", event => {
    leavingPage = false;
    if (event.persisted) restoreService();
  });
  restoreService();
}

if (consultationForm) {
  const floatingWhatsApp = document.getElementById("floating-whatsapp");
  const contactParams = new URLSearchParams(location.search);
  const selectedInterest = contactParams.get("interes");
  const workId = contactParams.get("trabajo");
  const viewedWork = window.LuquisoundCases?.find(work => work.id === workId);
  const interestField = document.getElementById("interest");
  const vehicleField = document.getElementById("vehicle");
  const yearField = document.getElementById("vehicle-year");
  const whatsappBaseUrl = "https://wa.me/5491173581958";
  const hasSelectedInterest = [...interestField.options].some(option => option.value === selectedInterest);
  if (hasSelectedInterest) interestField.value = selectedInterest;
  const contactShell = consultationForm.closest(".contact-shell");
  let consultationFocusFrame = 0;
  function keepConsultationFocusVisible(element) {
    cancelAnimationFrame(consultationFocusFrame);
    if (!element?.matches("input, select, textarea, button, a") || !contactShell.contains(element)) return;
    consultationFocusFrame = requestAnimationFrame(() => {
      if (document.activeElement !== element || !element.isConnected) return;
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const viewportTop = window.visualViewport?.offsetTop ?? 0;
      const viewportBottom = viewportTop + (window.visualViewport?.height ?? window.innerHeight);
      const headerRect = header?.getBoundingClientRect();
      const headerVisible = headerRect && headerRect.bottom > viewportTop && headerRect.top < viewportBottom;
      const safeTop = headerVisible ? Math.max(viewportTop + 24, headerRect.bottom + 16) : viewportTop + 24;
      const floatingRect = floatingWhatsApp?.getBoundingClientRect();
      const floatingVisible = floatingRect && floatingRect.top < viewportBottom && floatingRect.bottom > viewportTop;
      const safeBottom = floatingVisible ? Math.min(viewportBottom - 24, floatingRect.top - 16) : viewportBottom - 24;
      if (rect.top >= safeTop && rect.bottom <= safeBottom) return;
      const desiredTop = safeTop + Math.max(0, (safeBottom - safeTop - rect.height) / 2);
      window.scrollBy({ top: rect.top - desiredTop, behavior: reducedMotion.matches ? "auto" : "smooth" });
    });
  }
  contactShell.addEventListener("focusin", event => keepConsultationFocusVisible(event.target));
  const viewport = window.visualViewport;
  function updateContactViewport() {
    // Some mobile keyboards shrink only the visual viewport, leaving fixed controls behind them.
    const coveredHeight = viewport?.scale === 1 ? Math.max(0, window.innerHeight - Math.round(viewport.height)) : 0;
    document.body.style.setProperty("--contact-covered-height", `${coveredHeight}px`);
    document.body.style.setProperty("--contact-covered-bottom", `${Math.max(0, coveredHeight - (viewport?.offsetTop ?? 0))}px`);
  }
  const restoreContactFocusVisibility = () => {
    updateContactViewport();
    keepConsultationFocusVisible(document.activeElement);
  };
  updateContactViewport();
  window.addEventListener("resize", restoreContactFocusVisibility);
  viewport?.addEventListener("resize", restoreContactFocusVisibility);
  viewport?.addEventListener("scroll", updateContactViewport);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted || !hasSelectedInterest) return;
    vehicleField.focus({ preventScroll: true });
  });
  vehicleField.addEventListener("input", () => vehicleField.setCustomValidity(""));
  function validateVehicleYear() {
    const currentYear = new Date().getFullYear();
    const year = Number(yearField.value);
    const validYear = /^[0-9]{4}$/.test(yearField.value) && year >= 1900 && year <= currentYear;
    yearField.setCustomValidity(yearField.value && !validYear ? `Ingresá un año entre 1900 y ${currentYear}.` : "");
  }
  yearField.addEventListener("input", validateVehicleYear);
  consultationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    vehicleField.setCustomValidity(vehicleField.value.trim() ? "" : "Completá este campo.");
    validateVehicleYear();
    if (!consultationForm.reportValidity()) return;
    const data = new FormData(consultationForm);
    const vehicle = String(data.get("vehicle")).trim();
    const year = String(data.get("year")).trim();
    const interest = String(data.get("interest"));
    const idea = String(data.get("idea")).trim();
    const message = `Hola Luquisound. Tengo un ${vehicle} ${year}.\n\nMe interesa: ${interest}.`
      + (viewedWork ? `\n\nVi en la web el trabajo «${viewedWork.title}».` : "")
      + (idea ? `\n\nMi idea: ${idea}` : "");
    window.open(whatsappBaseUrl + "?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
  });
  document.getElementById("consultation-fields").disabled = false;
}

document.querySelectorAll("[data-app-only]").forEach(element => { element.hidden = false; });
