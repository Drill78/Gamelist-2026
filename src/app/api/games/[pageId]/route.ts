import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { adminMutationSchema } from "@/lib/game-schema";
import { getReadableNotionError, updateGame } from "@/lib/notion";

export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest, context: { params: Promise<{ pageId: string }> }) {
  try {
    const [{ pageId }, payload] = await Promise.all([context.params, request.json().then((body) => adminMutationSchema.parse(body))]);
    const password = process.env.SITE_ADMIN_PASSWORD;

    if (!password) {
      return NextResponse.json({ error: "缺少 SITE_ADMIN_PASSWORD，后台写入已关闭。" }, { status: 500 });
    }

    if (payload.password !== password) {
      return NextResponse.json({ error: "后台密码不正确。" }, { status: 401 });
    }

    const game = await updateGame(pageId, payload.game);
    revalidateAppPaths();

    return NextResponse.json({ game, message: "已写回 Notion 书库" });
  } catch (error) {
    return errorResponse(error);
  }
}

function revalidateAppPaths() {
  revalidatePath("/");
  revalidatePath("/timeline");
  revalidatePath("/admin");
  revalidatePath("/api/games");
}

function errorResponse(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json({ error: error.issues[0]?.message ?? "表单内容不完整。" }, { status: 400 });
  }

  return NextResponse.json({ error: getReadableNotionError(error) }, { status: 500 });
}
