export function sanitizeUniqueStringList(items: string[]) {
  return [...new Set(items.map((item) => item.trim()).filter(Boolean))];
}

export function parseFeatureNames(text: string) {
  return sanitizeUniqueStringList(text.split(/\r?\n|,/));
}

export function parseImageUrlsText(text: string) {
  return sanitizeUniqueStringList(text.split(/\r?\n/));
}
