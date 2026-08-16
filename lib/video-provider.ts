/**
 * Video generation provider.
 *
 * MOCK MODE (default): returns a royalty-free sample clip after a short
 * simulated render delay — works with zero external API keys.
 *
 * LIVE MODE: calls Hugging Face's Inference API using an open text-to-video
 * model. This is a genuinely free way to generate real (if slower, lower
 * quality) AI video — no credit card required to start. Hugging Face
 * returns the raw video file rather than a link, so the result is uploaded
 * to Supabase Storage and a public URL is returned instead.
 *
 * Notes on the free Hugging Face route, so expectations are set correctly:
 *  - Free-tier requests can queue for anywhere from ~10 seconds to a few
 *    minutes, especially the first call after the model has been idle.
 *  - Output quality/length is well below paid providers like Veo or Runway.
 *  - If you outgrow this, swap the vendor call in
 *    generateWithRealProvider — nothing else in the app needs to change.
 */

import { createAdminClient } from "@/lib/supabase/server";

export interface GenerateVideoInput {
  prompt: string;
  durationSeconds: number;
}

export interface GenerateVideoResult {
  videoUrl: string;
  thumbnailUrl: string;
}

const SAMPLE_CLIPS = [
  "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
];

async function generateWithMockProvider(
  input: GenerateVideoInput
): Promise<GenerateVideoResult> {
  const delayMs = Math.min(4000, 800 + input.durationSeconds * 15);
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  const clip = SAMPLE_CLIPS[Math.floor(Math.random() * SAMPLE_CLIPS.length)];
  return {
    videoUrl: clip,
    thumbnailUrl: `https://picsum.photos/seed/${encodeURIComponent(
      input.prompt.slice(0, 24)
    )}/640/360`,
  };
}

// Hugging Face's serverless Inference API for a small, freely-hosted
// text-to-video model. Swap this model id if you find one you prefer.
const HF_MODEL = "damo-vilab/text-to-video-ms-1.7b";
const HF_URL = `https://api-inference.huggingface.co/models/${HF_MODEL}`;

async function generateWithRealProvider(
  input: GenerateVideoInput
): Promise<GenerateVideoResult> {
  const apiKey = process.env.VIDEO_API_KEY;
  if (!apiKey) {
    throw new Error("VIDEO_API_KEY is not set. Add your Hugging Face token to Vercel.");
  }

  // Hugging Face's free model only understands a short scene description,
  // not a target duration — the duration picker still enforces plan limits,
  // it just doesn't change this particular model's output length.
  let response = await fetch(HF_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ inputs: input.prompt }),
  });

  // Free-tier models "cold start" — HF returns 503 with an estimated load
  // time while it spins the model up. Wait and retry a few times.
  let attempts = 0;
  while (response.status === 503 && attempts < 6) {
    const body = await response.json().catch(() => ({}));
    const waitSeconds = Math.min(body?.estimated_time ?? 15, 30);
    await new Promise((resolve) => setTimeout(resolve, waitSeconds * 1000));
    response = await fetch(HF_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: input.prompt }),
    });
    attempts++;
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Hugging Face request failed (${response.status}): ${errText.slice(0, 200)}`);
  }

  const contentType = response.headers.get("content-type") ?? "video/mp4";
  const arrayBuffer = await response.arrayBuffer();

  // Upload the returned video into Supabase Storage so we have a stable,
  // shareable URL to save on the video row (Hugging Face doesn't host it
  // for you).
  const supabase = createAdminClient();
  const fileName = `${crypto.randomUUID()}.mp4`;

  const { error: uploadError } = await supabase.storage
    .from("videos")
    .upload(fileName, Buffer.from(arrayBuffer), {
      contentType,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Could not store generated video: ${uploadError.message}`);
  }

  const { data: publicUrlData } = supabase.storage.from("videos").getPublicUrl(fileName);

  return {
    videoUrl: publicUrlData.publicUrl,
    thumbnailUrl: `https://picsum.photos/seed/${encodeURIComponent(
      input.prompt.slice(0, 24)
    )}/640/360`,
  };
}

export async function generateVideo(
  input: GenerateVideoInput
): Promise<GenerateVideoResult> {
  const mode = process.env.VIDEO_PROVIDER === "live" ? "live" : "mock";
  return mode === "live"
    ? generateWithRealProvider(input)
    : generateWithMockProvider(input);
}
