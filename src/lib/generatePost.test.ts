import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { generatePost } from "./generatePost.js";

describe("generatePost", () => {
  let dir: string;
  let fixtureImage: string;

  beforeAll(async () => {
    fixtureImage = join(tmpdir(), "instagram-pipeline-fixture.png");
    await sharp({
      create: {
        width: 400,
        height: 300,
        channels: 3,
        background: { r: 120, g: 160, b: 200 },
      },
    })
      .png()
      .toFile(fixtureImage);
  });

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "instagram-pipeline-output-"));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("writes a composited JPEG at the target 1080x1350 canvas size", async () => {
    const outputPath = join(dir, "post.jpg");
    await generatePost(fixtureImage, "What is my name?", outputPath);

    expect(existsSync(outputPath)).toBe(true);
    const metadata = await sharp(outputPath).metadata();
    expect(metadata.width).toBe(1080);
    expect(metadata.height).toBe(1350);
    expect(metadata.format).toBe("jpeg");
  });

  it("produces a non-trivially-small file (overlay + image actually composited)", async () => {
    const outputPath = join(dir, "post2.jpg");
    await generatePost(fixtureImage, "A reasonably long overlay question?", outputPath);

    const { statSync } = await import("node:fs");
    const size = statSync(outputPath).size;
    expect(size).toBeGreaterThan(1000);
  });
});
