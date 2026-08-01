import { describe, expect, it } from "vitest";
import { buildOverlaySvg, wrapText } from "./textOverlay.js";

describe("wrapText", () => {
  it("keeps a short line on a single line", () => {
    expect(wrapText("Hello world", 20)).toEqual(["Hello world"]);
  });

  it("wraps long text across multiple lines without exceeding maxCharsPerLine unnecessarily", () => {
    const lines = wrapText(
      "What is the single most important lesson you learned this year?",
      20,
    );
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) {
      expect(line.length).toBeLessThanOrEqual(20 + 1); // allow a single overflowing word
    }
    expect(lines.join(" ")).toBe(
      "What is the single most important lesson you learned this year?",
    );
  });

  it("puts a single word longer than the limit on its own line", () => {
    expect(wrapText("Supercalifragilisticexpialidocious", 10)).toEqual([
      "Supercalifragilisticexpialidocious",
    ]);
  });

  it("returns an empty array for blank input", () => {
    expect(wrapText("   ", 20)).toEqual([]);
  });

  it("collapses internal whitespace while wrapping", () => {
    expect(wrapText("a   b   c", 3)).toEqual(["a b", "c"]);
  });
});

describe("buildOverlaySvg", () => {
  it("produces well-formed SVG with one <text> element per wrapped line", () => {
    const svg = buildOverlaySvg("Short question?", 1080, 1350).toString("utf-8");
    expect(svg).toContain("<svg");
    expect(svg).toContain("</svg>");
    const textMatches = svg.match(/<text/g) ?? [];
    expect(textMatches.length).toBe(1);
    expect(svg).toContain("Short question?");
  });

  it("produces multiple <text> elements for long questions", () => {
    const svg = buildOverlaySvg(
      "What is the single most important lesson you learned this year, and why does it matter?",
      1080,
      1350,
    ).toString("utf-8");
    const textMatches = svg.match(/<text/g) ?? [];
    expect(textMatches.length).toBeGreaterThan(1);
  });

  it("escapes XML-sensitive characters in the question", () => {
    const svg = buildOverlaySvg('Is "A & B" > C?', 1080, 1350).toString("utf-8");
    expect(svg).toContain("&amp;");
    expect(svg).toContain("&quot;");
    expect(svg).toContain("&gt;");
    expect(svg).not.toContain('"A & B" > C');
  });

  it("includes a semi-transparent band rect", () => {
    const svg = buildOverlaySvg("Q?", 1080, 1350).toString("utf-8");
    expect(svg).toContain("<rect");
    expect(svg).toContain("rgba(0, 0, 0, 0.55)");
  });

  describe("with margins", () => {
    it("sizes and positions the band rect to exactly match the inset box", () => {
      const svg = buildOverlaySvg("Q?", 1080, 1350, {
        top: 100,
        right: 40,
        bottom: 400,
        left: 40,
      }).toString("utf-8");
      expect(svg).toContain(
        '<rect x="40" y="100" width="1000" height="850" fill="rgba(0, 0, 0, 0.55)" />',
      );
    });

    it("centers text horizontally within the inset box, not the full canvas", () => {
      const svg = buildOverlaySvg("Short?", 1080, 1350, {
        top: 0,
        right: 680,
        bottom: 0,
        left: 0,
      }).toString("utf-8");
      // box width = 400, so its horizontal center is x=200, not the canvas center (540)
      expect(svg).toContain('x="200"');
      expect(svg).not.toContain('x="540"');
    });

    it("wraps text narrower when the box is narrower than the full canvas", () => {
      const question = "What is the single most important lesson you learned this year?";
      const fullWidthSvg = buildOverlaySvg(question, 1080, 1350).toString("utf-8");
      const narrowSvg = buildOverlaySvg(question, 1080, 1350, {
        top: 0,
        right: 700,
        bottom: 0,
        left: 0,
      }).toString("utf-8");

      const countLines = (svg: string) => (svg.match(/<text/g) ?? []).length;
      expect(countLines(narrowSvg)).toBeGreaterThan(countLines(fullWidthSvg));
    });

    it("throws when margins leave no room for the box", () => {
      expect(() =>
        buildOverlaySvg("Q?", 1080, 1350, { top: 0, right: 1080, bottom: 0, left: 0 }),
      ).toThrow(/no room/);
    });
  });
});
