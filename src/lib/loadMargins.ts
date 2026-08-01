import { existsSync, readFileSync } from "node:fs";
import type { Margins } from "../types.js";

const FIELDS = ["top", "right", "bottom", "left"] as const;

export function parseMargins(
  raw: string,
  canvasWidth: number,
  canvasHeight: number,
): Record<string, Margins> {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    throw new Error(`margins.json is not valid JSON: ${(error as Error).message}`);
  }

  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw new Error("margins.json must be an object keyed by image filename");
  }

  const result: Record<string, Margins> = {};

  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    const record = value as Record<string, unknown> | null;
    if (typeof record !== "object" || record === null) {
      throw new Error(
        `margins.json entry "${key}" must be an object with numeric top/right/bottom/left`,
      );
    }

    for (const field of FIELDS) {
      const fieldValue = record[field];
      if (typeof fieldValue !== "number" || !Number.isFinite(fieldValue) || fieldValue < 0) {
        throw new Error(
          `margins.json entry "${key}" must have a non-negative numeric "${field}"`,
        );
      }
    }

    const margins: Margins = {
      top: record.top as number,
      right: record.right as number,
      bottom: record.bottom as number,
      left: record.left as number,
    };

    if (margins.left + margins.right >= canvasWidth) {
      throw new Error(
        `margins.json entry "${key}": left + right margins must be less than the canvas width (${canvasWidth}px)`,
      );
    }
    if (margins.top + margins.bottom >= canvasHeight) {
      throw new Error(
        `margins.json entry "${key}": top + bottom margins must be less than the canvas height (${canvasHeight}px)`,
      );
    }

    result[key] = margins;
  }

  return result;
}

export function loadMargins(
  filePath: string,
  canvasWidth: number,
  canvasHeight: number,
): Record<string, Margins> {
  if (!existsSync(filePath)) {
    return {};
  }
  const raw = readFileSync(filePath, "utf-8");
  return parseMargins(raw, canvasWidth, canvasHeight);
}
