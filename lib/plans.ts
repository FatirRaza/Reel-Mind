export type PlanId = "free" | "premium";

export interface PlanDef {
  id: PlanId;
  name: string;
  price: string;
  maxDurationSeconds: number;
  maxVideosPerDay: number | null; // null = unlimited
  features: string[];
}

export const PLANS: Record<PlanId, PlanDef> = {
  free: {
    id: "free",
    name: "Free",
    price: "$0",
    maxDurationSeconds: 3 * 60,
    maxVideosPerDay: 3,
    features: [
      "Up to 3 minute videos",
      "3 generations per day",
      "720p exports",
      "Standard render queue",
    ],
  },
  premium: {
    id: "premium",
    name: "Premium",
    price: "$20",
    maxDurationSeconds: 40 * 60,
    maxVideosPerDay: null,
    features: [
      "Up to 40 minute videos",
      "Unlimited generations",
      "1080p exports",
      "Priority render queue",
      "Commercial usage rights",
    ],
  },
};

export function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s === 0 ? `${m} min` : `${m}m ${s}s`;
}
