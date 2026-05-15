# BestSch 评审站点

可交互静态页，用于展示 P0/P1 已完成能力。

## 公网（GitHub Pages）

推送 `main` 或 `feat/BS-P1-pipeline` 后，由 `.github/workflows/pages.yml` 自动部署 `site/`：

**https://epix99-opus.github.io/bestsch-review/bestsch/**（公开仓 [`bestsch-review`](https://github.com/epix99-opus/bestsch-review)）

## 本地预览

```bash
cd /Users/epix/Dev/CAMA/BestSch
pnpm site:preview
```

浏览器打开：**http://localhost:4321/bestsch/**

## 集成到 yolo.wiki（Cloudflare Pages）

[yolo-wiki](https://github.com/epix99-opus/yolo-wiki) 使用 Astro + `public/` 静态资源部署到 **yolo.wiki**。

### 方式 A：静态子目录（推荐）

1. 在 yolo-wiki 仓库中：

```bash
cp -R /path/to/BestSch/site/bestsch /path/to/yolo-wiki/public/bestsch
```

2. 提交并 push；Cloudflare Pages 构建后访问：

**https://yolo.wiki/bestsch/**

### 方式 B：Astro 页面跳转

在 yolo-wiki `src/pages/bestsch/index.astro` 中重定向到 `/bestsch/index.html`，或嵌入 iframe（不推荐，SEO 较差）。

资源使用相对路径（`assets/`），兼容本地、`/BestSch/bestsch/` 与 `yolo.wiki/bestsch/`。

## 目录

```
site/bestsch/
  index.html      # 评审看板
  assets/         # CSS + JS
```
