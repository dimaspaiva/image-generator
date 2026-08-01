import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  OVERLAY_BAND_COLOR,
  OVERLAY_BAND_VERTICAL_PADDING,
  OVERLAY_FONT_SIZE,
  OVERLAY_LINE_HEIGHT,
  OVERLAY_MAX_CHARS_PER_LINE,
  OVERLAY_TEXT_COLOR,
} from "../config.js";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function wrapText(text: string, maxCharsPerLine: number): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const words = trimmed.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxCharsPerLine && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);

  return lines;
}

export function buildOverlaySvg(
  question: string,
  width: number = CANVAS_WIDTH,
  height: number = CANVAS_HEIGHT,
): Buffer {
  const lines = wrapText(question, OVERLAY_MAX_CHARS_PER_LINE);
  const lineHeightPx = OVERLAY_FONT_SIZE * OVERLAY_LINE_HEIGHT;
  const textBlockHeight = lines.length * lineHeightPx;
  const bandHeight = textBlockHeight + OVERLAY_BAND_VERTICAL_PADDING * 2;
  const bandY = (height - bandHeight) / 2;
  const firstLineY = bandY + OVERLAY_BAND_VERTICAL_PADDING + OVERLAY_FONT_SIZE * 0.8;

  const textLines = lines
    .map((line, index) => {
      const y = firstLineY + index * lineHeightPx;
      return `<text x="${width / 2}" y="${y}" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="${OVERLAY_FONT_SIZE}" fill="${OVERLAY_TEXT_COLOR}">${escapeXml(line)}</text>`;
    })
    .join("");

  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="${bandY}" width="${width}" height="${bandHeight}" fill="${OVERLAY_BAND_COLOR}" />
    ${textLines}
  </svg>`;

  return Buffer.from(svg);
}
