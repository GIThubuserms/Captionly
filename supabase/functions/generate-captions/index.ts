import { createClient } from "@supabase/supabase-js";
import { CaptionError, validateInput } from "./validation.ts";
import { generateWithGemini } from "./geminiservice.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function json(value: unknown, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS")
    return new Response("ok", { headers: cors });
  if (request.method !== "POST")
    return json({ code: "METHOD", message: "Use POST." }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: {
      headers: { Authorization: request.headers.get("Authorization") ?? "" },
    },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const {
    data: { user },
    error: authError,
  } = await userClient.auth.getUser();
  if (authError || !user)
    return json(
      { code: "UNAUTHORIZED", message: "Sign in to create captions." },
      401,
    );

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  let reservedId: string | null = null;
  let committed = false;
  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey)
      throw new CaptionError(
        "CONFIG",
        "Gemini is not configured on the server.",
        503,
      );
    if (Deno.env.get("GEMINI_FREE_TIER_CONFIRMED") !== "true") {
      throw new CaptionError(
        "FREE_TIER_REQUIRED",
        "Confirm that the Gemini project has no billing account before enabling generation.",
        503,
      );
    }
    // Reject excessive bodies before buffering them. Chunked bodies are bounded too.
    const reader = request.body?.getReader();
    if (!reader)
      throw new CaptionError("INVALID_INPUT", "Request body is required.");
    let size = 0;
    const chunks: Uint8Array[] = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 3 * 1024 * 1024) {
        await reader.cancel();
        throw new CaptionError(
          "INVALID_IMAGE",
          "The request is too large.",
          413,
        );
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    let body;
    try {
      body = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      throw new CaptionError("INVALID_INPUT", "Send a valid JSON request.");
    }
    const input = validateInput(body);
    const { data: reservation, error: reserveError } = await admin.rpc(
      "reserve_caption_generation",
      { p_request_id: input.requestId, p_user_id: user.id },
    );
    if (reserveError)
      throw new CaptionError(
        "DATABASE",
        "Could not reserve this generation. Please try again.",
        503,
      );
    if (reservation.status === "limit")
      return json(
        {
          code: "DAILY_LIMIT",
          message:
            "Your two daily generations have been used or are in progress.",
          ...reservation,
        },
        429,
      );
    if (reservation.status === "pending")
      return json(
        {
          code: "IN_PROGRESS",
          message: "This request is still running. Check again shortly.",
        },
        409,
      );
    if (reservation.status === "failed")
      return json(
        {
          code: "REQUEST_FAILED",
          message: "This request failed. Start a new generation.",
        },
        409,
      );

    if (reservation.status === "reserved") {
      reservedId = input.requestId;
      const output = await generateWithGemini(input, apiKey);
      const { error } = await admin.rpc("complete_caption_generation", {
        p_request_id: input.requestId,
        p_user_id: user.id,
        p_details: input.details,
        p_output: output,
      });
      if (error)
        throw new CaptionError(
          "SAVE_FAILED",
          "Could not save the captions. Please try again.",
          503,
        );
      committed = true;
    }
    const { data: captions, error: readError } = await userClient
      .from("captions")
      .select("*")
      .eq("generation_id", input.requestId)
      .order("position");
    if (readError || captions?.length !== 3)
      throw new CaptionError(
        "RESULT_UNAVAILABLE",
        "Captions were saved. Check this request again to recover them.",
        503,
      );
    const { data: allowance, error: allowanceError } = await userClient.rpc(
      "get_caption_allowance",
    );
    if (allowanceError)
      throw new CaptionError(
        "RESULT_UNAVAILABLE",
        "Captions were saved. Check this request again to recover them.",
        503,
      );
    return json({ generationId: input.requestId, captions, ...allowance });
  } catch (error) {
    if (reservedId && !committed) {
      await admin
        .from("caption_generations")
        .update({ status: "failed", completed_at: new Date().toISOString() })
        .eq("id", reservedId)
        .eq("user_id", user.id)
        .eq("status", "pending");
    }
    if (error instanceof CaptionError)
      return json({ code: error.code, message: error.message }, error.status);
    // Never log the request, image, API key or upstream error body.
    return json(
      {
        code: "REQUEST_ERROR",
        message:
          "Generation could not finish. Check this request before trying again.",
      },
      503,
    );
  }
});
