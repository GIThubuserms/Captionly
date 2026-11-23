// Opt-in only: uses the Free-tier key and a synthetic blue square, never a user photo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { generateWithGemini } from "../supabase/functions/generate-captions/geminiservice.ts";

test("live Gemini returns three image-grounded captions", { skip: process.env.RUN_GEMINI_SMOKE !== "1" }, async () => {
  process.loadEnvFile(".env");
  assert.ok(process.env.GEMINI_API_KEY, "GEMINI_API_KEY is required");
  assert.ok(process.env.GEMINI_TEST_IMAGE, "Provide the synthetic test JPEG path");
  const image = await readFile(process.env.GEMINI_TEST_IMAGE);
  const result = await generateWithGemini({
    requestId: "10000000-0000-4000-8000-000000000001",
    image: { mimeType: "image/jpeg", data: image.toString("base64") },
    details: { topic: "Other", tone: "Casual", goal: "Share a moment", platform: "Instagram", language: "English" },
  }, process.env.GEMINI_API_KEY);
  assert.equal(result.captions.length, 3);
  assert.ok(result.title);
});
