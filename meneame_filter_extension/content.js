(function () {
  const {
    DEFAULT_SETTINGS,
    normalizeSettings,
    normalizeSource,
    normalizeText
  } = globalThis.MeneameFilterShared;

  const HIDDEN_CLASS = "meneame-filter-hidden";
  const HIDDEN_STYLE_ID = "meneame-filter-style";
  const ITEM_SELECTOR = ".news-summary";
  const TITLE_SELECTOR = "h2 a";
  const AUTHOR_SELECTOR = ".news-submitted a[href*='/history']";
  const SOURCE_SELECTOR = ".news-submitted .showmytitle";
  const DESCRIPTION_SELECTOR = ".news-content";

  let currentSettings = normalizeSettings(DEFAULT_SETTINGS);
  let refreshScheduled = false;

  function isQueuePage() {
    return location.pathname === "/queue";
  }

  function isHomePage() {
    return location.pathname === "/";
  }

  function isSearchPage() {
    return location.pathname === "/search";
  }

  function shouldFilterCurrentPage(settings) {
    if (isQueuePage()) {
      return true;
    }

    if (isHomePage()) {
      return settings.filterHome;
    }

    if (isSearchPage()) {
      return settings.filterSearch;
    }

    return false;
  }

  function ensureHiddenStyle() {
    if (document.getElementById(HIDDEN_STYLE_ID)) {
      return;
    }

    const style = document.createElement("style");
    style.id = HIDDEN_STYLE_ID;
    style.textContent = `.${HIDDEN_CLASS} { display: none !important; }`;
    document.documentElement.appendChild(style);
  }

  function getSettings() {
    return new Promise((resolve) => {
      chrome.storage.local.get(DEFAULT_SETTINGS, (storedSettings) => {
        resolve(normalizeSettings(storedSettings));
      });
    });
  }

  function extractHostname(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch (_error) {
      return "";
    }
  }

  function extractItemData(item) {
    const titleLink = item.querySelector(TITLE_SELECTOR);
    const sourceElement = item.querySelector(SOURCE_SELECTOR);

    return {
      author: normalizeText(item.querySelector(AUTHOR_SELECTOR)?.textContent || ""),
      source: normalizeSource(
        sourceElement?.textContent || extractHostname(titleLink?.href || "")
      ),
      title: normalizeText(titleLink?.textContent || ""),
      description: normalizeText(item.querySelector(DESCRIPTION_SELECTOR)?.textContent || "")
    };
  }

  function compileSettings(settings) {
    return {
      enabled: settings.enabled,
      authors: new Set(settings.authors.map(normalizeText)),
      sources: new Set(settings.sources.map(normalizeSource)),
      titleTerms: settings.titleTerms.map(normalizeText),
      descriptionTerms: settings.descriptionTerms.map(normalizeText)
    };
  }

  function matchesFilters(itemData, compiledSettings) {
    if (compiledSettings.authors.has(itemData.author)) {
      return true;
    }

    if (compiledSettings.sources.has(itemData.source)) {
      return true;
    }

    if (compiledSettings.titleTerms.some((term) => itemData.title.includes(term))) {
      return true;
    }

    if (compiledSettings.descriptionTerms.some((term) => itemData.description.includes(term))) {
      return true;
    }

    return false;
  }

  function applyFilters() {
    const items = document.querySelectorAll(ITEM_SELECTOR);

    for (const item of items) {
      item.classList.remove(HIDDEN_CLASS);
    }

    if (!currentSettings.enabled || !shouldFilterCurrentPage(currentSettings)) {
      return;
    }

    const compiledSettings = compileSettings(currentSettings);
    const hasActiveFilters =
      compiledSettings.authors.size > 0 ||
      compiledSettings.sources.size > 0 ||
      compiledSettings.titleTerms.length > 0 ||
      compiledSettings.descriptionTerms.length > 0;

    if (!hasActiveFilters) {
      return;
    }

    for (const item of items) {
      if (matchesFilters(extractItemData(item), compiledSettings)) {
        item.classList.add(HIDDEN_CLASS);
      }
    }
  }

  function scheduleRefresh() {
    if (refreshScheduled) {
      return;
    }

    refreshScheduled = true;
    window.requestAnimationFrame(() => {
      refreshScheduled = false;
      applyFilters();
    });
  }

  async function refreshSettings() {
    currentSettings = await getSettings();
    scheduleRefresh();
  }

  function observeChanges() {
    const root = document.querySelector("#newswrap") || document.body;

    if (!root) {
      return;
    }

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type !== "childList") {
          continue;
        }

        for (const node of mutation.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            scheduleRefresh();
            return;
          }
        }
      }
    });

    observer.observe(root, {
      childList: true,
      subtree: true
    });
  }

  function listenForChanges() {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local") {
        return;
      }

      if (
        !changes.enabled &&
        !changes.filterHome &&
        !changes.filterSearch &&
        !changes.authors &&
        !changes.sources &&
        !changes.titleTerms &&
        !changes.descriptionTerms
      ) {
        return;
      }

      refreshSettings();
    });
  }

  ensureHiddenStyle();
  observeChanges();
  listenForChanges();
  refreshSettings();
})();