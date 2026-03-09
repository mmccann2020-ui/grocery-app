import { guessCategory } from '../data/categories';

export function parseItems(raw) {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      // Try to parse "quantity item" or "quantity x item" or just "item"
      let name = line;
      let quantity = '1';

      // Match patterns like "2 bananas", "3x milk", "1/2 lb chicken"
      const qtyMatch = line.match(/^(\d+[\d/.]*)\s*[x×]?\s+(.+)$/i);
      if (qtyMatch) {
        quantity = qtyMatch[1];
        name = qtyMatch[2];
      }

      // Strip common list prefixes: "- ", "• ", "* ", "1. ", "[] ", "[x] "
      name = name.replace(/^[-•*]\s+/, '');
      name = name.replace(/^\d+\.\s+/, '');
      name = name.replace(/^\[[ x]?\]\s*/i, '');

      return {
        name: name.trim(),
        quantity,
        category: guessCategory(name),
      };
    })
    .filter((item) => item.name.length > 0);
}
