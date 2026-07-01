import { Game, ratingWeight } from "@/lib/game-schema";

export type GameSort = "updated" | "finishedDate" | "rating" | "title";

export type GameFilters = {
  search: string;
  statuses: string[];
  ratings: string[];
  types: string[];
  dateFrom: string;
  dateTo: string;
  sort: GameSort;
};

export function normalizeGame(game: Game): Game {
  return {
    ...game,
    ratingWeight: ratingWeight[game.rating] ?? 0,
  };
}

export function sortGames(games: Game[], sort: GameSort) {
  return [...games].sort((a, b) => {
    if (sort === "title") {
      return a.title.localeCompare(b.title, "zh-Hans-CN");
    }

    if (sort === "rating") {
      return (b.ratingWeight ?? 0) - (a.ratingWeight ?? 0) || a.title.localeCompare(b.title, "zh-Hans-CN");
    }

    if (sort === "finishedDate") {
      return dateValue(b.finishedDate) - dateValue(a.finishedDate) || a.title.localeCompare(b.title, "zh-Hans-CN");
    }

    return dateValue(b.lastEditedTime) - dateValue(a.lastEditedTime) || a.title.localeCompare(b.title, "zh-Hans-CN");
  });
}

export function filterGames(games: Game[], filters: GameFilters) {
  const query = filters.search.trim().toLowerCase();

  return sortGames(
    games.filter((game) => {
      const matchesSearch =
        query.length === 0 ||
        [game.title, game.shortReview, game.status, game.rating, game.playtime, ...game.types]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesStatus = filters.statuses.length === 0 || filters.statuses.includes(game.status);
      const matchesRating = filters.ratings.length === 0 || filters.ratings.includes(game.rating);
      const matchesType = filters.types.length === 0 || filters.types.some((type) => game.types.includes(type));
      const matchesFrom = !filters.dateFrom || (game.finishedDate ? game.finishedDate >= filters.dateFrom : false);
      const matchesTo = !filters.dateTo || (game.finishedDate ? game.finishedDate <= filters.dateTo : false);

      return matchesSearch && matchesStatus && matchesRating && matchesType && matchesFrom && matchesTo;
    }),
    filters.sort,
  );
}

export function getUniqueTypes(games: Game[]) {
  return Array.from(new Set(games.flatMap((game) => game.types))).sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));
}

export function getGameStats(games: Game[]) {
  const completed = games.filter((game) => game.status === "通关了!");
  const playing = games.filter((game) => game.status === "在玩");
  const want = games.filter((game) => game.status === "想玩" || game.status === "很他妈想玩");
  const ratingCounts = countBy(games.map((game) => game.rating).filter(Boolean));
  const topTypes = Object.entries(countBy(games.flatMap((game) => game.types)))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-Hans-CN"))
    .slice(0, 5);
  const recentCompleted = completed
    .filter((game) => Boolean(game.finishedDate))
    .sort((a, b) => dateValue(b.finishedDate) - dateValue(a.finishedDate))
    .slice(0, 4);
  const leadingRating = Object.entries(ratingCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "暂无";

  return {
    total: games.length,
    completed: completed.length,
    playing: playing.length,
    want: want.length,
    leadingRating,
    topTypes,
    recentCompleted,
  };
}

export function groupGames(games: Game[], field: "status" | "rating") {
  return games.reduce<Record<string, Game[]>>((groups, game) => {
    const key = game[field] || "未填写";
    groups[key] = groups[key] ? [...groups[key], game] : [game];
    return groups;
  }, {});
}

export function formatDate(value: string | null) {
  if (!value) {
    return "未归档";
  }

  return value;
}

function countBy(items: string[]) {
  return items.reduce<Record<string, number>>((counts, item) => {
    counts[item] = (counts[item] ?? 0) + 1;
    return counts;
  }, {});
}

function dateValue(value: string | null) {
  if (!value) {
    return 0;
  }

  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}
