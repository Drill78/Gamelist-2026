"use client";

import { Plus, Save, Search, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Game,
  GameInput,
  aestheticsOptions,
  funOptions,
  gameTypeOptions,
  gameplayOptions,
  musicOptions,
  ratingOptions,
  statusOptions,
  storyOptions,
} from "@/lib/game-schema";
import { XpButton } from "@/components/XpButton";
import { XpWindow } from "@/components/XpWindow";

type AdminGameFormProps = {
  initialGames: Game[];
  initialEditId: string;
  source: "notion" | "sample";
};

const emptyInput: GameInput = {
  title: "",
  types: [],
  status: "",
  rating: "",
  shortReview: "",
  music: "",
  aesthetics: "",
  story: "",
  gameplay: "",
  fun: "",
  playtime: "",
  finishedDate: "",
};

export function AdminGameForm({ initialGames, initialEditId, source }: AdminGameFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [selectedId, setSelectedId] = useState(initialEditId);
  const selectedGame = useMemo(() => initialGames.find((game) => game.pageId === selectedId), [initialGames, selectedId]);
  const [input, setInput] = useState<GameInput>(() => (selectedGame ? inputFromGame(selectedGame) : emptyInput));
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [search, setSearch] = useState("");

  const filteredGames = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query ? initialGames.filter((game) => game.title.toLowerCase().includes(query)) : initialGames;
  }, [initialGames, search]);

  function selectGame(pageId: string) {
    setSelectedId(pageId);
    const game = initialGames.find((item) => item.pageId === pageId);
    setInput(game ? inputFromGame(game) : emptyInput);
    setError("");
  }

  function startCreate() {
    setSelectedId("");
    setInput(emptyInput);
    setError("");
  }

  async function submit() {
    setPending(true);
    setError("");
    setToast("");

    try {
      const endpoint = selectedId ? `/api/games/${encodeURIComponent(selectedId)}` : "/api/games/create";
      const response = await fetch(endpoint, {
        method: selectedId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password, game: input }),
      });
      const result = (await response.json()) as { error?: string; message?: string };

      if (!response.ok) {
        throw new Error(result.error ?? "写回失败");
      }

      setToast(result.message ?? "已写回 Notion 书库");
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "写回失败");
    } finally {
      setPending(false);
    }
  }

  if (!unlocked) {
    return (
      <XpWindow title="后台密码 / admin.exe" status={source === "notion" ? "Notion write routes ready" : "sample mode: write routes need env"}>
        <div className="grid max-w-xl gap-3">
          <label className="xp-label">
            SITE_ADMIN_PASSWORD
            <input
              className="xp-input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && password) {
                  setUnlocked(true);
                }
              }}
            />
          </label>
          <XpButton disabled={!password} onClick={() => setUnlocked(true)} variant="primary">
            <ShieldCheck className="h-4 w-4" aria-hidden />
            进入管理
          </XpButton>
        </div>
      </XpWindow>
    );
  }

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[330px_1fr]">
        <XpWindow title="馆藏目录" status={`${initialGames.length} rows`}>
          <div className="grid gap-3">
            <label className="xp-label">
              <span className="inline-flex items-center gap-1.5">
                <Search className="h-4 w-4" aria-hidden />
                查找条目
              </span>
              <input className="xp-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="输入游戏名" />
            </label>
            <XpButton onClick={startCreate} variant="primary">
              <Plus className="h-4 w-4" aria-hidden />
              新增游戏
            </XpButton>
            <div className="grid max-h-[34rem] gap-2 overflow-auto pr-1">
              {filteredGames.map((game) => (
                <button
                  className={`xp-mini-row text-left ${selectedId === game.pageId ? "outline outline-2 outline-[#238d86]" : ""}`}
                  key={game.pageId}
                  onClick={() => selectGame(game.pageId)}
                >
                  <span aria-hidden>□</span>
                  <div>
                    <strong>{game.title}</strong>
                    <small>{game.status || "未填写"} / {game.rating || "未评分"}</small>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </XpWindow>

        <XpWindow title={selectedId ? "编辑已有游戏" : "新增游戏"} status={pending ? "writing to Notion..." : "ready"}>
          <div className="grid gap-4">
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="游戏名儿">
                <input className="xp-input" value={input.title} onChange={(event) => updateInput("title", event.target.value)} />
              </Field>
              <Field label="用时">
                <input className="xp-input" value={input.playtime} onChange={(event) => updateInput("playtime", event.target.value)} />
              </Field>
              <Field label="游玩状态">
                <select className="xp-select" value={input.status} onChange={(event) => updateInput("status", event.target.value)}>
                  <option value="">未填写</option>
                  {statusOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </Field>
              <Field label="评分">
                <select className="xp-select" value={input.rating} onChange={(event) => updateInput("rating", event.target.value)}>
                  <option value="">未填写</option>
                  {ratingOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </Field>
              <Field label="通关日期">
                <input className="xp-input" type="date" value={input.finishedDate} onChange={(event) => updateInput("finishedDate", event.target.value)} />
              </Field>
              <Field label="音乐/音效">
                <Select value={input.music} options={musicOptions} onChange={(value) => updateInput("music", value)} />
              </Field>
              <Field label="美学/风格">
                <Select value={input.aesthetics} options={aestheticsOptions} onChange={(value) => updateInput("aesthetics", value)} />
              </Field>
              <Field label="Story/叙事">
                <Select value={input.story} options={storyOptions} onChange={(value) => updateInput("story", value)} />
              </Field>
              <Field label="玩法/机制">
                <Select value={input.gameplay} options={gameplayOptions} onChange={(value) => updateInput("gameplay", value)} />
              </Field>
              <Field label="乐趣！">
                <Select value={input.fun} options={funOptions} onChange={(value) => updateInput("fun", value)} />
              </Field>
            </div>

            <Field label="游戏类型">
              <div className="flex flex-wrap gap-1.5">
                {gameTypeOptions.map((type) => (
                  <XpButton key={type} active={input.types.includes(type)} onClick={() => updateInput("types", toggle(input.types, type))}>
                    {type}
                  </XpButton>
                ))}
              </div>
            </Field>

            <Field label="快速状态">
              <div className="flex flex-wrap gap-1.5">
                {statusOptions.map((status) => (
                  <XpButton key={status} active={input.status === status} onClick={() => updateInput("status", status)}>
                    {status}
                  </XpButton>
                ))}
              </div>
            </Field>

            <Field label="短评">
              <textarea className="xp-textarea" value={input.shortReview} onChange={(event) => updateInput("shortReview", event.target.value)} />
            </Field>

            {error ? <div className="rounded-md border border-[#aa614f] bg-[#fff0dc] p-3 text-sm font-bold text-[#71382f]">{error}</div> : null}

            <div className="flex flex-wrap gap-2">
              <XpButton disabled={pending || !input.title} onClick={submit} variant="primary">
                <Save className="h-4 w-4" aria-hidden />
                {pending ? "提交中..." : "写回 Notion"}
              </XpButton>
              <XpButton onClick={startCreate}>清空为新增</XpButton>
            </div>
          </div>
        </XpWindow>
      </div>
      {toast ? <div className="toast-xp">{toast}</div> : null}
    </>
  );

  function updateInput<Key extends keyof GameInput>(key: Key, value: GameInput[Key]) {
    setInput((current) => ({ ...current, [key]: value }));
  }
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="xp-label">
      <span>{label}</span>
      {children}
    </div>
  );
}

function Select({ value, options, onChange }: { value: string; options: readonly string[]; onChange: (value: string) => void }) {
  return (
    <select className="xp-select" value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">未填写</option>
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  );
}

function inputFromGame(game: Game): GameInput {
  return {
    title: game.title,
    types: game.types,
    status: game.status,
    rating: game.rating,
    shortReview: game.shortReview,
    music: game.music,
    aesthetics: game.aesthetics,
    story: game.story,
    gameplay: game.gameplay,
    fun: game.fun,
    playtime: game.playtime,
    finishedDate: game.finishedDate ?? "",
  };
}

function toggle(values: string[], value: string) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}
