import { XpWindow } from "@/components/XpWindow";

export default function Loading() {
  return (
    <main className="xp-desktop min-h-screen p-4">
      <XpWindow title="Library Terminal" status="Indexing Notion shelves...">
        <div className="font-mono text-sm text-[#26413d]">Loading Game Archive...</div>
      </XpWindow>
    </main>
  );
}
