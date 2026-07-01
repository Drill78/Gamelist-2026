import { z } from "zod";

export const NOTION_VERSION = "2026-03-11";

export const notionPropertyNames = {
  title: "游戏名儿",
  types: "游戏类型",
  status: "游玩状态",
  rating: "评分",
  shortReview: "短评",
  music: "音乐/音效",
  aesthetics: "美学/风格",
  story: "Story/叙事",
  gameplay: "玩法/机制",
  fun: "乐趣！",
  playtime: "用时",
  finishedDate: "通关日期",
} as const;

export const statusOptions = [
  "想玩",
  "在玩",
  "通关了!",
  "搁置",
  "放弃",
  "云！",
  "云完了！",
  "长期",
  "很他妈想玩",
  "搁置但很他妈想玩",
] as const;

export const ratingOptions = [
  "个人偏爱",
  "毋庸置疑的神作",
  "值得一玩！",
  "ok还可以",
  "普普通通",
  "索然无味",
  "垃圾",
] as const;

export const funOptions = [
  "我上头啦！",
  "宇宙无敌有意思",
  "蒸蚌！",
  "好玩",
  "普普通通",
  "毫无乐趣",
  "屎一样",
  "N/A",
] as const;

export const storyOptions = [
  "头皮发麻",
  "精妙绝伦",
  "眼前一亮",
  "ok还可以",
  "普普通通",
  "无功无过",
  "屎一样",
  "N/A",
] as const;

export const gameplayOptions = [
  "正是我爱玩的",
  "顶级",
  "精妙绝伦",
  "设计不错",
  "普普通通",
  "屎一样",
  "无需大脑",
] as const;

export const aestheticsOptions = [
  "我爱",
  "神中神",
  "眼前一亮",
  "还不错",
  "普普通通",
  "没什么特色",
  "屎一样",
  "N/A",
] as const;

export const musicOptions = [
  "令人享受",
  "伟大",
  "耳前一亮",
  "氛围很搭",
  "普普通通",
  "没什么记忆点",
  "N/A",
] as const;

export const gameTypeOptions = [
  "肉鸽",
  "二次元ppt",
  "解谜",
  "meta",
  "步行模拟",
  "恐怖游戏玩钻头",
  "动作",
  "小游戏",
  "fps",
  "生存建造",
  "联机",
  "rpg",
  "冒险",
  "剧情",
  "有点儿难归类",
  "桌游",
  "模拟器",
  "pvp",
  "战棋",
  "卡牌",
  "独立玩法",
  "弹幕射击",
  "宝可梦对战",
  "开放世界",
  "增量游戏",
  "推理",
  "赛车",
  "钓鱼",
  "挂机游戏",
  "黄油",
  "音游",
  "三消",
] as const;

export const ratingWeight: Record<string, number> = {
  个人偏爱: 100,
  毋庸置疑的神作: 95,
  "值得一玩！": 80,
  ok还可以: 60,
  普普通通: 45,
  索然无味: 25,
  垃圾: 5,
};

export type Game = {
  id: string;
  pageId: string;
  url: string;
  title: string;
  types: string[];
  status: string;
  rating: string;
  shortReview: string;
  music: string;
  aesthetics: string;
  story: string;
  gameplay: string;
  fun: string;
  playtime: string;
  finishedDate: string | null;
  createdTime: string | null;
  lastEditedTime: string | null;
  ratingWeight: number;
};

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => value ?? "");

export const gameInputSchema = z.object({
  title: z.string().trim().min(1, "游戏名儿不能为空"),
  types: z.array(z.string().trim().min(1)).default([]),
  status: optionalText,
  rating: optionalText,
  shortReview: optionalText,
  music: optionalText,
  aesthetics: optionalText,
  story: optionalText,
  gameplay: optionalText,
  fun: optionalText,
  playtime: optionalText,
  finishedDate: z
    .string()
    .trim()
    .optional()
    .transform((value) => value ?? "")
    .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), {
      message: "通关日期需要是 YYYY-MM-DD",
    }),
});

export const adminMutationSchema = z.object({
  password: z.string().min(1, "需要后台密码"),
  game: gameInputSchema,
});

export type GameInput = z.infer<typeof gameInputSchema>;

export type GamesPayload = {
  games: Game[];
  source: "notion" | "sample";
  warning: string | null;
  lastSyncedAt: string;
};
