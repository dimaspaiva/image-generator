import { describe, expect, it } from "vitest";
import {
  buildImageFilename,
  firstImageNameWord,
  firstWords,
  formatTimestamp,
  slugify,
} from "./filename.js";

describe("slugify", () => {
  it("lowercases and hyphenates words", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("strips punctuation", () => {
    expect(slugify("What is my name?")).toBe("what-is-my-name");
  });

  it("collapses multiple separators into one hyphen", () => {
    expect(slugify("a   b---c")).toBe("a-b-c");
  });

  it("trims leading and trailing hyphens", () => {
    expect(slugify("  --hello--  ")).toBe("hello");
  });

  it("strips accents", () => {
    expect(slugify("Café à la mode")).toBe("cafe-a-la-mode");
  });

  it("falls back to 'post' when nothing alphanumeric remains", () => {
    expect(slugify("!!! ??? ***")).toBe("post");
  });

  it("falls back to 'post' for an empty string", () => {
    expect(slugify("")).toBe("post");
  });
});

describe("firstWords", () => {
  it("takes the first N words", () => {
    expect(firstWords("this is a great answer", 3)).toBe("this is a");
  });

  it("returns all words when there are fewer than N", () => {
    expect(firstWords("just two", 3)).toBe("just two");
  });

  it("handles a single word", () => {
    expect(firstWords("yes", 3)).toBe("yes");
  });

  it("collapses internal whitespace", () => {
    expect(firstWords("  this   is   great  ", 2)).toBe("this is");
  });
});

describe("firstImageNameWord", () => {
  it("takes the first hyphen-separated token, extension stripped", () => {
    expect(firstImageNameWord("park-background.jpg")).toBe("park");
  });

  it("takes the first underscore-separated token", () => {
    expect(firstImageNameWord("beach_sunset_wide.png")).toBe("beach");
  });

  it("takes the first space-separated token", () => {
    expect(firstImageNameWord("office desk photo.webp")).toBe("office");
  });

  it("uses the whole stem when there are no separators", () => {
    expect(firstImageNameWord("bg1.jpg")).toBe("bg1");
  });

  it("falls back to 'post' when the stem has nothing alphanumeric", () => {
    expect(firstImageNameWord("---.jpg")).toBe("post");
  });
});

describe("formatTimestamp", () => {
  it("formats as YYYYMMDDTHHmmssSSS with zero-padding", () => {
    const date = new Date(2026, 0, 5, 3, 4, 5, 6);
    expect(formatTimestamp(date)).toBe("20260105T030405006");
  });

  it("pads double-digit and triple-digit components correctly", () => {
    const date = new Date(2026, 10, 25, 15, 30, 45, 123);
    expect(formatTimestamp(date)).toBe("20261125T153045123");
  });
});

describe("buildImageFilename", () => {
  it("combines the question slug, image name word, timestamp and extension", () => {
    const date = new Date(2026, 7, 1, 15, 30, 45, 123);
    const filename = buildImageFilename(
      "What is my name, really?",
      "park-background.jpg",
      date,
      "jpg",
    );
    expect(filename).toBe("what-is-my_park_20260801T153045123.jpg");
  });

  it("falls back to 'post' slug for punctuation-only questions or image names", () => {
    const date = new Date(2026, 7, 1, 0, 0, 0, 0);
    expect(buildImageFilename("!!!", "---.jpg", date, "jpg")).toBe(
      "post_post_20260801T000000000.jpg",
    );
  });
});
