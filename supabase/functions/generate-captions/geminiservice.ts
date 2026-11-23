import {
  MODEL,
  CaptionError,
  validateOutput,
  type GenerationInput,
} from "./validation.ts";
import { SYSTEM_PROMPT, buildUserPrompt, RESPONSE_SCHEMA } from "./prompt.ts";

// Server-only. One model, one request, no paid fallback or automatic retries.
export async function generateWithGemini(
  input: GenerationInput,
  apiKey: string,
  request: typeof fetch = fetch,
) {
  const response = await request(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(45_000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [
          {
            role: "user",
            parts: [
              { text: buildUserPrompt(input.details) },
              {
                inlineData: {
                  mimeType: input.image.mimeType,
                  data: input.image.data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          responseJsonSchema: RESPONSE_SCHEMA,
          maxOutputTokens: 2000,
        },
      }),
    },
  );
  if (!response.ok) {
    if (response.status === 429)
      throw new CaptionError(
        "PROVIDER_LIMIT",
        "Gemini's free capacity is busy. Try again later; this request was not counted.",
        503,
      );
    if (
      response.status === 403 ||
      response.status === 400 ||
      response.status === 404
    )
      throw new CaptionError(
        "PROVIDER_CONFIG",
        "The Gemini model or API key is unavailable. Check the server configuration.",
        503,
      );
    throw new CaptionError(
      "PROVIDER_ERROR",
      "Gemini is unavailable. Please try again later.",
      502,
    );
  }
  const data = await response.json();
  const candidate = data.candidates?.[0];
  if (!candidate || candidate.finishReason !== "STOP") {
    throw new CaptionError(
      "BLOCKED_OUTPUT",
      "The model could not complete captions for this photo. Try a different photo.",
      422,
    );
  }
  const text = candidate.content?.parts
    ?.filter((part: { text?: string; thought?: boolean }) => !part.thought)
    .map((part: { text?: string }) => part.text ?? "")
    .join("");
  let output;
  try {
    output = JSON.parse(text ?? "");
  } catch {
    throw new CaptionError(
      "INVALID_OUTPUT",
      "The model returned an incomplete response. Please try again.",
      502,
    );
  }
  return validateOutput(output, input.details);
}
