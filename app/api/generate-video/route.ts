import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PLANS } from "@/lib/plans";
import { generateVideo } from "@/lib/video-provider";

export async function POST(req: NextRequest) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const prompt: string | undefined = body?.prompt?.trim();
  const durationSeconds: number | undefined = body?.durationSeconds;

  if (!prompt || prompt.length < 5) {
    return NextResponse.json(
      { error: "Write a longer prompt — at least a few words about the scene." },
      { status: 400 }
    );
  }
  if (!durationSeconds || durationSeconds < 5) {
    return NextResponse.json({ error: "Choose a video length." }, { status: 400 });
  }

  // Load plan
  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .single();

  const planId = (profile?.plan as "free" | "premium") ?? "free";
  const plan = PLANS[planId];

  if (durationSeconds > plan.maxDurationSeconds) {
    return NextResponse.json(
      {
        error: `Your ${plan.name} plan caps videos at ${Math.round(
          plan.maxDurationSeconds / 60
        )} minutes. Upgrade to Premium for up to 40 minute renders.`,
      },
      { status: 403 }
    );
  }

  // Enforce daily quota for free plan
  if (plan.maxVideosPerDay !== null) {
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    const { count } = await supabase
      .from("videos")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", startOfDay.toISOString());

    if ((count ?? 0) >= plan.maxVideosPerDay) {
      return NextResponse.json(
        {
          error: `You've used all ${plan.maxVideosPerDay} free renders today. Upgrade to Premium for unlimited generations.`,
        },
        { status: 403 }
      );
    }
  }

  // Create the pending video row
  const { data: video, error: insertError } = await supabase
    .from("videos")
    .insert({
      user_id: user.id,
      prompt,
      duration_seconds: durationSeconds,
      status: "processing",
    })
    .select()
    .single();

  if (insertError || !video) {
    return NextResponse.json({ error: "Could not start render." }, { status: 500 });
  }

  // Render (mocked, or live if VIDEO_PROVIDER=live — see lib/video-provider.ts)
  try {
    const result = await generateVideo({ prompt, durationSeconds });

    const { data: updated } = await supabase
      .from("videos")
      .update({
        status: "completed",
        video_url: result.videoUrl,
        thumbnail_url: result.thumbnailUrl,
      })
      .eq("id", video.id)
      .select()
      .single();

    return NextResponse.json({ video: updated });
  } catch (err) {
    await supabase.from("videos").update({ status: "failed" }).eq("id", video.id);
    return NextResponse.json({ error: "Render failed. Try again." }, { status: 500 });
  }
}
