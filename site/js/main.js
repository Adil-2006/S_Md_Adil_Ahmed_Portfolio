import { filterProjects } from "./filter-projects.js";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
root.classList.add("js-ready");
const projectGrid = document.querySelector("#project-grid");
const searchInput = document.querySelector("#project-search");
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const resultsAnnouncement = document.querySelector("#project-results");
const emptyState = document.querySelector("#empty-state");
let allProjects = [];
let activeFilter = "all";
let revealObserver;

function readTheme() {
  try {
    const savedTheme = localStorage.getItem("adil-portfolio-theme");
    return savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : "dark";
  } catch {
    return "dark";
  }
}

function setTheme(theme) {
  root.dataset.theme = theme;
  const toggle = document.querySelector(".theme-toggle");
  const isLight = theme === "light";
  toggle.setAttribute("aria-pressed", String(isLight));
  toggle.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} theme`);
  try {
    localStorage.setItem("adil-portfolio-theme", theme);
  } catch {
    // Theme switching remains available even when storage is disabled.
  }
}

function projectCard(project, index) {
  const technologies = project.technologies
    .map((technology) => `<li>${technology}</li>`)
    .join("");
  const repoLink = project.repository
    ? `<a class="project-repo" href="${project.repository}" target="_blank" rel="noopener noreferrer" aria-label="View ${project.title} repository">↗</a>`
    : `<span class="project-source-note">Résumé-backed</span>`;
  const award = project.award
    ? `<span class="project-award"><span aria-hidden="true">✳</span> ${project.award}</span>`
    : "";
  const image = project.image
    ? `<img src="${project.image}" alt="${project.imageAlt}" ${index > 1 ? 'loading="lazy"' : 'fetchpriority="high"'} width="768" height="384">`
    : `<img src="${project.diagram}" alt="${project.imageAlt}" loading="lazy" width="760" height="380">`;
  const demoLink = project.demo
    ? `<a class="project-demo" href="${project.demo}" target="_blank" rel="noopener noreferrer">Live demo <span aria-hidden="true">↗</span></a>`
    : "";
  return `
    <article class="project-card reveal">
      <a class="project-visual" href="${project.caseStudy}" aria-label="Read the ${project.title} case study">${image}<span class="visual-index">${String(index + 1).padStart(2, "0")} / 0${allProjects.length}</span>${award}</a>
      <div class="project-card-body">
        <div class="project-card-heading"><div><p class="project-category">${project.category}</p><h3><a href="${project.caseStudy}">${project.title}</a></h3></div>${repoLink}</div>
        <p class="project-summary">${project.summary}</p>
        <ul class="tech-list" aria-label="Technologies">${technologies}</ul>
        <div class="project-card-footer"><a class="text-link" href="${project.caseStudy}">Read case study <span aria-hidden="true">↗</span></a>${demoLink}</div>
      </div>
    </article>`;
}

function renderProjects() {
  const visibleProjects = filterProjects(allProjects, activeFilter, searchInput.value);
  projectGrid.innerHTML = visibleProjects.map(projectCard).join("");
  projectGrid.setAttribute("aria-busy", "false");
  emptyState.hidden = visibleProjects.length > 0;
  resultsAnnouncement.textContent = `${visibleProjects.length} project${visibleProjects.length === 1 ? "" : "s"} shown`;
  observeReveals();
}

async function loadProjects() {
  try {
    const response = await fetch("data/projects.json");
    if (!response.ok) throw new Error(`Project data request failed (${response.status})`);
    allProjects = await response.json();
    renderProjects();
  } catch (error) {
    projectGrid.setAttribute("aria-busy", "false");
    projectGrid.innerHTML = `<p class="load-error">Project details couldn’t be loaded. Please refresh the page, or browse the <a href="https://github.com/Adil-2006">GitHub profile</a>.</p>`;
    console.error("Could not load portfolio project data:", error);
  }
}

function observeReveals() {
  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((item) => item.classList.add("is-visible"));
    return;
  }
  revealObserver?.disconnect();
  revealObserver = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -35px 0px", threshold: 0.06 });
  document.querySelectorAll(".reveal:not(.is-visible)").forEach((item) => revealObserver.observe(item));
}

function setupNavigation() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".primary-nav");
  const closeMenu = () => {
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
    nav.classList.remove("is-open");
  };
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    toggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
    nav.classList.toggle("is-open", !expanded);
  });
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      searchInput.focus();
    }
  });
  document.querySelector(".theme-toggle").addEventListener("click", () => {
    setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  });
  const backToTop = document.querySelector(".back-to-top");
  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("is-visible", window.scrollY > 560);
  }, { passive: true });
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: prefersReducedMotion.matches ? "auto" : "smooth" }));
}

function setupProjects() {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      renderProjects();
    });
  });
  searchInput.addEventListener("input", renderProjects);
}

function setupResumePreview() {
  const dialog = document.querySelector(".resume-dialog");
  const closeButton = dialog.querySelector(".dialog-close");
  document.querySelectorAll("[data-open-resume]").forEach((button) => {
    button.addEventListener("click", () => {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else window.open("resume/resume.pdf", "_blank", "noopener");
    });
  });
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function configuredEndpoint() {
  const configured = window.PORTFOLIO_CONFIG?.contactEndpoint;
  if (!configured) return "";
  try {
    const endpoint = new URL(configured);
    if (endpoint.protocol !== "https:" || endpoint.hostname !== "formspree.io" || !/^\/f\/[A-Za-z0-9]+$/.test(endpoint.pathname)) return "";
    return endpoint.href;
  } catch {
    return "";
  }
}

function setupContactForm() {
  const form = document.querySelector("#contact-form");
  const submitButton = document.querySelector("#contact-submit");
  const status = document.querySelector("#contact-status");
  const note = document.querySelector("#contact-note");
  const endpoint = configuredEndpoint();
  if (!endpoint) return;
  submitButton.disabled = false;
  note.textContent = "Your message will be sent securely through Formspree. Please do not include sensitive information.";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    if (!form.reportValidity()) return;
    if (form.elements._gotcha.value) return;
    const originalText = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.setAttribute("aria-busy", "true");
    submitButton.innerHTML = 'Sending <span class="button-spinner" aria-hidden="true"></span>';
    status.textContent = "Sending your message…";
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: form.elements.name.value.trim(),
          email: form.elements.email.value.trim(),
          message: form.elements.message.value.trim(),
          _gotcha: ""
        }),
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`Message service returned ${response.status}`);
      form.reset();
      status.textContent = "Thanks — your message was sent.";
      status.classList.add("is-success");
    } catch (error) {
      status.textContent = error.name === "AbortError"
        ? "The request timed out. Please try again or email me directly."
        : "Your message could not be sent. Please try again or email me directly.";
      status.classList.remove("is-success");
      console.error("Contact form submission failed:", error);
    } finally {
      window.clearTimeout(timeout);
      submitButton.innerHTML = originalText;
      submitButton.disabled = false;
      submitButton.removeAttribute("aria-busy");
    }
  });
}

setTheme(readTheme());
setupNavigation();
setupProjects();
setupResumePreview();
setupContactForm();
observeReveals();
loadProjects();
