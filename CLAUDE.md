# Instagram Post Generation Pipeline

> **Keep this file up to date.** Whenever a new rule, convention, or constraint is agreed on for
> this project (naming schemes, formats, business rules, etc.), add it here immediately so future
> work — by Claude or anyone else — follows it without having to be told again.

## What this is

A Node.js/TypeScript CLI pipeline for LP COMEX. It takes a list of Q&A pairs and a set of
background images, and generates one Instagram post image per **question × image** combination
(full cross-join — every question gets a variant against every image). The question is rendered
as on-image text; the answer becomes the Instagram caption. Output is handed off to the social
media manager via a CSV imported manually into Google Sheets — there is no Drive/Sheets API
integration.

## Run it

```bash
npm install
npm run generate       # reads input/, writes output/
npm test                # unit tests
npm run test:coverage   # unit tests + coverage report
npm run typecheck
```

Requires **Node 24.18.1** exactly (see `engines` in `package.json`).

## Rules & conventions

- **Pairing**: cross-join, not 1:1. `Q` questions × `N` images = `Q * N` posts. Loop order is
  outer = questions, inner = images (Q1×I1, Q1×I2, ..., Q2×I1, ...).
- **Canvas**: 1080×1350 (4:5 portrait), background cover-cropped to fit.
- **Overlay style**: centered question text, white sans-serif, word-wrapped, rendered directly
  on the photo with **no background band** (removed by request — text only, nothing behind it).
  Background images need enough natural contrast for the text to stay readable. No branding/logo
  compositing — background images can carry their own branding.
- **Selective bold text**: wrap word(s)/phrases in `**double asterisks**` inside a `question`
  string to render just those words bold on the image; everything else renders in regular
  weight (this is the default now — questions with no `**` markup render fully regular, not
  bold like before). Markdown-style, parsed by `src/lib/boldText.ts`. Only meaningful in
  `question` — don't use `**` in `answer`, it isn't interpreted there and shows up as literal
  asterisks in the caption CSV.
- **Per-image text positioning (`input/margins.json`, optional)**: keyed by image filename,
  CSS-style `{ top, right, bottom, left }` in pixels against the fixed 1080x1350 canvas. These
  define a box inset from the canvas edges that the question text is centered within, so
  asymmetric margins move where the text sits on the image. Images with no entry (or a missing
  file entirely) fall back to the default: text vertically centered on the full canvas — this
  file is optional/partial by design.
- **Filename scheme**: `<first-3-words-of-question-slug>_<first-word-of-image-filename>_<timestamp>.jpg`
  — e.g. `qual-e-a_design_20260801T093429105.jpg`. The image-name word is the first
  hyphen/underscore/space-separated token of the background image's filename (extension
  stripped, then slugified). Timestamps are per-file (generation is sequential, not
  parallelized) so filenames never collide even across many variants of the same question.
- **CSV safety**: `output/captions.csv` fields are RFC4180-quoted whenever they contain a comma,
  semicolon, double quote, or newline (question/answer text routinely has all of these). This is
  required so Google Sheets' CSV import never misaligns columns regardless of which delimiter it
  guesses.
- **Input validation**: the pipeline fails loudly (before generating anything) if
  `input/questions-answers.json` has zero entries, `input/images/` has zero images, or any Q&A
  entry is missing a non-empty `question`/`answer` string.
- **Testing bar**: `src/lib/**` (the pure/testable logic) must stay at ≥90% coverage across
  lines/functions/branches/statements — enforced by `vitest.config.ts`. `src/index.ts` (thin
  orchestrator) and `src/config.ts`/`src/types.ts` (constants/types) are intentionally excluded
  from the gate and covered by manual end-to-end runs instead.
- **npm install scripts**: `sharp` and `esbuild` need their native-binary install scripts to run.
  This npm has strict `allow-scripts` enabled, so they're pre-approved via the `allowScripts`
  block in `package.json` — don't remove that block, or `sharp` silently ends up without its
  native binary and every `sharp(...)` call fails at runtime.

## Project structure

```
input/
  questions-answers.json   user-provided: [{ question, answer }, ...]
  images/                  user-provided background images (.jpg/.jpeg/.png/.webp)
  margins.json             optional, per-image { top, right, bottom, left } text box overrides
output/
  posts/                   generated post JPEGs
  captions.csv             generated caption sheet for the social media manager
src/
  config.ts                canvas size, overlay style, paths (constants only)
  types.ts                 shared types
  lib/                     pure/testable logic, one module + one *.test.ts per concern:
    loadQuestions.ts         parse + validate questions-answers.json
    loadImages.ts            read + naturally sort input/images/
    loadMargins.ts           parse + validate margins.json, missing file -> {}
    boldText.ts              parse **bold** markup in a question into tagged words
    filename.ts              slugify, first-N-words, image-name word, timestamp, filename build
    textOverlay.ts            word-wrap + SVG overlay builder (auto-band or fixed margin box)
    generatePost.ts          sharp resize/crop + composite -> JPEG file
    csv.ts                    RFC4180-style field escaping
    writeCaptionsCsv.ts       builds output/captions.csv
  index.ts                  orchestrator: load -> validate -> nested loop -> generate + write CSV
```

## Design decisions worth knowing

- `sharp` (not `node-canvas`) is used for image work — avoids native-build headaches, and its
  `rsvg` support lets the text overlay be built as an SVG string rather than drawn imperatively.
- Filenames and CSV rows both need to survive a manual human handoff (Google Sheets import,
  browsing `output/posts/`), which is why both are designed defensively around messy real-world
  text (commas, semicolons, accents, punctuation-only edge cases falling back to `"post"`).
- Mixed bold/regular text in the overlay is built as sibling `<tspan>` elements inside one
  `<text text-anchor="middle">` (no manual width math needed — the SVG spec centers the whole
  chunk as a unit). The `<text>` element must carry `xml:space="preserve"`, or renderers trim
  the leading space of each tspan's own text node and words at a bold/regular boundary run
  together (e.g. "o melhor" rendering as "omelhor") — hit this exact bug once, worth remembering.
