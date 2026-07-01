"use client";

import { Game } from "@/lib/game-schema";
import { formatDate } from "@/lib/game-utils";

type GameTableProps = {
  games: Game[];
  onOpen: (game: Game) => void;
};

export function GameTable({ games, onOpen }: GameTableProps) {
  return (
    <div className="xp-table-wrap">
      <table className="xp-table">
        <thead>
          <tr>
            <th>游戏名儿</th>
            <th>状态</th>
            <th>评分</th>
            <th>类型</th>
            <th>通关日期</th>
            <th>短评</th>
          </tr>
        </thead>
        <tbody>
          {games.map((game) => (
            <tr key={game.id} onClick={() => onOpen(game)}>
              <td className="font-bold">{game.title}</td>
              <td>{game.status || "未填写"}</td>
              <td>{game.rating || "未评分"}</td>
              <td>{game.types.join(" / ") || "未归类"}</td>
              <td>{formatDate(game.finishedDate)}</td>
              <td>{game.shortReview || "暂无"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
