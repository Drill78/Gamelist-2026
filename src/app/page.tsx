import { GameArchiveClient } from "@/components/GameArchiveClient";
import { getGamesPayload } from "@/lib/get-games";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const payload = await getGamesPayload();

  return <GameArchiveClient payload={payload} />;
}
