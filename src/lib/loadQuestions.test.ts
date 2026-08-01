import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadQuestions, parseQuestions } from "./loadQuestions.js";

describe("parseQuestions", () => {
  it("parses a valid array of question/answer pairs", () => {
    const raw = JSON.stringify([
      { question: "Q1?", answer: "A1." },
      { question: "Q2?", answer: "A2." },
    ]);
    expect(parseQuestions(raw)).toEqual([
      { question: "Q1?", answer: "A1." },
      { question: "Q2?", answer: "A2." },
    ]);
  });

  it("throws a descriptive error on malformed JSON", () => {
    expect(() => parseQuestions("{not json")).toThrow(/not valid JSON/);
  });

  it("throws when the top-level value is not an array", () => {
    expect(() => parseQuestions(JSON.stringify({ question: "Q", answer: "A" }))).toThrow(
      /must contain a JSON array/,
    );
  });

  it("throws naming the index of an entry missing 'question'", () => {
    const raw = JSON.stringify([{ answer: "A1" }]);
    expect(() => parseQuestions(raw)).toThrow(/index 0/);
  });

  it("throws naming the index of an entry missing 'answer'", () => {
    const raw = JSON.stringify([{ question: "Q1" }]);
    expect(() => parseQuestions(raw)).toThrow(/index 0/);
  });

  it("throws when 'question' is an empty string", () => {
    const raw = JSON.stringify([{ question: "   ", answer: "A1" }]);
    expect(() => parseQuestions(raw)).toThrow(/index 0/);
  });

  it("throws when an entry is not an object", () => {
    const raw = JSON.stringify(["not an object"]);
    expect(() => parseQuestions(raw)).toThrow(/index 0/);
  });

  it("throws naming the correct index for a later bad entry", () => {
    const raw = JSON.stringify([
      { question: "Q1", answer: "A1" },
      { question: "Q2", answer: 42 },
    ]);
    expect(() => parseQuestions(raw)).toThrow(/index 1/);
  });
});

describe("loadQuestions", () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "instagram-pipeline-"));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("reads and parses a JSON file from disk", () => {
    const filePath = join(dir, "questions-answers.json");
    writeFileSync(
      filePath,
      JSON.stringify([{ question: "Q?", answer: "A." }]),
    );
    expect(loadQuestions(filePath)).toEqual([{ question: "Q?", answer: "A." }]);
  });
});
