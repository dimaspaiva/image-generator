import { mkdirSync } from "node:fs";
import { basename, join } from "node:path";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  INPUT_IMAGES_DIR,
  INPUT_MARGINS_PATH,
  INPUT_QUESTIONS_PATH,
  OUTPUT_CSV_PATH,
  OUTPUT_POSTS_DIR,
} from "./config.js";
import { buildImageFilename } from "./lib/filename.js";
import { generatePost } from "./lib/generatePost.js";
import { loadImages } from "./lib/loadImages.js";
import { loadMargins } from "./lib/loadMargins.js";
import { loadQuestions } from "./lib/loadQuestions.js";
import { type CaptionRow, writeCaptionsCsv } from "./lib/writeCaptionsCsv.js";

const OUTPUT_EXTENSION = "jpg";

async function main() {
  const questions = loadQuestions(INPUT_QUESTIONS_PATH);
  const images = loadImages(INPUT_IMAGES_DIR);
  const margins = loadMargins(INPUT_MARGINS_PATH, CANVAS_WIDTH, CANVAS_HEIGHT);

  if (questions.length === 0) {
    throw new Error(`No questions found in ${INPUT_QUESTIONS_PATH}`);
  }
  if (images.length === 0) {
    throw new Error(`No background images found in ${INPUT_IMAGES_DIR}`);
  }

  mkdirSync(OUTPUT_POSTS_DIR, { recursive: true });

  const rows: CaptionRow[] = [];

  for (const { question, answer } of questions) {
    for (const imagePath of images) {
      const filename = buildImageFilename(
        question,
        basename(imagePath),
        new Date(),
        OUTPUT_EXTENSION,
      );
      const outputPath = join(OUTPUT_POSTS_DIR, filename);
      const imageMargins = margins[basename(imagePath)];

      await generatePost(imagePath, question, outputPath, imageMargins);
      rows.push({ imageFilename: filename, question, caption: answer });
      console.log(`Generated ${filename} (${rows.length}/${questions.length * images.length})`);
    }
  }

  writeCaptionsCsv(rows, OUTPUT_CSV_PATH);
  console.log(`Wrote ${rows.length} rows to ${OUTPUT_CSV_PATH}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
