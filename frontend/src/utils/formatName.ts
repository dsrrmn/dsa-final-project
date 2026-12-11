const MINOR_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'from', 'in', 'into',
  'nor', 'of', 'on', 'or', 'over', 'per', 'the', 'to', 'vs', 'with',
  'ang', 'ay', 'kay', 'kina', 'na', 'ng', 'ni', 'nina', 'o', 'para', 'sa', 'si', 'sina',
]);

/**
 * Formats item and bundle names into uniform Title Case
 * (e.g., "tubig ni rovelyn" / "TUBIG NI ROVELYN" -> "Tubig ni Rovelyn", "canned goods" -> "Canned Goods").
 */
export function formatUniformName(input: string): string {
  const trimmed = input.trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';

  const words = trimmed.split(' ');
  return words
    .map((word, idx) => {
      const lower = word.toLowerCase();
      if (idx > 0 && idx < words.length - 1 && MINOR_WORDS.has(lower)) {
        return lower;
      }
      return lower.replace(/[a-z]/i, (ch) => ch.toUpperCase());
    })
    .join(' ');
}
