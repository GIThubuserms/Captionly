import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "../../utils/supabase";
import type {
  Allowance,
  Caption,
  GenerationInput,
  GenerationResult,
} from "../../types/caption";

export class CaptionServiceError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

export async function generateCaptions(
  input: GenerationInput,
  signal: AbortSignal,
): Promise<GenerationResult> {
  const { data, error } = await supabase.functions.invoke("generate-captions", {
    body: input,
    signal,
    timeout: 65_000,
  });

  if (error) {
    if (error instanceof FunctionsHttpError) {
      let body;
      try {
        body = await error.context.json();
      } catch {
        /* Use the safe fallback below. */
      }
      throw new CaptionServiceError(
        body?.code ?? "SERVER_ERROR",
        body?.message ??
          "Generation is unavailable. Check the deployed function.",
      );
    }
    throw new CaptionServiceError(
      "NETWORK",
      "Could not reach generation. Check your connection and try again.",
    );
  }
  return data as GenerationResult;
}

export async function getCaptions(): Promise<Caption[]> {
  const { data, error } = await supabase
    .from("captions")
    .select("*")
    .order("created_at", { ascending: false })
    .order("position");
  if (error) throw new Error("Could not load your captions. Please retry.");
  return data as Caption[];
}

export async function getAllowance(): Promise<Allowance> {
  const { data, error } = await supabase.rpc("get_caption_allowance");
  if (error)
    throw new Error(
      "Could not load your daily allowance. Check that the latest migration is applied.",
    );
  return data as Allowance;
}

export async function getGeneration(id: string) {
  const { data, error } = await supabase
    .from("caption_generations")
    .select("status,created_at")
    .eq("id", id)
    .maybeSingle();
  if (error)
    throw new Error(
      "Could not check the previous generation. Try again before starting another.",
    );
  if (!data) return null;
  if (data.status === "succeeded") {
    const { data: captions, error: readError } = await supabase
      .from("captions")
      .select("*")
      .eq("generation_id", id)
      .order("position");
    if (readError || captions?.length !== 3)
      throw new Error("Could not recover the saved captions. Please retry.");
    return {
      status: "succeeded" as const,
      result: {
        generationId: id,
        captions: captions as Caption[],
        ...(await getAllowance()),
      },
    };
  }
  const expired = Date.now() - new Date(data.created_at).getTime() > 120_000;
  return {
    status:
      data.status === "failed" || expired
        ? ("failed" as const)
        : ("pending" as const),
  };
}

export async function updateCaption(
  id: string,
  text: string,
): Promise<Caption> {
  if (!text.trim()) throw new Error("Caption cannot be empty.");
  const { data, error } = await supabase
    .from("captions")
    .update({ text: text.trim() })
    .eq("id", id)
    .select()
    .single();
  if (error)
    throw new Error(
      "Could not save this caption. Your changes are still here; please retry.",
    );
  return data as Caption;
}

export async function updateFavorite(
  id: string,
  favorite: boolean,
): Promise<Caption> {
  const { data, error } = await supabase
    .from("captions")
    .update({ favorite })
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error("Could not update your favorite. Please retry.");
  return data as Caption;
}
