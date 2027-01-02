/**
 * Counts the number of words in a string.
 *
 * By default, whitespace separates words. A custom separator is matched
 * literally. Leading, trailing, and repeated separators create no extra words.
 *
 * @param text - The text to count words in
 * @param separator - Optional literal string between words
 * @returns The number of words found in the text
 *
 * @example
 * ```ts
 * countWords("Hello World"); // 2
 * countWords("Hey, my name is Eliaz."); // 5
 * countWords("  Hello    World  "); // 2
 * countWords(""); // 0
 * countWords("apple,banana,orange", ","); // 3
 * ```
 */
export function countWords(text: string, separator?: string): number {
  if (text.trim().length === 0) {
    return 0;
  }

  if (separator === "") {
    return 1;
  }

  return text.split(separator ?? /\s+/u).filter(Boolean).length;
}
