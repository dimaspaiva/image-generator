import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadImages, naturalCompare } from "./loadImages.js";

describe("naturalCompare", () => {
  it("orders numeric suffixes numerically, not lexically", () => {
    expect(["img10.jpg", "img2.jpg", "img1.jpg"].sort(naturalCompare)).toEqual([
      "img1.jpg",
      "img2.jpg",
      "img10.jpg",
    ]);
  });

  it("falls back to lexical order for non-numeric differences", () => {
    expect(["b.jpg", "a.jpg"].sort(naturalCompare)).toEqual(["a.jpg", "b.jpg"]);
  });

  it("treats equal strings as equal", () => {
    expect(naturalCompare("a.jpg", "a.jpg")).toBe(0);
  });

  it("returns -1 when the first string sorts before the second", () => {
    expect(naturalCompare("a.jpg", "b.jpg")).toBe(-1);
  });

  it("returns 1 when the first string sorts after the second", () => {
    expect(naturalCompare("b.jpg", "a.jpg")).toBe(1);
  });

  it("handles two empty strings", () => {
    expect(naturalCompare("", "")).toBe(0);
  });

  it("handles strings with a different number of chunks", () => {
    expect(naturalCompare("img1", "img1.jpg")).toBe(-1);
  });
});

describe("loadImages", () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "instagram-pipeline-images-"));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("returns only image files, naturally sorted, as absolute paths", () => {
    for (const name of ["img10.jpg", "img2.png", "img1.webp", "notes.txt", ".DS_Store"]) {
      writeFileSync(join(dir, name), "");
    }

    expect(loadImages(dir)).toEqual([
      join(dir, "img1.webp"),
      join(dir, "img2.png"),
      join(dir, "img10.jpg"),
    ]);
  });

  it("matches image extensions case-insensitively", () => {
    writeFileSync(join(dir, "photo.JPG"), "");
    expect(loadImages(dir)).toEqual([join(dir, "photo.JPG")]);
  });

  it("returns an empty array for a directory with no images", () => {
    writeFileSync(join(dir, "readme.md"), "");
    expect(loadImages(dir)).toEqual([]);
  });

  it("ignores subdirectories, even if named like an image file", () => {
    mkdirSync(join(dir, "nested.jpg"));
    writeFileSync(join(dir, "real.jpg"), "");
    expect(loadImages(dir)).toEqual([join(dir, "real.jpg")]);
  });
});
