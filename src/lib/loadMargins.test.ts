import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadMargins, parseMargins } from "./loadMargins.js";

const WIDTH = 1080;
const HEIGHT = 1350;

describe("parseMargins", () => {
  it("parses a valid margins object keyed by filename", () => {
    const raw = JSON.stringify({
      "a.jpg": { top: 100, right: 40, bottom: 400, left: 40 },
    });
    expect(parseMargins(raw, WIDTH, HEIGHT)).toEqual({
      "a.jpg": { top: 100, right: 40, bottom: 400, left: 40 },
    });
  });

  it("parses multiple entries", () => {
    const raw = JSON.stringify({
      "a.jpg": { top: 0, right: 0, bottom: 0, left: 0 },
      "b.png": { top: 10, right: 10, bottom: 10, left: 10 },
    });
    const result = parseMargins(raw, WIDTH, HEIGHT);
    expect(Object.keys(result)).toEqual(["a.jpg", "b.png"]);
  });

  it("throws a descriptive error on malformed JSON", () => {
    expect(() => parseMargins("{not json", WIDTH, HEIGHT)).toThrow(/not valid JSON/);
  });

  it("throws when the top-level value is not an object", () => {
    expect(() => parseMargins(JSON.stringify([1, 2, 3]), WIDTH, HEIGHT)).toThrow(
      /must be an object keyed by image filename/,
    );
  });

  it("throws when the top-level value is null", () => {
    expect(() => parseMargins("null", WIDTH, HEIGHT)).toThrow(
      /must be an object keyed by image filename/,
    );
  });

  it("throws naming the key when an entry is not an object", () => {
    const raw = JSON.stringify({ "a.jpg": "nope" });
    expect(() => parseMargins(raw, WIDTH, HEIGHT)).toThrow(/"a\.jpg"/);
  });

  it("throws naming the key and field when a margin field is missing", () => {
    const raw = JSON.stringify({ "a.jpg": { top: 0, right: 0, bottom: 0 } });
    expect(() => parseMargins(raw, WIDTH, HEIGHT)).toThrow(/"a\.jpg".*"left"/s);
  });

  it("throws when a margin field is negative", () => {
    const raw = JSON.stringify({ "a.jpg": { top: -1, right: 0, bottom: 0, left: 0 } });
    expect(() => parseMargins(raw, WIDTH, HEIGHT)).toThrow(/"top"/);
  });

  it("throws when a margin field is not a number", () => {
    const raw = JSON.stringify({ "a.jpg": { top: "0", right: 0, bottom: 0, left: 0 } });
    expect(() => parseMargins(raw, WIDTH, HEIGHT)).toThrow(/"top"/);
  });

  it("throws when left + right leave no room on the canvas", () => {
    const raw = JSON.stringify({ "a.jpg": { top: 0, right: 600, bottom: 0, left: 600 } });
    expect(() => parseMargins(raw, WIDTH, HEIGHT)).toThrow(/left \+ right/);
  });

  it("throws when top + bottom leave no room on the canvas", () => {
    const raw = JSON.stringify({ "a.jpg": { top: 700, right: 0, bottom: 700, left: 0 } });
    expect(() => parseMargins(raw, WIDTH, HEIGHT)).toThrow(/top \+ bottom/);
  });
});

describe("loadMargins", () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "instagram-pipeline-margins-"));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("returns an empty object when the file doesn't exist", () => {
    expect(loadMargins(join(dir, "missing.json"), WIDTH, HEIGHT)).toEqual({});
  });

  it("reads and parses margins.json from disk when present", () => {
    const filePath = join(dir, "margins.json");
    writeFileSync(
      filePath,
      JSON.stringify({ "a.jpg": { top: 10, right: 10, bottom: 10, left: 10 } }),
    );
    expect(loadMargins(filePath, WIDTH, HEIGHT)).toEqual({
      "a.jpg": { top: 10, right: 10, bottom: 10, left: 10 },
    });
  });
});
