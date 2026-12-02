export const convertArabicNumerals = (value) => {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
    .replace(/\u066B/g, '.');
};

export const sanitizeDecimalInput = (value) => {
  const normalized = convertArabicNumerals(value);
  let cleaned = normalized.replace(/[^0-9.]/g, '');

  const firstDotIndex = cleaned.indexOf('.');
  if (firstDotIndex !== -1) {
    cleaned =
      cleaned.slice(0, firstDotIndex + 1) +
      cleaned.slice(firstDotIndex + 1).replace(/\./g, '');
  }

  return cleaned;
};
