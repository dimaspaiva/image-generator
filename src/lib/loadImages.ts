import { readdirSync } from "node:fs";
import { extname, join } from "node:path";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export function naturalCompare(a: string, b: string): number {
  const chunks = (value: string) => value.match(/\d+|\D+/g) ?? [];
  const chunksA = chunks(a);
  const chunksB = chunks(b);
  const length = Math.max(chunksA.length, chunksB.length);

  for (let i = 0; i < length; i++) {
    const x = chunksA[i] ?? "";
    const y = chunksB[i] ?? "";
    if (x === y) continue;

    const isNumeric = /^\d+$/.test(x) && /^\d+$/.test(y);
    if (isNumeric) {
      const diff = Number(x) - Number(y);
      if (diff !== 0) return diff;
    } else {
      return x < y ? -1 : 1;
    }
  }
  return 0;
}

export function loadImages(dirPath: string): string[] {
  const names = readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => IMAGE_EXTENSIONS.has(extname(name).toLowerCase()))
    .sort(naturalCompare);

  return names.map((name) => join(dirPath, name));
}
