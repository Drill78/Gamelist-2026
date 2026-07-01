"use client";

import Link from "next/link";
import { Kanban, Layers3, LayoutGrid, Table2 } from "lucide-react";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { BootScreen } from "@/components/BootScreen";
import { FilterPanel } from "@/components/FilterPanel";
import { GameCard } from "@/components/GameCard";
import { GameDetailWindow } from "@/components/GameDetailWindow";
import { GameTable } from "@/components/GameTable";
import { StatsPanel } from "@/components/StatsPanel";
import { StatusBoard } from "@/components/StatusBoard";
import { XpButton } from "@/components/XpButton";
import { XpStatusBar } from "@/components/XpStatusBar";
import { XpWindow } from "@/components/XpWindow";
import { Game, GamesPayload } from "@/lib/game-schema";
import { GameSort, filterGames, getUniqueTypes } from "@/lib/game-utils";

type ViewMode = "cards" | "table" | "status" | "rating";

type GameArchiveClientProps = {
  payload: GamesPayload;
};

export function GameArchiveClient({ payload }: GameArchiveClientProps) {
  const [search, setSearch] = useState("");
  const [statuses, setStatuses] = useState<string[]>([]);
  const [ratings, setRatings] = useState<string[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sort, setSort] = useState<GameSort>("updated");
  const [view, setView] = useState<ViewMode>("cards");
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  const availableTypes = useMemo(() => getUniqueTypes(payload.games), [payload.games]);
  const filteredGames = useMemo(
    () =>
      filterGames(payload.games, {
        search,
        statuses,
        ratings,
        types,
        dateFrom,
        dateTo,
        sort,
      }),
    [dateFrom, dateTo, payload.games, ratings, search, sort, statuses, types],
  );

  function resetFilters() {
    setSearch("");
    setStatuses([]);
    setRatings([]);
    setTypes([]);
    setDateFrom("");
    setDateTo("");
    setSort("updated");
  }

  return (
    <main className="xp-desktop min-h-screen p-3 sm:p-5">
      <BootScreen />
      <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
        <div className="xp-top-strip">
          <div>
            <p className="xp-kicker">Library Terminal</p>
            <h1>{process.env.NEXT_PUBLIC_SITE_TITLE ?? "游戏清单2026"} - Library Terminal</h1>
          </div>
          <nav className="flex flex-wrap gap-2">
            <XpButton asChild>
              <Link href="/timeline">时间线</Link>
            </XpButton>
            <XpButton asChild>
              <Link href="/admin">管理</Link>
            </XpButton>
            <XpButton asChild>
              <Link href="/about">关于</Link>
            </XpButton>
          </nav>
        </div>

        {payload.warning ? (
          <XpWindow title="Notion Warning" tone="warning" status="sample visual mode">
            <p className="text-sm leading-6">{payload.warning}</p>
          </XpWindow>
        ) : null}

        <div className="archive-grid">
          <FilterPanel
            search={search}
            setSearch={setSearch}
            statuses={statuses}
            setStatuses={setStatuses}
            ratings={ratings}
            setRatings={setRatings}
            types={types}
            setTypes={setTypes}
            availableTypes={availableTypes}
            dateFrom={dateFrom}
            setDateFrom={setDateFrom}
            dateTo={dateTo}
            setDateTo={setDateTo}
            sort={sort}
            setSort={setSort}
            onReset={resetFilters}
          />

          <XpWindow
            title="检索结果 / Game Archive"
            status={`${filteredGames.length} / ${payload.games.length} items`}
            actions={
              <div className="hidden gap-1 sm:flex">
                <ViewButton icon={<LayoutGrid className="h-4 w-4" />} label="卡片" mode="cards" view={view} setView={setView} />
                <ViewButton icon={<Table2 className="h-4 w-4" />} label="表格" mode="table" view={view} setView={setView} />
                <ViewButton icon={<Kanban className="h-4 w-4" />} label="看板" mode="status" view={view} setView={setView} />
                <ViewButton icon={<Layers3 className="h-4 w-4" />} label="分层" mode="rating" view={view} setView={setView} />
              </div>
            }
          >
            <div className="mb-3 flex flex-wrap gap-1 sm:hidden">
              <ViewButton icon={<LayoutGrid className="h-4 w-4" />} label="卡片" mode="cards" view={view} setView={setView} />
              <ViewButton icon={<Table2 className="h-4 w-4" />} label="表格" mode="table" view={view} setView={setView} />
              <ViewButton icon={<Kanban className="h-4 w-4" />} label="看板" mode="status" view={view} setView={setView} />
              <ViewButton icon={<Layers3 className="h-4 w-4" />} label="分层" mode="rating" view={view} setView={setView} />
            </div>

            {view === "cards" ? (
              <div className="game-card-grid">
                {filteredGames.map((game) => (
                  <GameCard game={game} key={game.id} onOpen={setSelectedGame} />
                ))}
              </div>
            ) : null}

            {view === "table" ? <GameTable games={filteredGames} onOpen={setSelectedGame} /> : null}
            {view === "status" ? <StatusBoard games={filteredGames} groupBy="status" onOpen={setSelectedGame} /> : null}
            {view === "rating" ? <StatusBoard games={filteredGames} groupBy="rating" onOpen={setSelectedGame} /> : null}

            {filteredGames.length === 0 ? (
              <div className="rounded-md border border-[#9aa59f] bg-[#fffdf5] p-4 text-sm text-[#5b6864]">没有找到符合条件的馆藏条目。</div>
            ) : null}
          </XpWindow>

          <StatsPanel games={filteredGames} payload={payload} />
        </div>

        <XpStatusBar
          left={`当前筛选：${filteredGames.length} 条 | 数据来源：${payload.source === "notion" ? "Notion" : "Sample"}`}
          right={`最近同步：${new Date(payload.lastSyncedAt).toLocaleString("zh-CN")}`}
        />
      </div>

      {selectedGame ? <GameDetailWindow game={selectedGame} onClose={() => setSelectedGame(null)} /> : null}
    </main>
  );
}

function ViewButton({
  icon,
  label,
  mode,
  view,
  setView,
}: {
  icon: ReactNode;
  label: string;
  mode: ViewMode;
  view: ViewMode;
  setView: (mode: ViewMode) => void;
}) {
  return (
    <XpButton active={view === mode} className="min-h-[1.65rem] px-2 text-xs" onClick={() => setView(mode)}>
      {icon}
      {label}
    </XpButton>
  );
}
