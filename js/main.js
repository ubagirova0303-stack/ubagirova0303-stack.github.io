function watchPhotoAsset(image) {
  const frame = image.parentElement;

  if (!frame) {
    return;
  }

  const updatePhotoState = () => {
    if (image.naturalWidth > 0) {
      image.hidden = false;
      frame.classList.add("has-image");
      frame.classList.remove("image-fallback");
    } else if (image.complete) {
      image.hidden = true;
      frame.classList.remove("has-image");
      frame.classList.add("image-fallback");
    }
  };

  if (image.dataset.photoWatch !== "true") {
    image.dataset.photoWatch = "true";
    image.addEventListener("load", updatePhotoState);
    image.addEventListener("error", updatePhotoState);
  }

  updatePhotoState();
}

document.querySelectorAll(".photo-asset[data-image-fallback]").forEach(watchPhotoAsset);

const mainContent = document.querySelector("main");
const supportsNativeViewTransitions = Boolean(
  window.CSS &&
  CSS.supports("view-transition-name: main-nav") &&
  typeof document.startViewTransition === "function"
);

function fadeMainWithoutViewTransitions() {
  if (supportsNativeViewTransitions || !mainContent) {
    return;
  }

  mainContent.classList.remove("main-fallback-fade");
  void mainContent.offsetWidth;
  mainContent.classList.add("main-fallback-fade");
}

document.addEventListener("DOMContentLoaded", fadeMainWithoutViewTransitions, { once: true });
window.addEventListener("pageshow", (event) => {
  const navigationEntry = performance.getEntriesByType("navigation")[0];

  if (event.persisted || (navigationEntry && navigationEntry.type === "back_forward")) {
    fadeMainWithoutViewTransitions();
  }
});

const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  });
}

const notebook = document.querySelector(".planner");

if (notebook) {
  const tabs = Array.from(notebook.querySelectorAll('[role="tab"]'));

  function activateNotebookTab(tab, moveFocus = false) {
    if (tab.getAttribute("aria-selected") === "true") {
      if (moveFocus) {
        tab.focus();
      }

      return;
    }

    tabs.forEach((item) => {
      const selected = item === tab;
      const panel = document.getElementById(item.getAttribute("aria-controls"));

      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;

      if (panel) {
        panel.hidden = !selected;
      }
    });

    if (moveFocus) {
      tab.focus();
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateNotebookTab(tab));
    tab.addEventListener("keydown", (event) => {
      let nextIndex;

      if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      activateNotebookTab(tabs[nextIndex], true);
    });
  });
}

const certificateModal = document.querySelector("#certificate-modal");

if (certificateModal) {
  const certificateDetails = {
    "deans-list": {
      category: "FALL 2025",
      title: "Dean's List of Distinction",
      issuer: "ADA University",
      image: "assets/images/cert-dean.jpg.jpeg"
    },
    "high-performance": {
      category: "SPRING 2026",
      title: "List of High Performance",
      issuer: "ADA University",
      image: "assets/images/cert-high.jpg.jpeg"
    },
    entrepreneurship: {
      category: "ENTREPRENEURSHIP",
      title: "Introduction to Entrepreneurship Certificate",
      issuer: "SABAH.academy · Feb–May 2026",
      image: "assets/images/cert-sabah.jpg.jpeg"
    }
  };
  const modalCategory = certificateModal.querySelector("#certificate-modal-category");
  const modalTitle = certificateModal.querySelector("#certificate-modal-title");
  const modalIssuer = certificateModal.querySelector("#certificate-modal-issuer");
  const preview = certificateModal.querySelector("#certificate-preview");
  const closeButton = certificateModal.querySelector(".certificate-modal-close");
  let returnFocus = null;
  let closeTimer;

  function closeCertificateModal() {
    if (certificateModal.hidden || !certificateModal.classList.contains("is-open")) {
      return;
    }

    certificateModal.classList.remove("is-open");
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      certificateModal.hidden = true;
      document.body.classList.remove("modal-open");

      if (returnFocus && returnFocus.isConnected) {
        returnFocus.focus();
      }
    }, 450);
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest(".certificate-trigger");

    if (!trigger) {
      return;
    }

    const certificate = certificateDetails[trigger.dataset.certificate];

    if (!certificate) {
      return;
    }

    returnFocus = trigger;
    modalCategory.textContent = certificate.category;
    modalTitle.textContent = certificate.title;
    modalIssuer.textContent = certificate.issuer;
    preview.alt = `${certificate.title}, issued by ${certificate.issuer}`;
    preview.src = certificate.image;
    watchPhotoAsset(preview);

    window.clearTimeout(closeTimer);
    certificateModal.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(() => {
      certificateModal.classList.add("is-open");
      closeButton.focus();
    });
  });

  closeButton.addEventListener("click", closeCertificateModal);

  certificateModal.addEventListener("click", (event) => {
    if (event.target === certificateModal) {
      closeCertificateModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (certificateModal.hidden || !certificateModal.classList.contains("is-open")) {
      return;
    }

    if (event.key === "Escape") {
      closeCertificateModal();
    } else if (event.key === "Tab") {
      event.preventDefault();
      closeButton.focus();
    }
  });
}

const revealGroups = ".project-card, .certificate-card, .planner, .detail-block, .honors";
const revealTargets = Array.from(document.querySelectorAll(
  "main h1, main h2, main .project-card, main .certificate-card, main .planner, main .detail-block, main .honors"
)).filter((target) => {
  const group = target.parentElement.closest(revealGroups);
  return !group || target.matches(revealGroups);
});

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

  revealTargets.forEach((target) => {
    target.classList.add("scroll-reveal");
    revealObserver.observe(target);
  });
}

const projectJourney = document.querySelector("#project-journey");

if (projectJourney) {
  const projectStage = projectJourney.querySelector(".project-stage");
  const projectWorld = projectJourney.querySelector("#project-world");
  const projectStops = Array.from(projectWorld.querySelectorAll(".project-stop"));
  const projectCards = projectStops.map((stop) => stop.querySelector(".project-card"));
  const walker = projectJourney.querySelector("#project-walker");
  const walkerStatus = projectJourney.querySelector("#walker-status");
  const progressBar = document.querySelector("#project-progress");
  const progressFill = progressBar.querySelector("span");
  const markers = Array.from(projectJourney.querySelectorAll(".road-marker"));
  const siteHeader = document.querySelector(".site-header");
  const stationLabels = [
    "01 • Portfolio Site",
    "02 • LEGO EV3 Robot! ⚡",
    "03 • Hour of AI Lead",
    "04 • Logic Gates Lab",
    "05 • Brewlish Academy"
  ];
  let currentProgress = 0;
  let activeStation = -1;
  let previousProgress = 0;
  let animationFrame = 0;
  let walkTimer;

  function getJourneyMetrics() {
    const headerHeight = siteHeader ? siteHeader.getBoundingClientRect().height : 0;
    const journeyTop = projectJourney.getBoundingClientRect().top + window.scrollY;
    const scrollRange = Math.max(1, projectJourney.offsetHeight - projectStage.offsetHeight);

    return {
      start: journeyTop - headerHeight,
      range: scrollRange
    };
  }

  function updateActiveStation(index) {
    if (activeStation === index) {
      return;
    }

    activeStation = index;
    projectCards.forEach((card, cardIndex) => {
      card.classList.toggle("is-active", cardIndex === index);
      const trigger = card.querySelector(".project-trigger");
      const videoLink = card.querySelector(".project-video-link");

      if (trigger) {
        trigger.tabIndex = cardIndex === index ? 0 : -1;
      }

      if (videoLink) {
        videoLink.tabIndex = cardIndex === index ? 0 : -1;
      }
    });
    markers.forEach((marker, markerIndex) => {
      const selected = markerIndex === index;
      marker.classList.toggle("is-active", selected);
      const markerSpacing = Math.min(23, 47 / Math.max(index, markers.length - 1 - index, 1));
      marker.style.left = `calc(50% + ${(markerIndex - index) * markerSpacing}%)`;

      if (selected) {
        marker.setAttribute("aria-current", "step");
      } else {
        marker.removeAttribute("aria-current");
      }
    });

    walkerStatus.textContent = stationLabels[index];
    walker.classList.toggle("is-robot-stop", index === 1);
    walker.classList.toggle("is-near-end", index >= projectStops.length - 2);
  }

  function updateProjectJourney() {
    animationFrame = 0;
    const { start, range } = getJourneyMetrics();
    const progress = Math.min(1, Math.max(0, (window.scrollY - start) / range));
    const stationIndex = Math.min(projectStops.length - 1, Math.round(progress * (projectStops.length - 1)));
    const stageWidth = projectStage.clientWidth;
    const walkerEnd = Math.max(0, stageWidth - 118);

    currentProgress = progress;
    projectWorld.style.transform = `translate3d(${-progress * stageWidth * (projectStops.length - 1)}px, 0, 0)`;
    walker.style.left = `${progress * walkerEnd}px`;
    progressFill.style.transform = `scaleX(${progress})`;
    progressBar.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    updateActiveStation(stationIndex);

    if (Math.abs(progress - previousProgress) > 0.0001) {
      walker.classList.add("is-walking");
      window.clearTimeout(walkTimer);
      walkTimer = window.setTimeout(() => walker.classList.remove("is-walking"), 180);
    }

    previousProgress = progress;
  }

  function scheduleJourneyUpdate() {
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(updateProjectJourney);
    }
  }

  function scrollToStation(index) {
    const { start, range } = getJourneyMetrics();
    window.scrollTo({
      top: start + range * (index / (projectStops.length - 1)),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  }

  projectJourney.classList.add("is-enhanced");
  progressBar.classList.add("is-active");
  projectCards.forEach((card, index) => {
    const trigger = card.querySelector(".project-trigger");
    const videoLink = card.querySelector(".project-video-link");

    if (trigger) {
      trigger.tabIndex = index === 0 ? 0 : -1;
    }

    if (videoLink) {
      videoLink.tabIndex = -1;
      videoLink.addEventListener("click", (event) => event.stopPropagation());
    }
  });
  markers.forEach((marker) => {
    marker.addEventListener("click", () => scrollToStation(Number(marker.dataset.station)));
  });

  document.addEventListener("click", (event) => {
    const card = event.target.closest(".project-card");

    if (!card || event.target.closest("a")) {
      return;
    }

    const cardIndex = projectCards.indexOf(card);
    projectCards.forEach((item, index) => {
      const trigger = item.querySelector(".project-trigger");
      const videoLink = item.querySelector(".project-video-link");

      if (trigger) {
        trigger.tabIndex = index === cardIndex ? 0 : -1;
      }

      if (videoLink) {
        videoLink.tabIndex = index === cardIndex ? 0 : -1;
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }

    if (document.body.classList.contains("modal-open") || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const target = event.target;
    const interactive = target.closest("input, textarea, select, [contenteditable='true'], a");

    if (interactive) {
      return;
    }

    const journeyRect = projectJourney.getBoundingClientRect();

    if (journeyRect.bottom <= 0 || journeyRect.top >= window.innerHeight) {
      return;
    }

    event.preventDefault();
    const nextStation = Math.max(0, Math.min(
      projectStops.length - 1,
      Math.round(currentProgress * (projectStops.length - 1)) + (event.key === "ArrowRight" ? 1 : -1)
    ));
    scrollToStation(nextStation);
  });

  window.addEventListener("scroll", scheduleJourneyUpdate, { passive: true });
  window.addEventListener("resize", scheduleJourneyUpdate);
  updateProjectJourney();
}

const projectModal = document.querySelector("#project-modal");

if (projectModal) {
  const projectDetails = {
    portfolio: {
      category: "01 / Digital space · Design & development",
      title: "Personal Portfolio Website",
      story: "A high-fashion editorial lookbook built from scratch with HTML, CSS, and JavaScript. The project brings personal storytelling, a warm cream-and-burgundy art direction, and small interactive details together as one cohesive digital portfolio.",
      role: "Designer & front-end developer",
      tags: ["HTML", "CSS", "JavaScript", "Editorial design"],
      image: "assets/images/proj-web.jpg.png",
      mark: "01"
    },
    robot: {
      category: "02 / Robotics · SITE 1101",
      title: "LEGO Mindstorms EV3 Line-Follower Robot",
      story: "A SITE 1101 robotics engineering project that combines a LEGO Mindstorms EV3 build with MakeCode and JavaScript control logic. The robot follows a marked path through iterative testing and refinement.",
      role: "Robotics project team member",
      tags: ["LEGO Mindstorms EV3", "MakeCode", "JavaScript", "Robotics"],
      mark: "02",
      image: "assets/images/proj-lego.jpg.jpeg",
      video: "https://youtu.be/EE0zZwpAt7c?si=x9VkOsiRwD6TOXrW",
      embed: "https://www.youtube.com/embed/EE0zZwpAt7c"
    },
    "ai-workshop": {
      category: "03 / Community & education",
      title: "Hour of AI Coding Workshop",
      story: "Led a team introducing game-programming fundamentals to school students at School No. 254 in Baku. The workshop made coding approachable through collaborative, hands-on learning.",
      role: "Team lead & educator",
      tags: ["Game coding", "Teaching", "Team leadership"],
      mark: "03",
      image: "assets/images/proj-ai.jpg.jpeg",
      video: "https://youtu.be/FXkm2_uPaKo?si=hyS4rvdyDLDgiNHP",
      embed: "https://www.youtube.com/embed/FXkm2_uPaKo"
    },
    "logic-gates": {
      category: "04 / Hardware engineering",
      title: "Transistor Digital Logic Gates",
      story: "A hardware engineering lab project implementing NOT, AND, and OR logic gates on a breadboard using transistors. The work connected circuit assembly with testing and logic analysis.",
      role: "Hardware engineering student",
      tags: ["Transistors", "Breadboard", "NOT", "AND", "OR"],
      mark: "04",
      image: "assets/images/proj-gates.jpg.jpeg",
      video: "https://youtu.be/WnPWNn1G3Nw?si=_2ZxJlCvUWVnnT9Q",
      embed: "https://www.youtube.com/embed/WnPWNn1G3Nw"
    },
    brewlish: {
      category: "05 / Entrepreneurship",
      title: "Brewlish Academy",
      story: "Founded an online English and IELTS educational academy and learning community, bringing structured learning resources and a supportive student experience into one growing initiative.",
      role: "Founder",
      tags: ["English", "IELTS", "Online learning", "Community"],
      image: "assets/images/proj-brewlish.jpg.jpeg",
      mark: "05"
    }
  };
  const modalTitle = projectModal.querySelector("#modal-title");
  const modalCategory = projectModal.querySelector("#modal-category");
  const modalStory = projectModal.querySelector("#modal-story");
  const modalRole = projectModal.querySelector("#modal-role");
  const modalTags = projectModal.querySelector("#modal-tags");
  const modalPhoto = projectModal.querySelector("#modal-photo");
  const modalPhotoImage = projectModal.querySelector("#modal-photo-image");
  const modalPhotoMark = projectModal.querySelector("#modal-photo-mark");
  const modalPhotoCaption = projectModal.querySelector(".modal-photo-caption");
  const modalVideoLink = projectModal.querySelector("#modal-video-link");
  const modalVideoEmbed = projectModal.querySelector("#modal-video-embed");
  const modalVideoFrame = projectModal.querySelector("#modal-video-frame");
  const closeButton = projectModal.querySelector(".modal-close");
  let returnFocus = null;
  let closeTimer;

  function closeProjectModal() {
    if (projectModal.hidden || !projectModal.classList.contains("is-open")) {
      return;
    }

    projectModal.classList.remove("is-open");
    modalVideoFrame.removeAttribute("src");
    modalVideoEmbed.hidden = true;
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      projectModal.hidden = true;
      document.body.classList.remove("modal-open");

      if (returnFocus && returnFocus.isConnected) {
        returnFocus.focus();
      }
    }, 450);
  }

  document.addEventListener("click", (event) => {
    const projectCard = event.target.closest(".project-card");

    if (!projectCard || event.target.closest("a")) {
      return;
    }

    const project = projectCard && projectDetails[projectCard.dataset.project];

    if (!project) {
      return;
    }

    returnFocus = projectCard.querySelector(".project-trigger");
    modalTitle.textContent = project.title;
    modalCategory.textContent = project.category;
    modalStory.textContent = project.story;
    modalRole.textContent = project.role;
    modalPhotoMark.textContent = project.mark;
    modalPhoto.setAttribute("aria-label", `${project.title} project photograph`);
    modalPhotoCaption.textContent = project.title;
    modalPhoto.classList.remove("has-image", "image-fallback");
    modalPhotoImage.hidden = false;
    modalPhotoImage.alt = `${project.title} project photograph`;
    modalPhotoImage.src = project.image;
    watchPhotoAsset(modalPhotoImage);
    modalTags.replaceChildren(...project.tags.map((tag) => {
      const element = document.createElement("span");
      element.className = "modal-tag";
      element.textContent = tag;
      return element;
    }));
    modalVideoLink.hidden = !project.video;
    modalVideoEmbed.hidden = !project.embed;

    if (project.video) {
      modalVideoLink.href = project.video;
    }

    if (project.embed) {
      modalVideoFrame.title = `${project.title} video`;
      modalVideoFrame.src = project.embed;
    } else {
      modalVideoFrame.removeAttribute("src");
    }

    window.clearTimeout(closeTimer);
    projectModal.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(() => {
      projectModal.classList.add("is-open");
      closeButton.focus();
    });
  });

  closeButton.addEventListener("click", closeProjectModal);

  projectModal.addEventListener("click", (event) => {
    if (event.target === projectModal) {
      closeProjectModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (projectModal.hidden || !projectModal.classList.contains("is-open")) {
      return;
    }

    if (event.key === "Escape") {
      closeProjectModal();
      return;
    }

    if (event.key === "Tab") {
      const focusable = projectModal.querySelectorAll("button:not([disabled]), a[href]:not([hidden])");
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}
