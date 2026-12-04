# 李所天文·疯狂星期五 / T. D. Lee Astronomical Jamboree

独立站点：<https://tdli-activities.github.io/monthly-friday-salon/>（GitHub 组织 `tdli-activities`，仓库 `monthly-friday-salon`）。
个人站 <https://shiminggu.github.io> 的小工具页有卡片入口；旧的 `/zh/salon/*`、`/en/salon/*` 会跳转到这里。

## 路由

站点部署在二级路径 `/monthly-friday-salon/` 下（`astro.config.mjs` 的 `base`），页面内所有链接都经
`src/i18n/utils.ts` 的 `withBase()` / `switchLangPath()` 加前缀；**改仓库名要同步改 `base`**。

- `/`：按浏览器语言跳 `/zh/` 或 `/en/`
- `/[lang]/`：日历（每月第三个星期五）
- `/[lang]/[month]/`：当期页面（本期阵容、订餐风向、报名表）

## 目录结构

```text
├── public/            # favicon
├── src/
│   ├── data/salon.ts  # ★ 年份范围、规则常量、离线快照、API_BASE
│   ├── i18n/          # salon.ts 双语文案；ui.ts / utils.ts 语言工具
│   ├── layouts/       # SalonBase（暖纸皮 + 顶栏）
│   ├── lib/salon.ts   # 规则校验、第三个星期五、导出文本
│   ├── pages/         # 路由页面
│   └── styles/        # global.css 基础排版与变量；salon.css 暖纸皮；salon-metro.css 隐藏皮
└── .github/workflows/ # 推送 main 自动构建并发布到 GitHub Pages
```

## 日常维护

- 加年份：改 `src/data/salon.ts` 的 `SALON_YEARS`（日历与详情页的静态路由都靠它）。
- 离线快照：`src/data/salon.ts` 的 `salon`；Worker 不可达时页面降级显示这份数据。
- 规则常量：`SALON_RULES`（每人 ≥10 分钟；全场 20–60 分钟；第一位讲者 ≥20 分钟）。
- 文案：`src/i18n/salon.ts`；填 `organizerEmail` 后离线回退表单出现"邮件发给组织者"按钮。

## 后端（不在本仓库）

前端读写同一个 Cloudflare Worker + KV + Workers AI，代码在个人站仓库
`ShimingGu/ShimingGu.github.io` 的 `workers/salon-api/`，线上 `https://salon-api.shiminggu.workers.dev`。

- **跨域白名单**：`workers/salon-api/wrangler.toml` 的 `ALLOWED_ORIGINS`；前端换域名要同步加上并 `npx wrangler deploy`。
- 报名 POST/PUT 即上看板，规则校验在服务端；identifier 只存 SHA-256 哈希。
- **吃瓜群众席（Popcorn Crowds）**：0 分钟，演讲总时长 > 20 分钟才开放；不填讲题、只填吃什么。
  管理员作弊码 `JiovanniPietroG` 豁免分钟下限与门控，0 分钟仍保留讲者身份与讲题。
- **订餐风向（试验模块）**：`GET /salon/:month/tally`。Qwen3.8 先把 food 拆项并分类正餐；
  speaker 基数 50、audience 5，单项票 = clamp(基数/n, 基数/5, 基数/2)，不回填；
  只排正餐，列 top2（除作弊码外人数 <10）/ top3（≥10），不显示分数；
  结果缓存于 KV，登记写入打脏标记、首次查看才重算。效果不好可整块拿掉（`#tally-section`）。
- **即时翻译**：主模型 `@cf/qwen/qwen3.8-27b`（关思考），唯一备用 `@cf/google/gemma-4-26b-a4b-it`；
  只填一侧语言时另一侧由 AI 翻译并打标记（`talkBy`/`foodBy` provenance）；两栏都人工填则不翻译。
- **管理修正**：`PUT /admin/:month`（header `X-Admin-Key`）；密钥是 Worker secret，不入任何仓库。
- **网络注意**：workers.dev 在大陆直连被 SNI 阻断；支持 ECH 的浏览器可直连，其余自动走离线回退。

## 皮肤

暖纸 `#f4efe4` 为默认皮；Win8 磁贴风保留在 `src/styles/salon-metro.css`，无界面入口，仅 `?metro=1` 可激活。

## 部署

推送 `main` 自动构建发布；仓库须为 public（GitHub Free 的 Pages 只对公开仓库免费）。
这是组织下的项目站点（二级路径），`astro.config.mjs` 的 `base` 必须等于仓库名。
首次需在 Settings → Pages 把 Source 设为 **GitHub Actions**。

## 本地开发

```bash
npm install
npm run dev
```

开发时前端指向 `http://localhost:8787`；要体验直播+翻译，先在个人站仓库起隧道：
`cd workers/salon-api && npx wrangler dev --remote --port 8787`。
