const state = {
  language: "en",
  mode: "modern",
  theme: "light",
  catalog: null,
  translations: null
};

const elements = {
  languageSelect: document.querySelector("#language-select"),
  modeButtons: [...document.querySelectorAll(".mode-button")],
  themeToggle: document.querySelector("#theme-toggle"),
  navigation: document.querySelector("#section-navigation"),
  search: document.querySelector("#navigation-search"),
  topicGrid: document.querySelector("#topic-grid"),
  topicCount: document.querySelector("#topic-count"),
  originalPanel: document.querySelector("#original-panel")
};

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Unable to load ${path}: ${response.status}`);
  return response.json();
}

function translate(key) {
  return state.translations?.[key] ?? key;
}

function applyTranslations() {
  document.documentElement.lang = state.language;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = translate(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = translate(element.dataset.i18nPlaceholder);
  });
}

function renderNavigation() {
  const sections = state.catalog.sections;
  elements.navigation.innerHTML = sections.map((section, index) => `
    <a class="nav-link" href="#${section.id}" data-section-id="${section.id}">
      <span class="nav-index">${String(index + 1).padStart(2, "0")}</span>
      <span>${translate(section.titleKey)}</span>
    </a>
  `).join("");
}

function renderTopics() {
  const sections = state.catalog.sections;
  elements.topicGrid.innerHTML = sections.map((section, index) => `
    <a class="topic-card" href="${section.href}" data-search-text="${translate(section.titleKey).toLowerCase()}">
      <div class="topic-card-top">
        <span class="topic-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="topic-arrow" aria-hidden="true">↗</span>
      </div>
      <h3>${translate(section.titleKey)}</h3>
      <p>${translate(section.descriptionKey)}</p>
    </a>
  `).join("");
  elements.topicCount.textContent = `${sections.length} ${translate("topicsLabel")}`;
}

function setLanguage(language) {
  state.language = state.catalog.languages.includes(language) ? language : "en";
  state.translations = state.catalog.translations[state.language] || state.catalog.translations.en;
  elements.languageSelect.value = state.language;
  applyTranslations();
  renderNavigation();
  renderTopics();
}

function setMode(mode) {
  state.mode = mode === "original" ? "original" : "modern";
  document.documentElement.dataset.mode = state.mode;
  elements.modeButtons.forEach((button) => {
    const active = button.dataset.mode === state.mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  elements.topicGrid.closest(".content-section").hidden = state.mode === "original";
  elements.originalPanel.hidden = state.mode !== "original";
}

function setTheme(theme) {
  state.theme = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = state.theme;
  elements.themeToggle.setAttribute("aria-label", state.theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
}

function filterNavigation(query) {
  const normalizedQuery = query.trim().toLowerCase();
  elements.navigation.querySelectorAll(".nav-link").forEach((link) => {
    link.hidden = !link.textContent.toLowerCase().includes(normalizedQuery);
  });
  elements.topicGrid.querySelectorAll(".topic-card").forEach((card) => {
    card.hidden = !card.dataset.searchText.includes(normalizedQuery);
  });
}

async function initializeApp() {
  try {
    state.catalog = await loadJson("content/catalog.json");
    setLanguage("en");
    setMode("modern");
    setTheme("light");

    elements.languageSelect.addEventListener("change", (event) => setLanguage(event.target.value));
    elements.modeButtons.forEach((button) => button.addEventListener("click", () => setMode(button.dataset.mode)));
    elements.themeToggle.addEventListener("click", () => setTheme(state.theme === "light" ? "dark" : "light"));
    elements.search.addEventListener("input", (event) => filterNavigation(event.target.value));
    document.addEventListener("keydown", (event) => {
      if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
        event.preventDefault();
        elements.search.focus();
      }
    });
  } catch (error) {
    console.error(error);
    document.querySelector("#main-content").innerHTML = `
      <section class="original-panel">
        <h2>Application could not be initialized</h2>
        <p>Check that the project is served through a local web server and that content/catalog.json is available.</p>
      </section>`;
  }
}

initializeApp();