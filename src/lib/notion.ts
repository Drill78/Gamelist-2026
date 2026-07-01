import "server-only";

import { Client } from "@notionhq/client";
import { Game, GameInput, NOTION_VERSION, gameInputSchema, notionPropertyNames, ratingWeight } from "@/lib/game-schema";

type NotionPage = {
  object?: string;
  id: string;
  url?: string;
  created_time?: string;
  last_edited_time?: string;
  properties?: Record<string, NotionProperty>;
};

type NotionProperty = {
  type?: string;
  title?: Array<{ plain_text?: string; text?: { content?: string } }>;
  rich_text?: Array<{ plain_text?: string; text?: { content?: string } }>;
  text?: Array<{ plain_text?: string; text?: { content?: string } }>;
  select?: { name?: string } | null;
  multi_select?: Array<{ name?: string }>;
  date?: { start?: string | null } | null;
};

type QueryResponse = {
  results: NotionPage[];
  has_more: boolean;
  next_cursor: string | null;
};

type NotionSdk = {
  dataSources?: {
    query: (args: Record<string, unknown>) => Promise<QueryResponse>;
  };
  request?: <T>(args: { path: string; method: "post" | "patch"; body?: Record<string, unknown> }) => Promise<T>;
  pages: {
    create: (args: Record<string, unknown>) => Promise<NotionPage>;
    update: (args: Record<string, unknown>) => Promise<NotionPage>;
  };
};

let notionClient: Client | null = null;

export class MissingNotionConfigError extends Error {
  constructor() {
    super("缺少 NOTION_API_KEY 或 NOTION_DATA_SOURCE_ID，已切换到 sample data。");
    this.name = "MissingNotionConfigError";
  }
}

export function hasNotionConfig() {
  return Boolean(process.env.NOTION_API_KEY && process.env.NOTION_DATA_SOURCE_ID);
}

function getDataSourceId() {
  const dataSourceId = process.env.NOTION_DATA_SOURCE_ID;

  if (!process.env.NOTION_API_KEY || !dataSourceId) {
    throw new MissingNotionConfigError();
  }

  return dataSourceId;
}

function getNotionClient() {
  if (!process.env.NOTION_API_KEY) {
    throw new MissingNotionConfigError();
  }

  if (!notionClient) {
    notionClient = new Client({
      auth: process.env.NOTION_API_KEY,
      notionVersion: NOTION_VERSION,
    });
  }

  return notionClient as unknown as NotionSdk;
}

export async function queryGames(): Promise<Game[]> {
  const dataSourceId = getDataSourceId();
  const results: NotionPage[] = [];
  let cursor: string | null = null;

  do {
    const response = await withRetry(() =>
      queryDataSource(dataSourceId, {
        page_size: 100,
        ...(cursor ? { start_cursor: cursor } : {}),
      }),
    );

    results.push(...response.results.filter((result) => result.object === "page" || result.properties));
    cursor = response.has_more ? response.next_cursor : null;
  } while (cursor);

  return results.map(parseNotionPageToGame);
}

export async function createGame(input: GameInput) {
  const dataSourceId = getDataSourceId();
  const game = gameInputSchema.parse(input);
  const notion = getNotionClient();

  const page = await withRetry(() =>
    notion.pages.create({
      parent: {
        type: "data_source_id",
        data_source_id: dataSourceId,
      },
      properties: buildNotionPropertiesFromInput(game),
    }),
  );

  return parseNotionPageToGame(page);
}

export async function updateGame(pageId: string, input: GameInput) {
  const game = gameInputSchema.parse(input);
  const notion = getNotionClient();

  const page = await withRetry(() =>
    notion.pages.update({
      page_id: pageId,
      properties: buildNotionPropertiesFromInput(game),
    }),
  );

  return parseNotionPageToGame(page);
}

export function parseNotionPageToGame(page: NotionPage): Game {
  const properties = page.properties ?? {};
  const rating = selectValue(properties[notionPropertyNames.rating]);

  return {
    id: page.id,
    pageId: page.id,
    url: page.url ?? `https://www.notion.so/${page.id.replaceAll("-", "")}`,
    title: textValue(properties[notionPropertyNames.title]) || "未命名游戏",
    types: multiSelectValue(properties[notionPropertyNames.types]),
    status: selectValue(properties[notionPropertyNames.status]),
    rating,
    shortReview: textValue(properties[notionPropertyNames.shortReview]),
    music: selectValue(properties[notionPropertyNames.music]),
    aesthetics: selectValue(properties[notionPropertyNames.aesthetics]),
    story: selectValue(properties[notionPropertyNames.story]),
    gameplay: selectValue(properties[notionPropertyNames.gameplay]),
    fun: selectValue(properties[notionPropertyNames.fun]),
    playtime: textValue(properties[notionPropertyNames.playtime]),
    finishedDate: dateValue(properties[notionPropertyNames.finishedDate]),
    createdTime: page.created_time ?? null,
    lastEditedTime: page.last_edited_time ?? null,
    ratingWeight: ratingWeight[rating] ?? 0,
  };
}

export function buildNotionPropertiesFromInput(input: GameInput) {
  const properties: Record<string, unknown> = {
    [notionPropertyNames.title]: {
      title: richText(input.title),
    },
    [notionPropertyNames.types]: {
      multi_select: input.types.map((name) => ({ name })),
    },
    [notionPropertyNames.shortReview]: {
      rich_text: richText(input.shortReview),
    },
    [notionPropertyNames.playtime]: {
      rich_text: richText(input.playtime),
    },
    [notionPropertyNames.finishedDate]: {
      date: input.finishedDate ? { start: input.finishedDate } : null,
    },
  };

  setSelect(properties, notionPropertyNames.status, input.status);
  setSelect(properties, notionPropertyNames.rating, input.rating);
  setSelect(properties, notionPropertyNames.music, input.music);
  setSelect(properties, notionPropertyNames.aesthetics, input.aesthetics);
  setSelect(properties, notionPropertyNames.story, input.story);
  setSelect(properties, notionPropertyNames.gameplay, input.gameplay);
  setSelect(properties, notionPropertyNames.fun, input.fun);

  return properties;
}

export function getReadableNotionError(error: unknown) {
  if (error instanceof MissingNotionConfigError) {
    return error.message;
  }

  const status = getErrorStatus(error);

  if (status === 401 || status === 403) {
    return "Notion 拒绝访问：请检查 integration token，并确认数据库已 Add connections。";
  }

  if (status === 404) {
    return "Notion 没找到这个 data source：请检查 NOTION_DATA_SOURCE_ID 或 integration 权限。";
  }

  if (status === 429) {
    return "Notion 图书管理员正在忙，请稍后再试。";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Notion 同步失败，但 sample data 仍可预览。";
}

async function queryDataSource(dataSourceId: string, body: Record<string, unknown>) {
  const notion = getNotionClient();

  if (notion.dataSources?.query) {
    return notion.dataSources.query({
      data_source_id: dataSourceId,
      ...body,
    });
  }

  if (notion.request) {
    return notion.request<QueryResponse>({
      path: `data_sources/${dataSourceId}/query`,
      method: "post",
      body,
    });
  }

  throw new Error("当前 @notionhq/client 不支持 dataSources.query，请升级到 v5.12.0 或更高版本。");
}

async function withRetry<T>(operation: () => Promise<T>, attempt = 0): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (getErrorStatus(error) === 429 && attempt < 3) {
      await sleep(650 * (attempt + 1));
      return withRetry(operation, attempt + 1);
    }

    throw error;
  }
}

function richText(value: string) {
  const content = value.trim();

  return content ? [{ text: { content } }] : [];
}

function setSelect(properties: Record<string, unknown>, propertyName: string, value: string) {
  properties[propertyName] = {
    select: value ? { name: value } : null,
  };
}

function textValue(property: NotionProperty | undefined) {
  const richText = property?.title ?? property?.rich_text ?? property?.text ?? [];
  return richText.map((item) => item.plain_text ?? item.text?.content ?? "").join("");
}

function selectValue(property: NotionProperty | undefined) {
  return property?.select?.name ?? "";
}

function multiSelectValue(property: NotionProperty | undefined) {
  return (property?.multi_select?.map((item) => item.name).filter(Boolean) as string[] | undefined) ?? [];
}

function dateValue(property: NotionProperty | undefined) {
  return property?.date?.start ?? null;
}

function getErrorStatus(error: unknown) {
  if (typeof error === "object" && error !== null && "status" in error) {
    return Number((error as { status?: number }).status);
  }

  return null;
}

function sleep(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
