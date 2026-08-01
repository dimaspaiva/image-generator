import { describe, expect, it } from "vitest";
import { parseBoldWords } from "./boldText.js";

describe("parseBoldWords", () => {
  it("tags every word as regular when there is no markup", () => {
    expect(parseBoldWords("Hello world")).toEqual([
      { text: "Hello", bold: false },
      { text: "world", bold: false },
    ]);
  });

  it("tags a single bold word", () => {
    expect(parseBoldWords("This is **great**")).toEqual([
      { text: "This", bold: false },
      { text: "is", bold: false },
      { text: "great", bold: true },
    ]);
  });

  it("tags every word in a multi-word bold phrase", () => {
    expect(parseBoldWords("Qual é o **melhor regime tributário** para importar?")).toEqual([
      { text: "Qual", bold: false },
      { text: "é", bold: false },
      { text: "o", bold: false },
      { text: "melhor", bold: true },
      { text: "regime", bold: true },
      { text: "tributário", bold: true },
      { text: "para", bold: false },
      { text: "importar?", bold: false },
    ]);
  });

  it("handles bold markup at the very start of the text", () => {
    expect(parseBoldWords("**Important**: read this")).toEqual([
      { text: "Important", bold: true },
      { text: ":", bold: false },
      { text: "read", bold: false },
      { text: "this", bold: false },
    ]);
  });

  it("handles bold markup at the very end of the text", () => {
    expect(parseBoldWords("Read this **carefully**")).toEqual([
      { text: "Read", bold: false },
      { text: "this", bold: false },
      { text: "carefully", bold: true },
    ]);
  });

  it("handles multiple separate bold spans", () => {
    expect(parseBoldWords("**one** and **two** and three")).toEqual([
      { text: "one", bold: true },
      { text: "and", bold: false },
      { text: "two", bold: true },
      { text: "and", bold: false },
      { text: "three", bold: false },
    ]);
  });

  it("treats an empty bold pair as literal text, not a valid markup match", () => {
    // the regex requires at least one char between "**" pairs, so "****" (zero-width) can't
    // match and falls through as a literal word instead of being silently dropped
    expect(parseBoldWords("before **** after")).toEqual([
      { text: "before", bold: false },
      { text: "****", bold: false },
      { text: "after", bold: false },
    ]);
  });

  it("treats an unmatched trailing ** as literal text", () => {
    expect(parseBoldWords("oops **unclosed")).toEqual([
      { text: "oops", bold: false },
      { text: "**unclosed", bold: false },
    ]);
  });

  it("preserves accented characters", () => {
    expect(parseBoldWords("**tributário** é importante")).toEqual([
      { text: "tributário", bold: true },
      { text: "é", bold: false },
      { text: "importante", bold: false },
    ]);
  });

  it("returns an empty array for an empty string", () => {
    expect(parseBoldWords("")).toEqual([]);
  });
});
