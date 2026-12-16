import { NextRequest, NextResponse } from "next/server";
import { runSearch } from "@/lib/search-run";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") || "";
  const rawLimit = Number(request.nextUrl.searchParams.get("limit") || "50");
  const limit = Math.min(50, Math.max(1, Number.isFinite(rawLimit) ? rawLimit : 50));
  const results = await runSearch(query, limit);
  return NextResponse.json({ query, results });
}
