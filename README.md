# Instagram Post Generation Pipeline

Generates Instagram post images from a set of Q&A pairs and a set of background images, and
writes a caption sheet for the social media manager.

For **every question**, a variant is generated against **every background image** — so `Q`
questions and `N` images produce `Q * N` posts. The question text is rendered directly on the
photo — white, centered, no background band behind it — so pick background images with enough
contrast for the text to stay readable.

## Requirements

- Node **24.18.1** (see `"engines"` in `package.json`)

## Input

1. `input/questions-answers.json` — a JSON array of `{ question, answer }` objects:

   ```json
   [
     { "question": "What is my name?", "answer": "It's whatever you want it to be." },
     { "question": "Why does this matter?", "answer": "Because clarity, not noise; wins." }
   ]
   ```

   `question` becomes the text rendered on the image. `answer` becomes the Instagram caption.

   To bold specific words on the image, wrap them in `**double asterisks**` inside `question`
   (Markdown-style, works for phrases too), e.g.
   `"Qual é o **melhor regime tributário** para importar?"` renders "melhor regime tributário"
   bold and the rest of the sentence in regular weight. Don't use `**` in `answer` — it isn't
   interpreted there and would show up as literal asterisks in the caption.

2. `input/images/` — a folder of background images (`.jpg`, `.jpeg`, `.png`, `.webp`). Every
   question is rendered once per image in this folder, in natural filename order.

3. `input/margins.json` *(optional)* — per-image text positioning, CSS-style. Keyed by the
   image's filename (matching what's in `input/images/`), pixel values against the fixed
   1080x1350 canvas:

   ```json
   {
     "park-background.jpg": { "top": 900, "right": 60, "bottom": 100, "left": 60 }
   }
   ```

   `top/right/bottom/left` define a box inset from the canvas edges that the question text is
   centered within (so, e.g., a large `top` value pushes the text down near the bottom of the
   image). Images with no entry in this file (or if the file doesn't exist at all) keep the
   default behavior: text vertically centered on the full canvas.

## Run

```bash
npm install
npm run generate
```

## Output

- `output/posts/` — one JPEG per (question, image) pair, 1080x1350, named
  `<first-3-words-of-question>_<first-word-of-image-filename>_<timestamp>.jpg` (e.g. a post for
  "What is my name?" over `park-background.jpg` becomes
  `what-is-my_park_20260801T153045123.jpg`).
- `output/captions.csv` — one row per generated post: `index,image_filename,question,caption`.
  `image_filename` matches the file in `output/posts/`, so you can match a caption to its image
  by filename. `caption` is the answer text, ready to paste into the post.

## Handing off to the social media manager

1. Upload the images in `output/posts/` wherever they need to review/schedule them (Drive,
   shared folder, etc).
2. Open Google Sheets → **File → Import → Upload** → select `output/captions.csv` → import as a
   new sheet (or into the existing tracking sheet).
3. Fields containing commas or semicolons (common in question/answer text) are already quoted
   per CSV convention, so the import won't misalign columns regardless of which delimiter Sheets
   detects.

## Testing

```bash
npm test              # run the test suite
npm run test:coverage # run with coverage (src/lib/** is gated at 90%)
```
