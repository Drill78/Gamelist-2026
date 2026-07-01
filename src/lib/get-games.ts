import "server-only";

import { GamesPayload } from "@/lib/game-schema";
import { getReadableNotionError, hasNotionConfig, queryGames } from "@/lib/notion";
import { sampleGames } from "@/lib/sample-games";

export async function getGamesPayload(): Promise<GamesPayload> {
  const lastSyncedAt = new Date().toISOString();

  if (!hasNotionConfig()) {
    return {
      games: sampleGames,
      source: "sample",
      warning: "缺少 NOTION_API_KEY 或 NOTION_DATA_SOURCE_ID，当前展示 sample data。",
      lastSyncedAt,
    };
  }

  try {
    const games = await queryGames();

    return {
      games,
      source: "notion",
      warning: null,
      lastSyncedAt,
    };
  } catch (error) {
    return {
      games: sampleGames,
      source: "sample",
      warning: getReadableNotionError(error),
      lastSyncedAt,
    };
  }
}
