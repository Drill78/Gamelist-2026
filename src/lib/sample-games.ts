import { Game } from "@/lib/game-schema";
import { ratingWeight } from "@/lib/game-schema";

const now = "2026-01-01T08:00:00.000Z";

function sampleGame(game: Omit<Game, "id" | "pageId" | "url" | "createdTime" | "lastEditedTime" | "ratingWeight">): Game {
  const id = `sample-${game.title}`;

  return {
    ...game,
    id,
    pageId: id,
    url: "https://www.notion.so/",
    createdTime: now,
    lastEditedTime: now,
    ratingWeight: ratingWeight[game.rating] ?? 0,
  };
}

export const sampleGames: Game[] = [
  sampleGame({
    title: "宝石迷阵3",
    types: ["三消"],
    status: "通关了!",
    rating: "值得一玩！",
    shortReview: "经典好玩，挖矿挖矿挖矿",
    music: "令人享受",
    aesthetics: "还不错",
    story: "N/A",
    gameplay: "设计不错",
    fun: "好玩",
    playtime: "12h",
    finishedDate: "2026-01-18",
  }),
  sampleGame({
    title: "滑板故事",
    types: ["有点儿难归类"],
    status: "放弃",
    rating: "值得一玩！",
    shortReview: "我认为是好玩的，只是没有深入游玩了",
    music: "氛围很搭",
    aesthetics: "我爱",
    story: "ok还可以",
    gameplay: "设计不错",
    fun: "好玩",
    playtime: "3h",
    finishedDate: null,
  }),
  sampleGame({
    title: "非生物因素",
    types: ["生存建造", "联机"],
    status: "搁置但很他妈想玩",
    rating: "毋庸置疑的神作",
    shortReview: "凑不齐人玩啊，还是很想玩",
    music: "普普通通",
    aesthetics: "眼前一亮",
    story: "无功无过",
    gameplay: "正是我爱玩的",
    fun: "宇宙无敌有意思",
    playtime: "18h",
    finishedDate: null,
  }),
  sampleGame({
    title: "魔法使之夜",
    types: ["二次元ppt"],
    status: "很他妈想玩",
    rating: "",
    shortReview: "想玩想玩想玩",
    music: "伟大",
    aesthetics: "神中神",
    story: "精妙绝伦",
    gameplay: "普普通通",
    fun: "N/A",
    playtime: "",
    finishedDate: null,
  }),
  sampleGame({
    title: "请出示证件",
    types: ["独立玩法"],
    status: "云完了！",
    rating: "ok还可以",
    shortReview: "挺不错的设计和节奏控制",
    music: "氛围很搭",
    aesthetics: "还不错",
    story: "眼前一亮",
    gameplay: "设计不错",
    fun: "好玩",
    playtime: "云通关",
    finishedDate: "2026-02-12",
  }),
];
