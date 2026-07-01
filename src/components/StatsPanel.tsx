import { Game, GamesPayload } from "@/lib/game-schema";
import { getGameStats } from "@/lib/game-utils";
import { XpWindow } from "@/components/XpWindow";

type StatsPanelProps = {
  games: Game[];
  payload: GamesPayload;
};

export function StatsPanel({ games, payload }: StatsPanelProps) {
  const stats = getGameStats(games);

  return (
    <XpWindow title="统计软盘 / System Status" status={payload.source === "notion" ? "Notion connected" : "sample mode"}>
      <div className="grid gap-3">
        <div className="stats-list">
          <div className="stat-tile">
            <strong>{stats.total}</strong>
            <span>总游戏数</span>
          </div>
          <div className="stat-tile">
            <strong>{stats.completed}</strong>
            <span>通关数</span>
          </div>
          <div className="stat-tile">
            <strong>{stats.playing}</strong>
            <span>在玩数</span>
          </div>
          <div className="stat-tile">
            <strong>{stats.want}</strong>
            <span>想玩数</span>
          </div>
        </div>

        <section>
          <h3 className="mb-2 text-sm font-black">评分倾向</h3>
          <span className="xp-pill xp-pill-gold">{stats.leadingRating}</span>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-black">类型 Top 5</h3>
          <div className="grid gap-1.5">
            {stats.topTypes.map(([type, count]) => (
              <div className="flex items-center justify-between gap-2 text-sm" key={type}>
                <span>{type}</span>
                <span className="font-mono">{count}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-black">最近通关</h3>
          <div className="grid gap-2">
            {stats.recentCompleted.length > 0 ? (
              stats.recentCompleted.map((game) => (
                <div className="xp-mini-row" key={game.id}>
                  <span aria-hidden>💿</span>
                  <div>
                    <strong>{game.title}</strong>
                    <small>{game.finishedDate}</small>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#60706b]">还没有通关日期记录。</p>
            )}
          </div>
        </section>
      </div>
    </XpWindow>
  );
}
