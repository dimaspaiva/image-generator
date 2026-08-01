import { writeFileSync } from "node:fs";
import { toCsvRow } from "./csv.js";

export interface CaptionRow {
  imageFilename: string;
  question: string;
  caption: string;
}

const HEADER = ["index", "image_filename", "question", "caption"];

export function buildCaptionsCsv(rows: CaptionRow[]): string {
  const lines = [toCsvRow(HEADER)];
  rows.forEach((row, index) => {
    lines.push(
      toCsvRow([String(index + 1), row.imageFilename, row.question, row.caption]),
    );
  });
  return lines.join("\n");
}

export function writeCaptionsCsv(rows: CaptionRow[], outputPath: string): void {
  writeFileSync(outputPath, buildCaptionsCsv(rows), "utf-8");
}
