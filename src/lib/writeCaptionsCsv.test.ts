import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildCaptionsCsv, writeCaptionsCsv } from "./writeCaptionsCsv.js";

describe("buildCaptionsCsv", () => {
  it("writes a header row followed by one row per caption", () => {
    const csv = buildCaptionsCsv([
      { imageFilename: "a.jpg", question: "Q1?", caption: "A1." },
      { imageFilename: "b.jpg", question: "Q2?", caption: "A2." },
    ]);
    const lines = csv.split("\n");
    expect(lines[0]).toBe("index,image_filename,question,caption");
    expect(lines[1]).toBe("1,a.jpg,Q1?,A1.");
    expect(lines[2]).toBe("2,b.jpg,Q2?,A2.");
    expect(lines.length).toBe(3);
  });

  it("quotes captions/questions containing commas or semicolons", () => {
    const csv = buildCaptionsCsv([
      {
        imageFilename: "a.jpg",
        question: "What, exactly; did you mean?",
        caption: "It costs $1,000; final answer.",
      },
    ]);
    const dataLine = csv.split("\n")[1];
    expect(dataLine).toBe(
      '1,a.jpg,"What, exactly; did you mean?","It costs $1,000; final answer."',
    );
  });

  it("returns just the header for an empty row list", () => {
    expect(buildCaptionsCsv([])).toBe("index,image_filename,question,caption");
  });
});

describe("writeCaptionsCsv", () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "instagram-pipeline-csv-"));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("writes the CSV content to disk", () => {
    const outputPath = join(dir, "captions.csv");
    writeCaptionsCsv(
      [{ imageFilename: "a.jpg", question: "Q?", caption: "A." }],
      outputPath,
    );
    const content = readFileSync(outputPath, "utf-8");
    expect(content).toBe("index,image_filename,question,caption\n1,a.jpg,Q?,A.");
  });
});
