# MyCraft

一款本地优先（Local-First）的类 Craft 块级文档与笔记桌面应用，基于 **Tauri v2 + React + TypeScript + Tailwind CSS v3** 构建，原生兼容 **macOS Monterey 12.7.6**（同时支持 Intel `x86_64` 与 Apple Silicon `aarch64`）。

## 为什么专门适配 macOS Monterey 12.7.6？

macOS 12.7.6 内置的 `WKWebView` 基于较老版本的 WebKit（Safari 15.6 / 17.6），现代前端默认配置容易导致启动白屏或黑屏。本项目已内置以下兼容保障：

1. **Vite 构建目标降级**：`vite.config.ts` 中显式配置 `build.target: ["es2020", "safari15"]` 与 `cssTarget: "safari15"`。
2. **CSS 引擎选型**：采用 Tailwind CSS v3.4，规避 Tailwind v4 中 `oklch()` / `color-mix()` / `@property` 在旧版 WebKit 上的渲染失效问题。
3. **macOS 最低系统版本声明**：`src-tauri/tauri.conf.json` 配置 `"minimumSystemVersion": "12.0"`，CI 编译环境设置 `MACOSX_DEPLOYMENT_TARGET=12.0`。
4. **Universal Binary 通用打包**：GitHub Actions 自动编译 `universal-apple-darwin` 通用 `.dmg`，Intel 老款 Mac 与 M1/M2 Mac 均可直接运行。

## 核心功能（v0.1 MVP）

- **Craft 风格三栏布局**：原生 macOS Overlay 标题栏、左侧文档导航、居中纸张画布、右侧样式与大纲面板。
- **块级编辑器**：支持 `/` 斜杠命令菜单与 Markdown 前缀快捷输入（`#`、`##`、`###`、`-`、`[]`、`>`、`---`、` ``` `），以及 `⌘⇧↑/↓` 块排序。
- **卡片式嵌套子页面**：支持在文档内插入 `/subpage` 卡片并无限层级钻取，顶部提供面包屑返回导航。
- **今日日记 & 全局检索**：一键打开今日日记，`⌘K` 随时检索或新建文档。
- **本地存储 & Markdown 导出**：桌面端自动持久化到 `~/Library/Application Support/com.m2lan.mycraft/workspace.json`，支持一键导出 `.md` 至 `~/Documents/MyCraft Exports/`。

## 本地开发

```bash
# 1. 安装依赖
npm install

# 2. 仅浏览器预览（无需 Rust/macOS 环境）
npm run dev

# 3. 启动桌面应用开发模式（需安装 Rust 工具链）
npm run tauri:dev
```

## 上传到 GitHub (`m2lan/mycraft`) 并自动打包 macOS 12.7.6 安装包

```bash
git init
git branch -M main
git add .
git commit -m "feat: initial MyCraft MVP with macOS Monterey 12.7.6 support"
git remote add origin https://github.com/m2lan/mycraft.git
git push -u origin main
```

推送后，打开 GitHub 仓库的 **Actions** 页面即可看到 `Build MyCraft for macOS Monterey 12.7.6+` 自动构建 Universal `.dmg`；如需发布正式 Release，打一个版本标签推送即可：

```bash
git tag v0.1.0
git push origin v0.1.0
```

> **提示**：未配置 Apple Developer 签名证书时，首次在 macOS 12.7.6 打开应用如提示“无法验证开发者”，可执行一次：`xattr -cr /Applications/MyCraft.app`。
