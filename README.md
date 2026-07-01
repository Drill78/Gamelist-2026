# 游戏清单2026 - Library Terminal

一个 Windows XP / 千禧年 / 早年图书馆电脑检索系统风格的个人游戏档案站。它会读取 Notion 数据库「🎮 游戏清单2026」，展示游戏状态、评分、短评、类型、通关日期和偏好维度；没有 Notion token 时会自动使用内置 sample data 预览完整视觉。

## 本地运行

```bash
npm install
npm run dev
```

打开 `http://localhost:3000`。

正式检查：

```bash
npm run lint
npm run typecheck
npm run build
```

## 环境变量

复制 `.env.example` 为 `.env.local`，填入自己的密钥：

```bash
NOTION_API_KEY=secret_xxx
NOTION_DATA_SOURCE_ID=2e44c526-5725-8176-8244-000b252103b0
SITE_ADMIN_PASSWORD=change-me
NEXT_PUBLIC_SITE_TITLE=游戏清单2026
```

`.env.local` 已被 `.gitignore` 忽略，不要提交真实 token。

## 创建 Notion Integration

1. 打开 Notion 的 Integrations 设置页，新建 internal integration。
2. 复制 integration secret，填入 `NOTION_API_KEY`。
3. 打开「🎮 游戏清单2026」页面，点右上角菜单，选择 Add connections。
4. 添加刚创建的 integration。
5. 确认 `NOTION_DATA_SOURCE_ID` 是 `2e44c526-5725-8176-8244-000b252103b0`。

本项目使用新版 Notion data source API：

```txt
POST /v1/data_sources/{data_source_id}/query
POST /v1/pages
PATCH /v1/pages/{page_id}
Notion-Version: 2026-03-11
```

## 页面

- `/`：桌面式 Dashboard，支持搜索、筛选、排序、卡片/表格/看板/评分分层视图。
- `/timeline`：按通关日期展示 2026 年记录。
- `/admin`：受 `SITE_ADMIN_PASSWORD` 保护的新增/编辑入口，提交后写回 Notion。
- `/about`：个人游戏档案终端说明页。

## 后续更新游戏

1. 配好 `.env.local`。
2. 启动本地服务。
3. 进入 `/admin`，输入 `SITE_ADMIN_PASSWORD`。
4. 新增游戏或选择已有游戏编辑。
5. 提交成功后会看到 “已写回 Notion 书库”。

所有写入都会使用中文 Notion 字段名，不会修改 schema，也不会创建新数据库。

## Vercel 部署

安装并登录 Vercel CLI：

```bash
npm i -g vercel
vercel login
```

链接项目：

```bash
vercel link --yes
```

在 Vercel Project Settings 添加这些环境变量：

```txt
NOTION_API_KEY
NOTION_DATA_SOURCE_ID
SITE_ADMIN_PASSWORD
NEXT_PUBLIC_SITE_TITLE
```

生产部署：

```bash
vercel --prod --yes
```

如果仓库已连接 Vercel，之后 push 到 `main` 也会触发生产部署；首次仍建议手动跑一次 `vercel --prod --yes`。

## 常见错误

- `401/403`：检查 `NOTION_API_KEY` 是否正确，并确认 Notion 页面已 Add connections 到该 integration。
- `404`：检查 `NOTION_DATA_SOURCE_ID` 是否正确，或 integration 是否有权限访问该 data source。
- `429`：Notion 限流。项目会做简单 retry；持续失败时稍后再提交。
- 缺少 env：页面会显示 XP warning window，并使用 sample data 继续预览。

## GitHub

本仓库远端：

```txt
https://github.com/Drill78/Gamelist-2026.git
```

提交建议：

```bash
git add .
git commit -m "Build XP-style game archive for Notion list"
git push -u origin main
```
