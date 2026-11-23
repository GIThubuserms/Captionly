export type CaptionDetails = {
  topic: string;
  tone: string;
  goal: string;
  platform: string;
  language: string;
};

export type Caption = CaptionDetails & {
  id: string;
  user_id: string;
  generation_id: string | null;
  position: number | null;
  title: string;
  text: string;
  approach: string | null;
  favorite: boolean;
  photo_path: string | null;
  created_at: string;
};

export type PreparedImage = { data: string; mimeType: "image/jpeg" };
export type GenerationInput = {
  requestId: string;
  image: PreparedImage;
  details: CaptionDetails;
};
export type Allowance = { remaining: number; resetAt: string };
export type GenerationResult = Allowance & {
  generationId: string;
  captions: Caption[];
};
