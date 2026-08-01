import { join } from "node:path";

export const CANVAS_WIDTH = 1080;
export const CANVAS_HEIGHT = 1350;

export const OVERLAY_FONT_SIZE = 64;
export const OVERLAY_LINE_HEIGHT = 1.3;
export const OVERLAY_MAX_CHARS_PER_LINE = 22;
export const OVERLAY_TEXT_COLOR = "#ffffff";
export const OVERLAY_BAND_COLOR = "rgba(0, 0, 0, 0.55)";
export const OVERLAY_BAND_VERTICAL_PADDING = 48;
export const OVERLAY_BOX_TEXT_PADDING = 32;

export const FIRST_WORDS_COUNT = 3;

export const INPUT_DIR = join(process.cwd(), "input");
export const INPUT_QUESTIONS_PATH = join(INPUT_DIR, "questions-answers.json");
export const INPUT_IMAGES_DIR = join(INPUT_DIR, "images");
export const INPUT_MARGINS_PATH = join(INPUT_DIR, "margins.json");

export const OUTPUT_DIR = join(process.cwd(), "output");
export const OUTPUT_POSTS_DIR = join(OUTPUT_DIR, "posts");
export const OUTPUT_CSV_PATH = join(OUTPUT_DIR, "captions.csv");
