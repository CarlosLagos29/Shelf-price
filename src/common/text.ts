export function normalizeSearchText(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export function matchesSearch(text: string, query: string) {
  const haystack = normalizeSearchText(text).replace(/\s+/g, "");
  return normalizeSearchText(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export function capitalizeFirst(text: string) {
  return text.charAt(0).toLocaleUpperCase("es") + text.slice(1);
}
