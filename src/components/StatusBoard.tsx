"use client";

import { Game } from "@/lib/game-schema";
import { groupGames } from "@/lib/game-utils";

type StatusBoardProps = {
  games: Game[];
  groupBy: "status" | "rating";
  onOpen: (game: Game) => void;
};

export function StatusBoard({ games, groupBy, onOpen }: StatusBoardProps) {
  const groups = groupGames(games, groupBy);

  return (
    <div className="status-board">
      {Object.entries(groups).map(([group, groupedGames]) => (
        <section className="status-column" key={group}>
          <h3>
            {group} <span className="font-mono text-xs text-[#63716c]">({groupedGames.length})</span>
          </h3>
          <div>
            {groupedGames.map((game) => (
              <button className="status-card w-[calc(100%-0.9rem)] text-left" key={game.id} onClick={() => onOpen(game)}>
                <strong className="block text-sm">{game.title}</strong>
                <small className="text-[#64716d]">{game.types.join(" / ") || "未归类"}</small>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
