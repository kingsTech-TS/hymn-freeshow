import type { NextRequest } from "next/server";
import { findSong } from "@/lib/find-song";
import { visitorLimit } from "@/lib/visitor-limit";

export const maxDuration = 60;

const allowed = visitorLimit(6);

export async function GET(request: NextRequest) {
  const title = request.nextUrl.searchParams.get("title")?.trim().slice(0, 120);
  const artist = request.nextUrl.searchParams.get("artist")?.trim().slice(0, 120) ?? "";
  if (!title) return Response.json({ error: "title" }, { status: 400 });

  // A determined visitor can forge this header. The API's daily limit still holds.
  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allowed(visitor)) return Response.json({ error: "slow" }, { status: 429 });

  try {
    const answer = await findSong(title, artist);
    if (typeof answer !== "number") return Response.json(answer);
    const error = { 429: "used-up", 503: "off" }[answer] ?? "unavailable";
    return Response.json({ error }, { status: error === "unavailable" ? 502 : answer });
  } catch (error) {
    console.error("Could not search for a song:", error);
    return Response.json({ error: "unavailable" }, { status: 502 });
  }
}
