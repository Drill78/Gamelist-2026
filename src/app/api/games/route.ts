import { NextRequest, NextResponse } from "next/server";
import { GameSort, filterGames } from "@/lib/game-utils";
import { getGamesPayload } from "@/lib/get-games";

export const dynamic = "force-dynamic";

const validSorts = new Set<GameSort>(["updated", "finishedDate", "rating", "title"]);

export async function GET(request: NextRequest) {
  const payload = await getGamesPayload();
  const searchParams = request.nextUrl.searchParams;
  const sort = searchParams.get("sort") ?? "updated";

  const games = filterGames(payload.games, {
    search: searchParams.get("search") ?? "",
    statuses: searchParams.getAll("status"),
    ratings: searchParams.getAll("rating"),
    types: searchParams.getAll("type"),
    dateFrom: searchParams.get("from") ?? "",
    dateTo: searchParams.get("to") ?? "",
    sort: validSorts.has(sort as GameSort) ? (sort as GameSort) : "updated",
  });

  return NextResponse.json(
    {
      ...payload,
      games,
    },
    {
      headers: {
        "Cache-Control": "s-maxage=60, stale-while-revalidate=300",
      },
    },
  );
}
