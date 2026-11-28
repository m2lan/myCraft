import { WorkspaceState } from "../types";
import { getTodayKey } from "../lib/utils";

export function createInitialWorkspace(): WorkspaceState {
  const now = Date.now();
  const today = getTodayKey();

  return {
    version: 1,
    activeDocId: "doc_welcome",
    documents: [
      {
        id: "doc_welcome",
        title: "欢迎使用 MyCraft",
        icon: "✨",
        folder: "快速开始",
        parentId: null,
        favorite: true,
        cover: "aurora",
        paperTheme: "clean",
        fontStyle: "sans",
        wideWidth: false,
        createdAt: now - 3600000,
        updatedAt: now,
        blocks: [
          {
            id: "b_w1",
            type: "callout",
            accent: "blue",
            content:
              "MyCraft 是一款本地优先（Local-First）的类 Craft 块级文档应用，原生适配 macOS Monterey 12.7.6（Intel & Apple Silicon Universal）。",
          },
          {
            id: "b_w2",
            type: "h2",
            content: "核心交互体验",
          },
          {
            id: "b_w3",
            type: "bullet",
            content:
              "在任意空行输入 / 唤起斜杠命令菜单，快速插入标题、待办、重点卡片、代码块或嵌套子页面。",
          },
          {
            id: "b_w4",
            type: "bullet",
            content:
              "支持 Markdown 快捷前缀：输入 # / ## / ### + 空格转标题，输入 - + 空格转列表，输入 [] + 空格转待办。",
          },
          {
            id: "b_w5",
            type: "bullet",
            content:
              "按下 ⌘K（Windows 下 Ctrl+K）随时全局检索或快速新建文档。",
          },
          {
            id: "b_w6",
            type: "h2",
            content: "Craft 标志性卡片子页面",
          },
          {
            id: "b_w7",
            type: "paragraph",
            content:
              "点击下方卡片即可无缝钻取到子页面，顶部的面包屑导航可随时返回：",
          },
          {
            id: "b_w8",
            type: "subpage",
            content: "产品路线图与架构设计",
            subpageId: "doc_roadmap",
          },
          {
            id: "b_w9",
            type: "h2",
            content: "今日待办示例",
          },
          {
            id: "b_w10",
            type: "todo",
            checked: true,
            content: "完成 macOS Monterey 12.7.6 WKWebView (Safari 15) 兼容性配置",
          },
          {
            id: "b_w11",
            type: "todo",
            checked: false,
            content: "推送代码至 GitHub m2lan/mycraft 触发 macOS Universal DMG 自动打包",
          },
          {
            id: "b_w12",
            type: "quote",
            content:
              "好的写作工具应该像一张温润的纸，让结构和美感自然浮现，而不是让你在工具栏里迷失。",
          },
        ],
      },
      {
        id: "doc_roadmap",
        title: "产品路线图与架构设计",
        icon: "🧭",
        folder: "快速开始",
        parentId: "doc_welcome",
        favorite: false,
        cover: "ocean",
        paperTheme: "cream",
        fontStyle: "sans",
        wideWidth: false,
        createdAt: now - 3000000,
        updatedAt: now - 1000000,
        blocks: [
          {
            id: "b_r1",
            type: "paragraph",
            content:
              "这是一个嵌套在「欢迎使用 MyCraft」中的子页面。你可以无限层级嵌套组织知识库。",
          },
          {
            id: "b_r2",
            type: "h2",
            content: "技术选型要点",
          },
          {
            id: "b_r3",
            type: "code",
            language: "json",
            content:
              '{\n  "shell": "Tauri v2 (Rust)",\n  "minimumSystemVersion": "12.0",\n  "viteBuildTarget": ["es2020", "safari15"],\n  "storage": "Local JSON + Markdown Export"\n}',
          },
          {
            id: "b_r4",
            type: "callout",
            accent: "emerald",
            content:
              "下一阶段可扩展：双向链接 [[Page]]、图片拖拽本地存储、iCloud Drive 同步目录以及 PDF 卡片导出。",
          },
        ],
      },
      {
        id: "doc_daily_today",
        title: `${today} 日记`,
        icon: "🗓️",
        folder: "每日记录",
        parentId: null,
        isDailyNote: true,
        dailyDate: today,
        favorite: false,
        cover: "sunset",
        paperTheme: "clean",
        fontStyle: "sans",
        wideWidth: false,
        createdAt: now - 1200000,
        updatedAt: now - 600000,
        blocks: [
          {
            id: "b_d1",
            type: "h2",
            content: "今日聚焦",
          },
          {
            id: "b_d2",
            type: "todo",
            checked: false,
            content: "梳理本周核心任务与优先级",
          },
          {
            id: "b_d3",
            type: "todo",
            checked: false,
            content: "在 macOS 12.7.6 上实测 MyCraft.dmg 安装包",
          },
          {
            id: "b_d4",
            type: "h2",
            content: "随手记",
          },
          {
            id: "b_d5",
            type: "paragraph",
            content: "在这里记录今天的灵感、会议纪要或复盘笔记...",
          },
        ],
      },
    ],
  };
}
