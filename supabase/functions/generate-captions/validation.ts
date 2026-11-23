// Pure validation: used by the function and its tests, without Deno or network APIs.
export const MODEL = "gemini-3.5-flash-lite";
export const APPROACHES = ["storytelling", "engagement", "short_bold"] as const;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const OPTIONS = {
  topic: [
    "Fitness",
    "Travel",
    "Food",
    "Lifestyle",
    "Business",
    "Fashion",
    "Personal",
    "Other",
  ],
  tone: [
    "Casual",
    "Motivational",
    "Funny",
    "Professional",
    "Storytelling",
    "Minimal",
  ],
  goal: [
    "Get engagement",
    "Build my brand",
    "Promote something",
    "Share a moment",
  ],
  platform: ["Instagram", "Facebook", "LinkedIn", "X / Twitter"],
  language: ["English", "Urdu (اردو)", "Roman Urdu"],
};
export type Details = { [Key in keyof typeof OPTIONS]: string };
export type GenerationInput = {
  requestId: string;
  details: Details;
  image: { data: string; mimeType: string };
};
export type ModelOutput = {
  title: string;
  captions: { approach: string; text: string }[];
};

export class CaptionError extends Error {
  constructor(
    public code: string,
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export function validateInput(value: unknown): GenerationInput {
  const input = value as GenerationInput;
  if (
    !input ||
    typeof input.requestId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      input.requestId,
    )
  ) {
    throw new CaptionError("INVALID_INPUT", "A valid request ID is required.");
  }
  for (const key of Object.keys(OPTIONS) as (keyof Details)[]) {
    if (!input.details || !OPTIONS[key].includes(input.details[key])) {
      throw new CaptionError("INVALID_INPUT", `Choose a valid ${key}.`);
    }
  }
  const data = input.image?.data;
  if (
    input.image?.mimeType !== "image/jpeg" ||
    typeof data !== "string" ||
    !data ||
    data.length > Math.ceil(MAX_IMAGE_BYTES / 3) * 4 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(data) ||
    data.length % 4 !== 0
  ) {
    throw new CaptionError(
      "INVALID_IMAGE",
      "Send a JPEG photo smaller than 2 MB.",
    );
  }
  let decoded: string;
  try {
    decoded = atob(data);
  } catch {
    throw new CaptionError("INVALID_IMAGE", "The photo could not be read.");
  }
  if (
    decoded.length > MAX_IMAGE_BYTES ||
    decoded.charCodeAt(0) !== 255 ||
    decoded.charCodeAt(1) !== 216 ||
    decoded.charCodeAt(2) !== 255
  ) {
    throw new CaptionError(
      "INVALID_IMAGE",
      "The photo must contain valid JPEG data.",
    );
  }
  // Copy only known fields. Never accept a caller-supplied user ID or prompt.
  const details = Object.fromEntries(
    Object.keys(OPTIONS).map((key) => [
      key,
      input.details[key as keyof Details],
    ]),
  ) as Details;
  return {
    requestId: input.requestId,
    image: { data, mimeType: "image/jpeg" },
    details,
  };
}

export function validateOutput(value: unknown, details: Details): ModelOutput {
  const output = value as ModelOutput;
  if (
    !output ||
    typeof output.title !== "string" ||
    !output.title.trim() ||
    output.title.trim().split(/\s+/).length > 6 ||
    output.title.length > 160 ||
    !Array.isArray(output.captions) ||
    output.captions.length !== 3
  ) {
    throw new CaptionError(
      "INVALID_OUTPUT",
      "The model did not return three complete captions. Please try again.",
      502,
    );
  }
  const captions = output.captions.map((caption, index) => {
    if (
      !caption ||
      caption.approach !== APPROACHES[index] ||
      typeof caption.text !== "string" ||
      !caption.text.trim() ||
      caption.text.length > 2200 ||
      (details.platform === "X / Twitter" && [...caption.text].length > 280)
    ) {
      throw new CaptionError(
        "INVALID_OUTPUT",
        "The model returned an invalid caption. Please try again.",
        502,
      );
    }
    return { approach: caption.approach, text: caption.text.trim() };
  });
  if (
    new Set(captions.map((caption) => caption.text.toLowerCase())).size !== 3
  ) {
    throw new CaptionError(
      "INVALID_OUTPUT",
      "The model repeated a caption. Please try again.",
      502,
    );
  }
  return { title: output.title.trim(), captions };
}
