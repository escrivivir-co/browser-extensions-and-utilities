(function () {
  const {
    DEFAULT_SETTINGS,
    countConfiguredFilters,
    normalizeSettings
  } = globalThis.MeneameFilterShared;

  const enabledField = document.getElementById("popup-enabled");
  const stateField = document.getElementById("popup-state");
  const countField = document.getElementById("popup-count");
  const openOptionsButton = document.getElementById("open-options");

  function render(settings) {
    const filtersCount = countConfiguredFilters(settings);

    enabledField.checked = settings.enabled;
    stateField.textContent = settings.enabled
      ? "El filtrado esta activo en las paginas compatibles."
      : "El filtrado esta desactivado temporalmente.";
    countField.textContent = filtersCount === 1 ? "1 filtro activo" : `${filtersCount} filtros activos`;
  }

  function loadSettings() {
    chrome.storage.local.get(DEFAULT_SETTINGS, (storedSettings) => {
      render(normalizeSettings(storedSettings));
    });
  }

  enabledField.addEventListener("change", () => {
    chrome.storage.local.set({ enabled: enabledField.checked });
  });

  openOptionsButton.addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") {
      return;
    }

    if (
      changes.enabled ||
      changes.authors ||
      changes.sources ||
      changes.titleTerms ||
      changes.descriptionTerms
    ) {
      loadSettings();
    }
  });

  loadSettings();
})();