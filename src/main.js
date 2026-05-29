import "./styles.css";
import { sections } from "./content.js";
import { initWidgets } from "./widgets.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function renderHero() {
  return `
    <header class="hero">
      <h1>DDS-XTypes 세미나</h1>
    </header>
  `;
}

function render() {
  const toc = $("#toc");
  const app = $("#app");

  toc.innerHTML = sections
    .map(section => `<a href="#${section.id}"><small>${section.no}</small>${section.title}</a>`)
    .join("");

  app.innerHTML = [
    renderHero(),
    ...sections.map(section => `<section id="${section.id}" data-title="${section.title}">${section.html}</section>`)
  ].join("");
}

function updateProgress() {
  const progress = $("#progress");
  if (!progress) return;

  const scrollTop = document.documentElement.scrollTop || document.body.scrollTop || 0;
  const height = Math.max(1, document.documentElement.scrollHeight - document.documentElement.clientHeight);
  progress.style.width = `${Math.max(0, Math.min(100, (scrollTop / height) * 100))}%`;
}

function updateActiveNav() {
  const navLinks = $$("#toc a");
  const pageSections = $$("main section");
  if (!navLinks.length || !pageSections.length) return;

  let current = pageSections[0].id;
  for (const section of pageSections) {
    if (section.getBoundingClientRect().top <= 130) current = section.id;
  }

  const currentHref = `#${current}`;
  navLinks.forEach(a => {
    a.classList.toggle("active", a.getAttribute("href") === currentHref);
  });
}

function initSearchInputs() {
  const glossarySearch = $("#glossarySearch");
  const glossaryCards = $$("#glossaryGrid .card");

  glossarySearch?.addEventListener("input", e => {
    const q = e.target.value.trim().toLowerCase();
    glossaryCards.forEach(card => {
      const term = (card.dataset.term || "").toLowerCase();
      const text = card.textContent.toLowerCase();
      card.style.display = text.includes(q) || term.includes(q) ? "block" : "none";
    });
  });
}

function activateTab(button) {
  const tabSet = button.closest("[data-tabs]");
  if (!tabSet) return;

  const buttons = $$(".tab-button", tabSet);
  const panels = $$(".tab-panel", tabSet);
  const index = buttons.indexOf(button);

  if (index < 0 || !panels[index]) return;

  buttons.forEach(b => b.classList.remove("active"));
  panels.forEach(p => p.classList.remove("active"));

  button.classList.add("active");
  panels[index].classList.add("active");
}

function toggleAccordion(button) {
  const item = button.closest(".acc-item");
  item?.classList.toggle("open");
}

function handleQuiz(button) {
  const card = button.closest(".quiz-card");
  if (!card) return;

  const correctIndex = Number(card.dataset.answer);
  const buttons = $$("button", card);
  const clickedIndex = buttons.indexOf(button);
  const answer = $(".answer", card);

  buttons.forEach(b => b.classList.remove("correct", "wrong"));

  if (buttons[correctIndex]) {
    button.classList.add(clickedIndex === correctIndex ? "correct" : "wrong");
    buttons[correctIndex].classList.add("correct");
  }

  answer?.classList.add("show");
}

function initDelegatedClicks() {
  document.addEventListener("click", e => {
    const tabButton = e.target.closest(".tab-button");
    if (tabButton) {
      e.preventDefault();
      activateTab(tabButton);
      return;
    }

    const accButton = e.target.closest(".acc-title");
    if (accButton) {
      e.preventDefault();
      toggleAccordion(accButton);
      return;
    }

    const quizButton = e.target.closest(".quiz-card button");
    if (quizButton) {
      e.preventDefault();
      handleQuiz(quizButton);
      return;
    }

    if (e.target.closest("#toc a")) {
      setSidebar(false);
    }
  });
}

function setSidebar(open) {
  const toggle = $("#sidebarToggle");
  document.body.classList.toggle("sidebar-open", open);
  toggle?.setAttribute("aria-expanded", open ? "true" : "false");
}

function initSidebarToggle() {
  const toggle = $("#sidebarToggle");
  toggle?.addEventListener("click", () => {
    setSidebar(!document.body.classList.contains("sidebar-open"));
  });
}

function initCopyButtons() {
  $$("pre").forEach(pre => {
    if ($(".copy", pre)) return;

    const btn = document.createElement("button");
    btn.className = "copy";
    btn.type = "button";
    btn.textContent = "copy";

    btn.addEventListener("click", async e => {
      e.preventDefault();
      e.stopPropagation();

      const code = $("code", pre);
      const text = code ? code.innerText : pre.innerText;

      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
      }

      btn.textContent = "copied";
      setTimeout(() => { btn.textContent = "copy"; }, 900);
    });

    pre.appendChild(btn);
  });
}

function init() {
  render();
  initSearchInputs();
  initDelegatedClicks();
  initSidebarToggle();
  initCopyButtons();
  initWidgets();
  updateProgress();
  updateActiveNav();

  window.addEventListener("scroll", () => {
    updateProgress();
    updateActiveNav();
  }, { passive: true });
}

init();
