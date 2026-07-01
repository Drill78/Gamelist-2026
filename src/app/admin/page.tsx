import Link from "next/link";
import { AdminGameForm } from "@/components/AdminGameForm";
import { XpButton } from "@/components/XpButton";
import { XpWindow } from "@/components/XpWindow";
import { getGamesPayload } from "@/lib/get-games";

export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const [{ edit }, payload] = await Promise.all([searchParams, getGamesPayload()]);

  return (
    <main className="xp-desktop min-h-screen p-3 sm:p-5">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4">
        <div className="xp-top-strip">
          <div>
            <p className="xp-kicker">管理员控制台</p>
            <h1>Notion 书库维护</h1>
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

        {payload.warning ? (
          <XpWindow title="Notion Warning" tone="warning" status="write disabled until env is ready">
            <p className="text-sm">{payload.warning}</p>
          </XpWindow>
        ) : null}

        <AdminGameForm initialGames={payload.games} initialEditId={edit ?? ""} source={payload.source} />
      </div>
    </main>
  );
}
