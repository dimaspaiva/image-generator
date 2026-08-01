export interface TaggedWord {
  text: string;
  bold: boolean;
}

const BOLD_PATTERN = /\*\*(.+?)\*\*/g;

function pushWords(segment: string, bold: boolean, words: TaggedWord[]): void {
  const trimmed = segment.trim();
  if (!trimmed) return;
  for (const text of trimmed.split(/\s+/)) {
    words.push({ text, bold });
  }
}

export function parseBoldWords(text: string): TaggedWord[] {
  const words: TaggedWord[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(BOLD_PATTERN)) {
    pushWords(text.slice(lastIndex, match.index), false, words);
    pushWords(match[1], true, words);
    lastIndex = match.index + match[0].length;
  }
  pushWords(text.slice(lastIndex), false, words);

  return words;
}
