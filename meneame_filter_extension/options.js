(function () {
  const {
    DEFAULT_SETTINGS,
    countConfiguredFilters,
    normalizeSettings,
    sanitizeList,
    settingsToText
  } = globalThis.MeneameFilterShared;

  const form = document.getElementById("settings-form");
  const enabledField = document.getElementById("enabled");
  const filterHomeField = document.getElementById("filter-home");
  const filterSearchField = document.getElementById("filter-search");
  const authorsField = document.getElementById("authors");
  const sourcesField = document.getElementById("sources");
  const titleTermsField = document.getElementById("title-terms");
  const descriptionTermsField = document.getElementById("description-terms");
  const clearButton = document.getElementById("clear-filters");
  const statusField = document.getElementById("status");
  const summaryCount = document.getElementById("summary-count");
  const summaryText = document.getElementById("summary-text");

  function setStatus(message, isError) {
    statusField.textContent = message;
    statusField.dataset.state = isError ? "error" : "ok";
  }

  function readForm() {
    return normalizeSettings({
      enabled: enabledField.checked,
      filterHome: filterHomeField.checked,
      filterSearch: filterSearchField.checked,
      authors: sanitizeList(authorsField.value),
      sources: sanitizeList(sourcesField.value),
      titleTerms: sanitizeList(titleTermsField.value),
      descriptionTerms: sanitizeList(descriptionTermsField.value)
    });
  }

  function renderSummary(settings) {
    const filtersCount = countConfiguredFilters(settings);
    const filtersLabel = filtersCount === 1 ? "1 filtro activo" : `${filtersCount} filtros activos`;
    const scopes = ["la cola"];

    if (settings.filterHome) {
      scopes.push("la portada");
    }

    if (settings.filterSearch) {
      scopes.push("la busqueda");
    }

    const scopeText = scopes.join(", ");

    summaryCount.textContent = filtersLabel;
    summaryText.textContent = settings.enabled
      ? filtersCount > 0
        ? `Los filtros se aplicaran en ${scopeText} en cuanto cargue la pagina y cada vez que cambies estas listas.`
        : "No hay filtros definidos, asi que no se ocultara ninguna noticia."
      : "La extension esta instalada, pero el filtrado esta desactivado ahora mismo.";
  }

  function fillForm(settings) {
    enabledField.checked = settings.enabled;
    filterHomeField.checked = settings.filterHome;
    filterSearchField.checked = settings.filterSearch;
    authorsField.value = settingsToText(settings.authors);
    sourcesField.value = settingsToText(settings.sources);
    titleTermsField.value = settingsToText(settings.titleTerms);
    descriptionTermsField.value = settingsToText(settings.descriptionTerms);
    renderSummary(settings);
  }

  function loadSettings() {
    chrome.storage.local.get(DEFAULT_SETTINGS, (storedSettings) => {
      fillForm(normalizeSettings(storedSettings));
    });
  }

  function saveSettings(settings) {
    chrome.storage.local.set(settings, () => {
      if (chrome.runtime.lastError) {
        setStatus("No se pudieron guardar los filtros.", true);
        return;
      }

      renderSummary(settings);
      setStatus("Filtros guardados.", false);
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    saveSettings(readForm());
  });

  clearButton.addEventListener("click", () => {
    const emptySettings = normalizeSettings(DEFAULT_SETTINGS);
    fillForm(emptySettings);
    saveSettings(emptySettings);
  });

  for (const field of [
    enabledField,
    filterHomeField,
    filterSearchField,
    authorsField,
    sourcesField,
    titleTermsField,
    descriptionTermsField
  ]) {
    field.addEventListener("input", () => {
      renderSummary(readForm());
      setStatus("", false);
    });

    field.addEventListener("change", () => {
      renderSummary(readForm());
    });
  }

  loadSettings();
})();