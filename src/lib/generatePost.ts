import sharp from "sharp";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "../config.js";
import { buildOverlaySvg } from "./textOverlay.js";

export async function generatePost(
  imagePath: string,
  question: string,
  outputPath: string,
): Promise<void> {
  const overlay = buildOverlaySvg(question, CANVAS_WIDTH, CANVAS_HEIGHT);

  await sharp(imagePath)
    .resize(CANVAS_WIDTH, CANVAS_HEIGHT, { fit: "cover" })
    .composite([{ input: overlay }])
    .jpeg()
    .toFile(outputPath);
}
