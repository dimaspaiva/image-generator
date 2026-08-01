import { readFileSync } from "node:fs";
import type { QAPair } from "../types.js";

export function parseQuestions(raw: string): QAPair[] {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    throw new Error(
      `questions-answers.json is not valid JSON: ${(error as Error).message}`,
    );
  }

  if (!Array.isArray(data)) {
    throw new Error(
      "questions-answers.json must contain a JSON array of { question, answer } objects",
    );
  }

  return data.map((entry, index) => {
    const record = entry as Record<string, unknown> | null;
    const question = record?.question;
    const answer = record?.answer;

    if (
      typeof record !== "object" ||
      record === null ||
      typeof question !== "string" ||
      typeof answer !== "string" ||
      question.trim() === "" ||
      answer.trim() === ""
    ) {
      throw new Error(
        `Entry at index ${index} must have non-empty "question" and "answer" string fields`,
      );
    }

    return { question, answer };
  });
}

export function loadQuestions(filePath: string): QAPair[] {
  const raw = readFileSync(filePath, "utf-8");
  return parseQuestions(raw);
}
