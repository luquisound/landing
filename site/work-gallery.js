"use strict";

(() => {
  const wall = document.querySelector(".gallery-wall");
  const cards = [...document.querySelectorAll(".project-card")];
  const filters = [...document.querySelectorAll("[data-filter]")];
  const columnButtons = [...document.querySelectorAll(".layout-controls button[data-columns]")];
  const status = document.getElementById("filter-status");
  const dialog = document.getElementById("project-dialog");
  const image = document.getElementById("project-image");
  const video = document.getElementById("project-video");
  const mediaError = document.getElementById("project-media-error");
  const mediaSelector = document.getElementById("project-media-selector");
  const videoRetry = document.createElement("button");
  videoRetry.id = "project-video-retry";
  videoRetry.type = "button";
  videoRetry.className = "media-carousel-retry";
  videoRetry.textContent = "Reintentar";
  videoRetry.hidden = true;
  const mediaRegion = dialog?.querySelector(".project-visual");
  const mediaStage = dialog?.querySelector(".lightbox-stage");
  const mediaTitle = document.getElementById("project-media-title");
  const description = dialog?.querySelector(".project-description");
  const closeButton = dialog?.querySelector("[data-close-dialog]");
  const title = document.getElementById("project-title");
  const summary = document.getElementById("project-summary");
  const stepsHeading = dialog?.querySelector(".project-detail-heading");
  const steps = document.getElementById("project-steps");
  const serviceLinks = document.getElementById("project-service-links");
  const consultation = document.getElementById("project-consult");
  const counter = document.getElementById("project-counter");
  const previous = document.getElementById("project-prev");
  const next = document.getElementById("project-next");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ui = window.LuquisoundUI;
  const cases = new Map((window.LuquisoundCases || []).map(project => [project.id, project]));
  const categories = { all: "Todos los trabajos", audio: "Audio", insonorizacion: "Insonorización", personalizacion: "Personalización" };
  let activeCard = null;
  let activeMediaIndex = 0;
  let revealObserver = null;
  let restoringHistory = false;
  let leavingPage = false;

  if (!wall || !cards.length || !dialog || !image || !video || !mediaRegion || !mediaStage || !mediaSelector || !mediaError || !title || !counter || !previous || !next || !ui?.createMediaCarousel) return;

  const cardId = card => card.dataset.case || `foto-${card.dataset.index}`;
  const cardCategories = card => card.dataset.category.split(/\s+/);
  const matchesCategory = (card, category) => category === "all" || cardCategories(card).includes(category);

  function visibleCards() {
    return cards.filter(card => !card.hidden);
  }

  function navigationCards() {
    const visible = visibleCards();
    // A shared case may be opened while the gallery retains a different filter.
    return activeCard && !visible.includes(activeCard) ? [activeCard, ...visible] : visible;
  }

  function updateCardLinks() {
    cards.forEach(card => {
      const url = new URL(window.location.href);
      url.searchParams.set("trabajo", cardId(card));
      card.href = url.pathname + url.search;
    });
  }

  function applyFilter(category, updateUrl = false, revealCards = true) {
    wall.classList.remove("loading-lead");
    const selectedCategory = Object.hasOwn(categories, category) ? category : "all";
    filters.forEach(button => {
      const selected = button.dataset.filter === selectedCategory;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    cards.forEach(card => {
      card.hidden = !matchesCategory(card, selectedCategory);
      if (!card.hidden && revealCards) card.classList.add("is-visible");
    });
    if (status) status.textContent = `${categories[selectedCategory]}: ${visibleCards().length} trabajos.`;
    const url = new URL(window.location.href);
    if (selectedCategory === "all") url.searchParams.delete("categoria");
    else url.searchParams.set("categoria", selectedCategory);
    if (url.href !== window.location.href) {
      if (updateUrl) window.history.pushState(window.history.state, "", url);
      else window.history.replaceState(window.history.state, "", url);
    }
    updateCardLinks();
    updateCounter();
  }

  function applyColumns(columns, updateUrl = false) {
    const selectedColumns = columns === "2" ? "2" : "3";
    wall.dataset.columns = selectedColumns;
    columnButtons.forEach(button => {
      const selected = button.dataset.columns === selectedColumns;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    const url = new URL(window.location.href);
    if (selectedColumns === "3") url.searchParams.delete("columnas");
    else url.searchParams.set("columnas", selectedColumns);
    if (url.href !== window.location.href) {
      if (updateUrl) window.history.pushState(window.history.state, "", url);
      else window.history.replaceState(window.history.state, "", url);
    }
    updateCardLinks();
  }

  function releaseVideo() {
    mediaError.hidden = true;
    videoRetry.hidden = true;
    video.pause();
    if (video.hasAttribute("src")) {
      video.removeAttribute("src");
      video.removeAttribute("poster");
      video.load();
    }
    video.hidden = true;
  }

  const carousel = ui.createMediaCarousel({
    region: mediaRegion,
    stage: mediaStage,
    image,
    controls: mediaSelector,
    error: mediaError,
    onShow(media, index) {
      releaseVideo();
      activeMediaIndex = index;
      if (media.type === "video") {
        video.setAttribute("aria-label", media.alt || media.title);
        video.poster = media.poster || "";
        video.src = media.src;
        video.hidden = false;
      }
      const type = media.type === "video" ? "Video" : "Foto";
      mediaTitle.textContent = media.title ? `${type} · ${media.title}` : type;
    }
  });
  mediaSelector.append(videoRetry);
  videoRetry.addEventListener("click", async () => {
    await carousel.show(activeMediaIndex);
    if (video.hidden) return;
    video.focus();
    video.play().catch(() => {});
  });

  function releaseMedia() {
    carousel.clear();
    releaseVideo();
    delete mediaStage.dataset.photoCrop;
    mediaTitle.textContent = "";
  }

  function updateCounter() {
    if (!activeCard) return;
    const visible = navigationCards();
    counter.textContent = `${String(visible.indexOf(activeCard) + 1).padStart(2, "0")} / ${String(visible.length).padStart(2, "0")}`;
    previous.disabled = next.disabled = visible.length < 2;
  }

  function updateWorkUrl(push = false) {
    const url = new URL(window.location.href);
    url.searchParams.set("trabajo", cardId(activeCard));
    if (url.href === window.location.href) return;
    if (push) window.history.pushState({ ...window.history.state, luquisoundWork: true }, "", url);
    else window.history.replaceState(window.history.state, "", url);
  }

  function selectProject(card, updateUrl = true) {
    releaseMedia();
    activeCard = card;
    const project = cases.get(card.dataset.case);
    const sourceImage = card.querySelector("img");
    title.textContent = project?.title || card.dataset.title || "Luquisound";
    if (project) dialog.setAttribute("aria-describedby", "project-summary");
    else dialog.removeAttribute("aria-describedby");
    summary.textContent = project?.summary || "";
    summary.hidden = !project;
    const projectSteps = project?.steps || [];
    steps.replaceChildren();
    stepsHeading.hidden = steps.hidden = projectSteps.length === 0;
    projectSteps.forEach(step => {
      const item = document.createElement("li");
      item.textContent = step;
      steps.append(item);
    });
    serviceLinks.replaceChildren();
    serviceLinks.hidden = !project?.serviceRefs.length;
    (project?.serviceRefs || []).forEach(service => {
      const link = document.createElement("a");
      const serviceQuery = new URLSearchParams({ servicio: service });
      if (project.serviceExamples?.[service]) serviceQuery.set("trabajo", project.id);
      link.href = `servicios.html?${serviceQuery}`;
      link.textContent = categories[service];
      serviceLinks.append(link);
    });
    consultation.hidden = !project;
    const contactUrl = new URL("contacto.html", window.location.href);
    if (project) {
      contactUrl.searchParams.set("trabajo", project.id);
      if (project.serviceRefs.length === 1) contactUrl.searchParams.set("interes", categories[project.serviceRefs[0]]);
    }
    consultation.href = contactUrl.href;
    const media = project?.media.filter(item => !item.serviceOnly) || [{ type: "image", src: sourceImage.getAttribute("src"), alt: sourceImage.alt, title: title.textContent }];
    // Work-only additions precede the shared final photograph.
    const workMedia = project?.workOnlyMedia?.length
      ? [...media.slice(0, -1), ...project.workOnlyMedia, ...media.slice(-1)]
      : media;
    dialog.classList.toggle("has-case", Boolean(project));
    if (card.dataset.photoCrop) mediaStage.dataset.photoCrop = card.dataset.photoCrop;
    carousel.setItems(workMedia, sourceImage);
    updateCounter();
    if (updateUrl) updateWorkUrl();
  }

  function openProject(card, pushHistory = true) {
    if (typeof dialog.showModal !== "function") return false;
    selectProject(card, false);
    const fromGallery = pushHistory || window.history.state?.luquisoundWork;
    const opener = fromGallery && !card.hidden ? card : filters.find(button => button.classList.contains("is-active"));
    if (!ui.openDialog(dialog, opener)) return false;
    if (pushHistory) updateWorkUrl(true);
    return true;
  }

  function navigateProject(direction) {
    const visible = navigationCards();
    if (!visible.length) return;
    const index = (visible.indexOf(activeCard) + direction + visible.length) % visible.length;
    selectProject(visible[index]);
    dialog.scrollTop = 0;
    if (description) description.scrollTop = 0;
    if (!dialog.contains(document.activeElement)) {
      (direction < 0 ? previous : next).focus({ preventScroll: true });
    }
    if (document.activeElement.getBoundingClientRect().bottom > dialog.getBoundingClientRect().bottom) {
      closeButton?.focus({ preventScroll: true });
    }
  }

  cards.forEach(card => {
    card.addEventListener("click", event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (openProject(card)) event.preventDefault();
    });
  });
  previous.addEventListener("click", () => navigateProject(-1));
  next.addEventListener("click", () => navigateProject(1));
  dialog.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
      || event.target.closest("video, input, select, textarea, [contenteditable]")
      || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    navigateProject(event.key === "ArrowLeft" ? -1 : 1);
  });
  filters.forEach(button => {
    const count = button.querySelector("[data-count]");
    if (count) count.textContent = String(cards.filter(card => matchesCategory(card, button.dataset.filter)).length).padStart(2, "0");
    button.addEventListener("click", () => applyFilter(button.dataset.filter, true));
  });
  columnButtons.forEach(button => button.addEventListener("click", () => applyColumns(button.dataset.columns, true)));

  function restoreLocation(revealCards = true) {
    const query = new URLSearchParams(window.location.search);
    // Retired work and standalone-photo links return to the selected gallery.
    if (query.has("trabajo") && !cards.some(card => cardId(card) === query.get("trabajo"))) {
      const url = new URL(window.location.href);
      url.searchParams.delete("trabajo");
      query.delete("trabajo");
      window.history.replaceState(window.history.state, "", url);
    }
    applyFilter(query.get("categoria"), false, revealCards);
    applyColumns(query.get("columnas"));
    const requestedCard = cards.find(card => cardId(card) === query.get("trabajo"));
    if (requestedCard) {
      if (activeCard !== requestedCard || !dialog.open) openProject(requestedCard, false);
    } else if (dialog.open) {
      restoringHistory = true;
      ui.closeDialog(dialog);
    }
  }

  dialog.addEventListener("close", () => {
    wall.classList.remove("defer-covers");
    releaseMedia();
    activeCard = null;
    if (restoringHistory) {
      restoringHistory = false;
      return;
    }
    if (leavingPage) return;
    if (window.history.state?.luquisoundWork) {
      window.history.back();
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete("trabajo");
    window.history.replaceState(window.history.state, "", url);
  });
  window.addEventListener("popstate", () => restoreLocation());
  window.addEventListener("pagehide", () => {
    leavingPage = true;
    releaseMedia();
  });
  window.addEventListener("pageshow", event => {
    leavingPage = false;
    if (event.persisted) {
      activeCard = null;
      restoreLocation();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) video.pause();
  });
  video.addEventListener("error", () => {
    if (video.hidden || !dialog.open || !video.error) return;
    mediaError.textContent = "No se pudo cargar el video. Podés reintentar o elegir otra pieza con las flechas.";
    mediaError.hidden = false;
    videoRetry.hidden = false;
    mediaSelector.hidden = false;
  });

  function applyMotionPreference() {
    revealObserver?.disconnect();
    document.body.classList.remove("gallery-motion");
    if (motionPreference.matches || !("IntersectionObserver" in window)) {
      cards.forEach(card => card.classList.add("is-visible"));
      return;
    }
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: .06, rootMargin: "0px 0px 50px 0px" });
    cards.forEach(card => revealObserver.observe(card));
    document.body.classList.add("gallery-motion");
  }

  restoreLocation(false);
  // Defer lazy covers only for direct entries. In-page opens keep the loaded gallery and scroll.
  if (dialog.open) wall.classList.add("defer-covers");
  if (!dialog.open && !cards[0].hidden) {
    const lead = cards[0].querySelector("img");
    if (!lead.complete && !motionPreference.matches) {
      // Reuse the reveal observer to prioritize visible covers until the first load or scroll.
      wall.classList.add("loading-lead");
      const reveal = () => wall.classList.remove("loading-lead");
      lead.addEventListener("load", reveal, { once: true });
      lead.addEventListener("error", reveal, { once: true });
      window.addEventListener("scroll", reveal, { passive: true, once: true });
    }
    lead.loading = "eager";
  }
  applyMotionPreference();
  motionPreference.addEventListener("change", applyMotionPreference);
  document.querySelectorAll("[data-gallery-controls]").forEach(element => { element.hidden = false; });
})();
