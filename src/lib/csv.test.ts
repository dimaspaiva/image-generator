import { describe, expect, it } from "vitest";
import { escapeCsvField, toCsvRow } from "./csv.js";

function parseCsvRow(row: string): string[] {
  const fields: string[] = [];
  let i = 0;
  while (i <= row.length) {
    if (row[i] === '"') {
      let value = "";
      i++;
      while (i < row.length) {
        if (row[i] === '"' && row[i + 1] === '"') {
          value += '"';
          i += 2;
        } else if (row[i] === '"') {
          i++;
          break;
        } else {
          value += row[i];
          i++;
        }
      }
      fields.push(value);
      i++; // skip trailing comma
    } else {
      const next = row.indexOf(",", i);
      if (next === -1) {
        fields.push(row.slice(i));
        i = row.length + 1;
      } else {
        fields.push(row.slice(i, next));
        i = next + 1;
      }
    }
  }
  return fields;
}

describe("escapeCsvField", () => {
  it("leaves plain text untouched", () => {
    expect(escapeCsvField("hello world")).toBe("hello world");
  });

  it("quotes fields containing a comma", () => {
    expect(escapeCsvField("a,b")).toBe('"a,b"');
  });

  it("quotes fields containing a semicolon", () => {
    expect(escapeCsvField("a;b")).toBe('"a;b"');
  });

  it("quotes fields containing a double quote and doubles it", () => {
    expect(escapeCsvField('say "hi"')).toBe('"say ""hi"""');
  });

  it("quotes fields containing a newline", () => {
    expect(escapeCsvField("line1\nline2")).toBe('"line1\nline2"');
  });

  it("quotes fields containing a carriage return", () => {
    expect(escapeCsvField("line1\rline2")).toBe('"line1\rline2"');
  });

  it("handles fields combining commas, semicolons and quotes", () => {
    expect(escapeCsvField('a,b; c "d"')).toBe('"a,b; c ""d"""');
  });

  it("leaves empty strings untouched", () => {
    expect(escapeCsvField("")).toBe("");
  });
});

describe("toCsvRow", () => {
  it("joins plain fields with commas", () => {
    expect(toCsvRow(["1", "foo.jpg", "question", "answer"])).toBe(
      "1,foo.jpg,question,answer",
    );
  });

  it("round-trips fields containing commas and semicolons", () => {
    const fields = [
      "1",
      "foo.jpg",
      "What is the impact, exactly; and why?",
      "It costs $1,000; that's the answer.",
    ];
    const row = toCsvRow(fields);
    expect(parseCsvRow(row)).toEqual(fields);
  });

  it("round-trips fields containing double quotes", () => {
    const fields = ["1", "foo.jpg", 'She said "hello"', "answer"];
    const row = toCsvRow(fields);
    expect(parseCsvRow(row)).toEqual(fields);
  });
});
