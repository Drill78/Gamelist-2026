"use client";

import Link from "next/link";
import { Edit3, ExternalLink, X } from "lucide-react";
import { motion } from "framer-motion";
import { Game } from "@/lib/game-schema";
import { formatDate } from "@/lib/game-utils";
import { XpButton } from "@/components/XpButton";
import { XpWindow } from "@/components/XpWindow";

type GameDetailWindowProps = {
  game: Game;
  onClose: () => void;
};

export function GameDetailWindow({ game, onClose }: GameDetailWindowProps) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={`${game.title} 详情`}>
      <motion.div className="detail-window" initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
        <XpWindow
          title={`游戏档案 - ${game.title}`}
          status={`page id: ${game.pageId}`}
          actions={
            <button className="xp-window-button" onClick={onClose} aria-label="关闭详情窗口">
              <X className="h-3 w-3" aria-hidden />
            </button>
          }
        >
          <div className="grid gap-4">
            <div>
              <h2 className="text-xl font-black text-[#153d39]">{game.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#52615f]">{game.shortReview || "暂无短评。"}</p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <DetailItem label="游玩状态" value={game.status} />
              <DetailItem label="评分" value={game.rating} />
              <DetailItem label="游戏类型" value={game.types.join(" / ")} />
              <DetailItem label="用时" value={game.playtime} />
              <DetailItem label="通关日期" value={formatDate(game.finishedDate)} />
              <DetailItem label="音乐/音效" value={game.music} />
              <DetailItem label="美学/风格" value={game.aesthetics} />
              <DetailItem label="Story/叙事" value={game.story} />
              <DetailItem label="玩法/机制" value={game.gameplay} />
              <DetailItem label="乐趣！" value={game.fun} />
            </div>

            <div className="flex flex-wrap gap-2">
              <XpButton asChild>
                <a href={game.url} target="_blank" rel="noreferrer">
                  <ExternalLink className="h-4 w-4" aria-hidden />
                  打开 Notion 原页
                </a>
              </XpButton>
              <XpButton asChild variant="primary">
                <Link href={`/admin?edit=${encodeURIComponent(game.pageId)}`}>
                  <Edit3 className="h-4 w-4" aria-hidden />
                  编辑此条目
                </Link>
              </XpButton>
            </div>
          </div>
        </XpWindow>
      </motion.div>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-tile">
      <span>{label}</span>
      <strong className="mt-1 !text-base">{value || "未填写"}</strong>
    </div>
  );
}
