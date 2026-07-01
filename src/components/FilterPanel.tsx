"use client";

import { CalendarDays, RotateCcw, Search } from "lucide-react";
import type { ReactNode } from "react";
import { GameSort } from "@/lib/game-utils";
import { ratingOptions, statusOptions } from "@/lib/game-schema";
import { XpButton } from "@/components/XpButton";
import { XpWindow } from "@/components/XpWindow";

type FilterPanelProps = {
  search: string;
  setSearch: (value: string) => void;
  statuses: string[];
  setStatuses: (value: string[]) => void;
  ratings: string[];
  setRatings: (value: string[]) => void;
  types: string[];
  setTypes: (value: string[]) => void;
  availableTypes: string[];
  dateFrom: string;
  setDateFrom: (value: string) => void;
  dateTo: string;
  setDateTo: (value: string) => void;
  sort: GameSort;
  setSort: (value: GameSort) => void;
  onReset: () => void;
};

export function FilterPanel({
  search,
  setSearch,
  statuses,
  setStatuses,
  ratings,
  setRatings,
  types,
  setTypes,
  availableTypes,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  sort,
  setSort,
  onReset,
}: FilterPanelProps) {
  return (
    <XpWindow title="检索控制台" status="filter cache: local memo">
      <div className="grid gap-3">
        <label className="xp-label">
          <span className="inline-flex items-center gap-1.5">
            <Search className="h-4 w-4" aria-hidden />
            馆藏查询
          </span>
          <input className="xp-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="游戏名 / 短评 / 类型" />
        </label>

        <FilterGroup title="游玩状态">
          {statusOptions.map((status) => (
            <XpButton key={status} active={statuses.includes(status)} onClick={() => setStatuses(toggle(statuses, status))}>
              {status}
            </XpButton>
          ))}
        </FilterGroup>

        <FilterGroup title="评分">
          {ratingOptions.map((rating) => (
            <XpButton key={rating} active={ratings.includes(rating)} onClick={() => setRatings(toggle(ratings, rating))}>
              {rating}
            </XpButton>
          ))}
        </FilterGroup>

        <FilterGroup title="游戏类型">
          {availableTypes.map((type) => (
            <XpButton key={type} active={types.includes(type)} onClick={() => setTypes(toggle(types, type))}>
              {type}
            </XpButton>
          ))}
        </FilterGroup>

        <div className="grid gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-black">
            <CalendarDays className="h-4 w-4" aria-hidden />
            通关日期区间
          </span>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <input className="xp-input" type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
            <input className="xp-input" type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
          </div>
        </div>

        <label className="xp-label">
          排序
          <select className="xp-select" value={sort} onChange={(event) => setSort(event.target.value as GameSort)}>
            <option value="updated">最近更新</option>
            <option value="finishedDate">通关日期</option>
            <option value="rating">评分权重</option>
            <option value="title">游戏名</option>
          </select>
        </label>

        <XpButton onClick={onReset}>
          <RotateCcw className="h-4 w-4" aria-hidden />
          重置检索
        </XpButton>
      </div>
    </XpWindow>
  );
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-2">
      <h3 className="text-sm font-black">{title}</h3>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </section>
  );
}

function toggle(values: string[], value: string) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}
