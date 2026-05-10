(function () {
  const DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    filterHome: false,
    filterSearch: false,
    authors: [],
    sources: [],
    titleTerms: [],
    descriptionTerms: []
  });

  function normalizeText(value) {
    return String(value || "")
      .replace(/\u00a0/g, " ")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  function normalizeSource(value) {
    return normalizeText(value).replace(/^www\./, "");
  }

  function sanitizeList(value) {
    const source = Array.isArray(value)
      ? value
      : typeof value === "string"
        ? value.split(/\r?\n/)
        : [];

    const seen = new Set();
    const cleaned = [];

    for (const entry of source) {
      const rawValue = String(entry || "").trim();
      const normalizedValue = normalizeText(rawValue);

      if (!normalizedValue || seen.has(normalizedValue)) {
        continue;
      }

      seen.add(normalizedValue);
      cleaned.push(rawValue);
    }

    return cleaned;
  }

  function normalizeSettings(value) {
    const rawSettings = value || {};

    return {
      enabled: rawSettings.enabled !== false,
      filterHome: rawSettings.filterHome === true,
      filterSearch: rawSettings.filterSearch === true,
      authors: sanitizeList(rawSettings.authors),
      sources: sanitizeList(rawSettings.sources),
      titleTerms: sanitizeList(rawSettings.titleTerms),
      descriptionTerms: sanitizeList(rawSettings.descriptionTerms)
    };
  }

  function settingsToText(list) {
    return sanitizeList(list).join("\n");
  }

  function countConfiguredFilters(value) {
    const settings = normalizeSettings(value);

    return (
      settings.authors.length +
      settings.sources.length +
      settings.titleTerms.length +
      settings.descriptionTerms.length
    );
  }

  globalThis.MeneameFilterShared = {
    DEFAULT_SETTINGS,
    countConfiguredFilters,
    normalizeSettings,
    normalizeSource,
    normalizeText,
    sanitizeList,
    settingsToText
  };
})();