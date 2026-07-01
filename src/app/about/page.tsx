import Link from "next/link";
import { BookOpenCheck, Computer, DatabaseZap } from "lucide-react";
import { XpButton } from "@/components/XpButton";
import { XpStatusBar } from "@/components/XpStatusBar";
import { XpWindow } from "@/components/XpWindow";

export default function AboutPage() {
  return (
    <main className="xp-desktop min-h-screen p-3 sm:p-5">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <div className="xp-top-strip">
          <div>
            <p className="xp-kicker">系统说明</p>
            <h1>个人游戏档案检索终端</h1>
          </div>
          <nav className="flex flex-wrap gap-2">
            <XpButton asChild>
              <Link href="/">返回终端</Link>
            </XpButton>
            <XpButton asChild>
              <Link href="/timeline">时间线</Link>
            </XpButton>
          </nav>
        </div>

        <XpWindow title="README.TXT" status="read only">
          <div className="prose-xp">
            <p>欢迎使用 2026 年游戏馆藏查询系统。本终端记录游玩状态、短评、风格偏好与那些突然上头的夜晚。</p>
            <p>
              它不是排行榜，也不是商业化推荐页。更像一台放在旧图书馆角落的查询电脑：有点慢热，有点塑料边框，但是每一条记录都认真归档。
            </p>
          </div>
        </XpWindow>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: Computer, title: "XP 终端", text: "蓝绿色标题栏、浅灰背景、低饱和按钮和轻微扫描线。" },
            { icon: DatabaseZap, title: "Notion 数据源", text: "读取同一个 Notion data source；新增和编辑也写回原书库。" },
            { icon: BookOpenCheck, title: "个人档案", text: "按状态、评分、类型和通关日期整理 2026 的游戏痕迹。" },
          ].map((item) => (
            <XpWindow key={item.title} title={item.title} status="module ready">
              <item.icon className="mb-3 h-6 w-6 text-[#276f6a]" aria-hidden />
              <h2 className="text-base font-bold text-[#203c39]">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#42524f]">{item.text}</p>
            </XpWindow>
          ))}
        </div>

        <XpStatusBar left="Game Archive Terminal v2026" right="source: Notion / local sample fallback" />
      </div>
    </main>
  );
}
