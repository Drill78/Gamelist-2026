"use client";

import { Game } from "@/lib/game-schema";
import { formatDate } from "@/lib/game-utils";

type GameCardProps = {
  game: Game;
  onOpen: (game: Game) => void;
};

export function GameCard({ game, onOpen }: GameCardProps) {
  return (
    <button className="game-card" onClick={() => onOpen(game)}>
      <div>
        <div className="game-card-title">
          <span aria-hidden>{iconForGame(game)}</span>
          <span>{game.title}</span>
        </div>
        <p>{game.shortReview || "这张磁盘还没有短评。"}</p>
      </div>
      <div className="grid gap-2">
        <div className="flex flex-wrap gap-1.5">
          {game.status ? <span className="xp-pill xp-pill-green">{game.status}</span> : null}
          {game.rating ? <span className="xp-pill xp-pill-gold">{game.rating}</span> : null}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {game.types.slice(0, 4).map((type) => (
            <span className="xp-pill xp-pill-blue" key={type}>
              {type}
            </span>
          ))}
        </div>
        <small className="font-mono text-xs text-[#60706b]">通关日期：{formatDate(game.finishedDate)}</small>
      </div>
    </button>
  );
}

function iconForGame(game: Game) {
  if (game.status === "通关了!") {
    return "💿";
  }

  if (game.types.includes("联机")) {
    return "🖧";
  }

  if (game.types.includes("二次元ppt")) {
    return "□";
  }

  return "🕹️";
}
