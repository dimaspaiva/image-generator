import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  OVERLAY_BAND_COLOR,
  OVERLAY_BAND_VERTICAL_PADDING,
  OVERLAY_BOX_TEXT_PADDING,
  OVERLAY_FONT_SIZE,
  OVERLAY_LINE_HEIGHT,
  OVERLAY_MAX_CHARS_PER_LINE,
  OVERLAY_TEXT_COLOR,
} from "../config.js";
import type { Margins } from "../types.js";
import { parseBoldWords, type TaggedWord } from "./boldText.js";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function wrapWords(words: TaggedWord[], maxCharsPerLine: number): TaggedWord[][] {
  const lines: TaggedWord[][] = [];
  let current: TaggedWord[] = [];
  let currentLength = 0;

  for (const word of words) {
    const candidateLength = currentLength ? currentLength + 1 + word.text.length : word.text.length;
    if (candidateLength > maxCharsPerLine && current.length) {
      lines.push(current);
      current = [word];
      currentLength = word.text.length;
    } else {
      current.push(word);
      currentLength = candidateLength;
    }
  }
  if (current.length) lines.push(current);

  return lines;
}

export function wrapText(text: string, maxCharsPerLine: number): string[] {
  const lines = wrapWords(parseBoldWords(text), maxCharsPerLine);
  return lines.map((line) => line.map((word) => word.text).join(" "));
}

function buildRuns(words: TaggedWord[]): TaggedWord[] {
  const runs: TaggedWord[] = [];
  words.forEach((word, index) => {
    const prevRun = runs[runs.length - 1];
    if (prevRun && prevRun.bold === word.bold) {
      prevRun.text += ` ${word.text}`;
    } else {
      runs.push({ bold: word.bold, text: (index === 0 ? "" : " ") + word.text });
    }
  });
  return runs;
}

function renderTaggedLines(lines: TaggedWord[][], centerX: number, firstLineY: number): string {
  const lineHeightPx = OVERLAY_FONT_SIZE * OVERLAY_LINE_HEIGHT;
  return lines
    .map((line, index) => {
      const y = firstLineY + index * lineHeightPx;
      const tspans = buildRuns(line)
        .map(
          (run) =>
            `<tspan font-weight="${run.bold ? "bold" : "normal"}">${escapeXml(run.text)}</tspan>`,
        )
        .join("");
      return `<text x="${centerX}" y="${y}" text-anchor="middle" xml:space="preserve" font-family="sans-serif" font-size="${OVERLAY_FONT_SIZE}" fill="${OVERLAY_TEXT_COLOR}">${tspans}</text>`;
    })
    .join("");
}

function buildAutoBandSvg(question: string, width: number, height: number): string {
  const lines = wrapWords(parseBoldWords(question), OVERLAY_MAX_CHARS_PER_LINE);
  const lineHeightPx = OVERLAY_FONT_SIZE * OVERLAY_LINE_HEIGHT;
  const textBlockHeight = lines.length * lineHeightPx;
  const bandHeight = textBlockHeight + OVERLAY_BAND_VERTICAL_PADDING * 2;
  const bandY = (height - bandHeight) / 2;
  const firstLineY = bandY + OVERLAY_BAND_VERTICAL_PADDING + OVERLAY_FONT_SIZE * 0.8;

  const textLines = renderTaggedLines(lines, width / 2, firstLineY);

  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="${bandY}" width="${width}" height="${bandHeight}" fill="${OVERLAY_BAND_COLOR}" />
    ${textLines}
  </svg>`;
}

function buildFixedBoxSvg(
  question: string,
  width: number,
  height: number,
  margins: Margins,
): string {
  const boxX = margins.left;
  const boxY = margins.top;
  const boxWidth = width - margins.left - margins.right;
  const boxHeight = height - margins.top - margins.bottom;

  if (boxWidth <= 0 || boxHeight <= 0) {
    throw new Error(
      `Margins leave no room for text: box would be ${boxWidth}x${boxHeight} on a ${width}x${height} canvas`,
    );
  }

  const wrapWidth = Math.max(boxWidth - OVERLAY_BOX_TEXT_PADDING * 2, 1);
  const maxCharsPerLine = Math.max(
    1,
    Math.round((OVERLAY_MAX_CHARS_PER_LINE * wrapWidth) / CANVAS_WIDTH),
  );
  const lines = wrapWords(parseBoldWords(question), maxCharsPerLine);
  const lineHeightPx = OVERLAY_FONT_SIZE * OVERLAY_LINE_HEIGHT;
  const textBlockHeight = lines.length * lineHeightPx;
  const firstLineY = boxY + (boxHeight - textBlockHeight) / 2 + OVERLAY_FONT_SIZE * 0.8;

  const textLines = renderTaggedLines(lines, boxX + boxWidth / 2, firstLineY);

  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect x="${boxX}" y="${boxY}" width="${boxWidth}" height="${boxHeight}" fill="${OVERLAY_BAND_COLOR}" />
    ${textLines}
  </svg>`;
}

export function buildOverlaySvg(
  question: string,
  width: number = CANVAS_WIDTH,
  height: number = CANVAS_HEIGHT,
  margins?: Margins,
): Buffer {
  const svg = margins
    ? buildFixedBoxSvg(question, width, height, margins)
    : buildAutoBandSvg(question, width, height);
  return Buffer.from(svg);
}
