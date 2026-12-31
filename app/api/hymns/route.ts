import { connection } from "next/server";
import { fetchHymns } from "@/lib/fetch-hymns";

export const maxDuration = 60;

export async function GET() {
  // Read the API when someone asks, so that building the site does not need it.
  await connection();
  try {
    return Response.json(await fetchHymns(), {
      headers: { "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch (error) {
    console.error("Could not load the hymns:", error);
    return Response.json({ error: "unavailable" }, { status: 502 });
  }
}
