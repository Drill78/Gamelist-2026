import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { adminMutationSchema } from "@/lib/game-schema";
import { createGame, getReadableNotionError } from "@/lib/notion";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const payload = adminMutationSchema.parse(await request.json());
    const password = process.env.SITE_ADMIN_PASSWORD;

    if (!password) {
      return NextResponse.json({ error: "缺少 SITE_ADMIN_PASSWORD，后台写入已关闭。" }, { status: 500 });
    }

    if (payload.password !== password) {
      return NextResponse.json({ error: "后台密码不正确。" }, { status: 401 });
    }

    const game = await createGame(payload.game);
    revalidateAppPaths();

    return NextResponse.json({ game, message: "已写回 Notion 书库" }, { status: 201 });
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
