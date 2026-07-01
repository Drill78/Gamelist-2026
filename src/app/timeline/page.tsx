import Link from "next/link";
import { XpButton } from "@/components/XpButton";
import { XpStatusBar } from "@/components/XpStatusBar";
import { XpWindow } from "@/components/XpWindow";
import { formatDate } from "@/lib/game-utils";
import { getGamesPayload } from "@/lib/get-games";

export const dynamic = "force-dynamic";

export default async function TimelinePage() {
  const payload = await getGamesPayload();
  const completed = payload.games
    .filter((game) => Boolean(game.finishedDate))
    .sort((a, b) => String(b.finishedDate).localeCompare(String(a.finishedDate)));
  const unfiled = payload.games.filter((game) => !game.finishedDate);

  return (
    <main className="xp-desktop min-h-screen p-3 sm:p-5">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4">
        <div className="xp-top-strip">
          <div>
            <p className="xp-kicker">馆藏借阅历史</p>
            <h1>2026 通关时间线</h1>
          </div>
          <nav className="flex flex-wrap gap-2">
            <XpButton asChild>
              <Link href="/">返回终端</Link>
            </XpButton>
            <XpButton asChild>
              <Link href="/admin">管理书库</Link>
            </XpButton>
          </nav>
        </div>

        {payload.warning ? (
          <XpWindow title="Notion Warning" tone="warning" status="sample data online">
            <p className="text-sm">{payload.warning}</p>
          </XpWindow>
        ) : null}

        <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <XpWindow title="借阅记录 / completed cartridges" status={`${completed.length} 条记录`}>
            <ol className="timeline-list">
              {completed.map((game) => (
                <li key={game.id}>
                  <time>{formatDate(game.finishedDate)}</time>
                  <div>
                    <strong>{game.title}</strong>
                    <p>{game.shortReview || "这一张磁盘安静地归档了。"}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="xp-pill xp-pill-green">{game.status}</span>
                      {game.rating ? <span className="xp-pill xp-pill-blue">{game.rating}</span> : null}
                      {game.types.map((type) => (
                        <span className="xp-pill" key={type}>
                          {type}
                        </span>
                      ))}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </XpWindow>

          <XpWindow title="未归档磁盘" status={`${unfiled.length} items`}>
            <div className="flex flex-col gap-2">
              {unfiled.map((game) => (
                <div className="xp-mini-row" key={game.id}>
                  <span>□</span>
                  <div>
                    <strong>{game.title}</strong>
                    <small>{game.status || "未填写状态"}</small>
                  </div>
                </div>
              ))}
            </div>
          </XpWindow>
        </div>

        <XpStatusBar
          left={`数据来源：${payload.source === "notion" ? "Notion" : "Sample"}`}
          right={`最近同步：${new Date(payload.lastSyncedAt).toLocaleString("zh-CN")}`}
        />
      </div>
    </main>
  );
}
