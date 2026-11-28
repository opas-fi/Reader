/** Recitation marks belong to the preceding spoken word, not a new timing position. */
export function arabicWords(text: string): string[] {
  const words: string[] = [];
  let prefix = '';
  for (const token of text.trim().split(/\s+/)) {
    if (/\p{L}/u.test(token)) {
      words.push(prefix + token);
      prefix = '';
    } else if (words.length) words[words.length - 1] += ' ' + token;
    else prefix += token + ' ';
  }
  return words;
}
