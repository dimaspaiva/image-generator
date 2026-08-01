import { parse } from "node:path";
import { FIRST_WORDS_COUNT } from "../config.js";

const DIACRITICS = /[̀-ͯ]/g;

export function slugify(text: string): string {
  const slug = text
    .normalize("NFD")
    .replace(DIACRITICS, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "post";
}

export function firstWords(text: string, count: number): string {
  return text.trim().split(/\s+/).slice(0, count).join(" ");
}

export function firstImageNameWord(imageFilename: string): string {
  const { name } = parse(imageFilename);
  const [firstToken] = name.trim().split(/[-_\s]+/);
  return slugify(firstToken);
}

export function formatTimestamp(date: Date): string {
  const pad = (value: number, length = 2) => String(value).padStart(length, "0");
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `T${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}${pad(date.getMilliseconds(), 3)}`
  );
}

export function buildImageFilename(
  question: string,
  imageFilename: string,
  date: Date,
  ext: string,
): string {
  const questionSlug = slugify(firstWords(question, FIRST_WORDS_COUNT));
  const imageWord = firstImageNameWord(imageFilename);
  return `${questionSlug}_${imageWord}_${formatTimestamp(date)}.${ext}`;
}
