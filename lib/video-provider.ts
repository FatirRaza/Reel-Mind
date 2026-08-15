/**
 * Video generation provider.
 *
 * This is intentionally abstracted behind one function so you can swap the
 * mock implementation for a real text-to-video API (Luma Dream Machine,
 * Runway Gen-3, Google Veo, Pika, etc.) without touching any UI or route code.
 *
 * MOCK MODE (default): returns a royalty-free sample clip after a short
 * simulated render delay, so the whole product — auth, plan limits, billing,
 * history — works end to end with zero external API keys.
 *
 * TO GO LIVE: implement `generateWithRealProvider` below using your chosen
 * vendor's API, then flip VIDEO_PROVIDER=live in your environment variables.
 */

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
  // Simulate render time proportional to requested duration, capped so the
  // demo stays responsive.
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

/**
 * Example real-provider stub (Luma Dream Machine shown as illustration).
 * Fill in with the vendor's actual request/poll/download flow, then
 * set VIDEO_PROVIDER=live to activate it.
 */
async function generateWithRealProvider(
  input: GenerateVideoInput
): Promise<GenerateVideoResult> {
  const apiKey = process.env.VIDEO_API_KEY;
  if (!apiKey) {
    throw new Error(
      "VIDEO_API_KEY is not set. Add your provider's API key to .env.local."
    );
  }

  // --- Replace this block with your provider's real API calls ---
  // const createRes = await fetch("https://api.yourprovider.com/v1/generations", {
  //   method: "POST",
  //   headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
  //   body: JSON.stringify({ prompt: input.prompt, duration: input.durationSeconds }),
  // });
  // const { id } = await createRes.json();
  // // poll until complete, then return the final asset URLs:
  // return { videoUrl: "...", thumbnailUrl: "..." };
  // -----------------------------------------------------------

  throw new Error("Real video provider is not implemented yet — see lib/video-provider.ts");
}

export async function generateVideo(
  input: GenerateVideoInput
): Promise<GenerateVideoResult> {
  const mode = process.env.VIDEO_PROVIDER === "live" ? "live" : "mock";
  return mode === "live"
    ? generateWithRealProvider(input)
    : generateWithMockProvider(input);
}
