import React, { useState } from "react";
import {
  ChevronRight,
  PanelLeft,
  PanelRight,
  Plus,
  Star,
} from "lucide-react";
import { Block, CraftDocument } from "../types";
import { COVER_STYLES, PAPER_STYLES, genId } from "../lib/utils";
import { BlockRow } from "./BlockRow";

interface EditorCanvasProps {
  doc: CraftDocument;
  allDocs: CraftDocument[];
  breadcrumbs: CraftDocument[];
  sidebarOpen: boolean;
  inspectorOpen: boolean;
  onToggleSidebar: () => void;
  onToggleInspector: () => void;
  onUpdateDoc: (updated: CraftDocument) => void;
  onSelectDoc: (id: string) => void;
  onCreateSubpage: (parentDocId: string, blockId: string) => void;
}

const EMOJI_CHOICES = ["✨", "📝", "🧭", "🗓️", "💡", "📦", "🚀", "🌿", "📚", "🎯"];

export const EditorCanvas: React.FC<EditorCanvasProps> = ({
  doc,
  allDocs,
  breadcrumbs,
  sidebarOpen,
  inspectorOpen,
  onToggleSidebar,
  onToggleInspector,
  onUpdateDoc,
  onSelectDoc,
  onCreateSubpage,
}) => {
  const [focusedBlockId, setFocusedBlockId] = useState<string | null>(null);
  const [emojiMenuOpen, setEmojiMenuOpen] = useState(false);

  const paper = PAPER_STYLES[doc.paperTheme];
  const fontClass =
    doc.fontStyle === "serif"
      ? "font-serif"
      : doc.fontStyle === "mono"
      ? "font-mono"
      : "font-sans";

  const updateBlocks = (nextBlocks: Block[]) => {
    onUpdateDoc({
      ...doc,
      blocks: nextBlocks,
      updatedAt: Date.now(),
    });
  };

  const handleBlockChange = (idx: number, updated: Block) => {
    const next = doc.blocks.slice();
    next[idx] = updated;
    updateBlocks(next);
  };

  const handleEnterAfter = (idx: number) => {
    const current = doc.blocks[idx];
    const nextType =
      current.type === "todo" || current.type === "bullet"
        ? current.type
        : "paragraph";
    const newBlock: Block = {
      id: genId("blk"),
      type: nextType,
      content: "",
      checked: nextType === "todo" ? false : undefined,
    };
    const next = doc.blocks.slice();
    next.splice(idx + 1, 0, newBlock);
    updateBlocks(next);
    setFocusedBlockId(newBlock.id);
  };

  const handleDeleteBlock = (idx: number) => {
    if (doc.blocks.length <= 1) return;
    const prevBlock = doc.blocks[Math.max(0, idx - 1)];
    const next = doc.blocks.filter((_, i) => i !== idx);
    updateBlocks(next);
    if (prevBlock) setFocusedBlockId(prevBlock.id);
  };

  const handleMoveBlock = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= doc.blocks.length) return;
    const next = doc.blocks.slice();
    const temp = next[idx];
    next[idx] = next[target];
    next[target] = temp;
    updateBlocks(next);
  };

  return (
    <main
      className={`flex-1 h-full flex flex-col min-w-0 transition-colors ${paper.canvasBg} ${paper.textPrimary}`}
    >
      {/* Top Toolbar + Drag Region */}
      <header
        data-tauri-drag-region
        className={`h-11 px-4 flex items-center justify-between shrink-0 border-b ${paper.border}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onToggleSidebar}
            title="切换侧边栏 (⌘\)"
            className={`p-1.5 rounded-lg transition ${
              !sidebarOpen ? "ml-16" : ""
            } hover:bg-slate-500/10`}
          >
            <PanelLeft className="w-4 h-4 opacity-70" />
          </button>

          {/* Breadcrumbs */}
          <nav className="flex items-center gap-1 text-xs min-w-0 overflow-hidden">
            {breadcrumbs.map((crumb, i) => {
              const isLast = i === breadcrumbs.length - 1;
              return (
                <React.Fragment key={crumb.id}>
                  {i > 0 && <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />}
                  <button
                    onClick={() => !isLast && onSelectDoc(crumb.id)}
                    className={`truncate max-w-[160px] px-1.5 py-0.5 rounded transition ${
                      isLast
                        ? "font-medium"
                        : "opacity-60 hover:opacity-100 hover:bg-slate-500/10"
                    }`}
                  >
                    {crumb.icon} {crumb.title || "无标题"}
                  </button>
                </React.Fragment>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() =>
              onUpdateDoc({ ...doc, favorite: !doc.favorite, updatedAt: Date.now() })
            }
            title="收藏文档"
            className="p-1.5 rounded-lg hover:bg-slate-500/10 transition"
          >
            <Star
              className={`w-4 h-4 ${
                doc.favorite ? "fill-amber-400 text-amber-400" : "opacity-60"
              }`}
            />
          </button>

          <button
            onClick={onToggleInspector}
            title="切换样式与大纲面板"
            className={`p-1.5 rounded-lg transition ${
              inspectorOpen ? "bg-blue-500/15 text-blue-500" : "hover:bg-slate-500/10 opacity-70"
            }`}
          >
            <PanelRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Scrollable Craft Paper Canvas */}
      <div className="flex-1 overflow-y-auto px-5 py-7 sm:px-10">
        <article
          className={`mx-auto rounded-2xl border shadow-craft transition-all ${
            doc.wideWidth ? "max-w-4xl" : "max-w-3xl"
          } ${paper.cardBg} ${paper.border} ${fontClass}`}
        >
          {/* Optional Cover Banner */}
          {doc.cover !== "none" && (
            <div
              className={`h-32 w-full rounded-t-2xl ${COVER_STYLES[doc.cover].className}`}
            />
          )}

          {/* Document Header & Blocks */}
          <div className="px-10 sm:px-16 py-10">
            {/* Emoji + Folder Badge */}
            <div className="flex items-center gap-3 mb-3 relative">
              <button
                type="button"
                onClick={() => setEmojiMenuOpen((v) => !v)}
                className={`w-11 h-11 rounded-xl text-2xl flex items-center justify-center transition ${
                  paper.isDark ? "bg-slate-800 hover:bg-slate-700" : "bg-slate-100 hover:bg-slate-200/80"
                }`}
                title="更换图标"
              >
                {doc.icon || "📄"}
              </button>

              {emojiMenuOpen && (
                <div
                  className={`absolute left-0 top-12 z-20 p-2 rounded-xl border shadow-lg flex gap-1 ${
                    paper.isDark
                      ? "bg-[#1F2430] border-slate-700"
                      : "bg-white border-slate-200"
                  }`}
                >
                  {EMOJI_CHOICES.map((em) => (
                    <button
                      key={em}
                      onClick={() => {
                        onUpdateDoc({ ...doc, icon: em, updatedAt: Date.now() });
                        setEmojiMenuOpen(false);
                      }}
                      className="w-8 h-8 rounded-lg hover:bg-slate-500/15 text-lg"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}

              <input
                value={doc.folder}
                onChange={(e) =>
                  onUpdateDoc({ ...doc, folder: e.target.value, updatedAt: Date.now() })
                }
                placeholder="文件夹分类"
                className={`text-xs px-2.5 py-1 rounded-full bg-slate-500/10 outline-none ${paper.textMuted}`}
              />
            </div>

            {/* Document Title */}
            <input
              value={doc.title}
              onChange={(e) =>
                onUpdateDoc({ ...doc, title: e.target.value, updatedAt: Date.now() })
              }
              placeholder="无标题文档"
              className="w-full text-3xl sm:text-4xl font-bold tracking-tight bg-transparent outline-none mb-7"
            />

            {/* Blocks */}
            <div className="space-y-1">
              {doc.blocks.map((block, idx) => (
                <BlockRow
                  key={block.id}
                  block={block}
                  index={idx}
                  total={doc.blocks.length}
                  isDark={paper.isDark}
                  subpageDoc={
                    block.subpageId
                      ? allDocs.find((d) => d.id === block.subpageId)
                      : undefined
                  }
                  autoFocus={focusedBlockId === block.id}
                  onChange={(updated) => handleBlockChange(idx, updated)}
                  onEnterAfter={() => handleEnterAfter(idx)}
                  onDeleteEmpty={() => handleDeleteBlock(idx)}
                  onMove={(dir) => handleMoveBlock(idx, dir)}
                  onCreateSubpage={(blockId) => onCreateSubpage(doc.id, blockId)}
                  onOpenSubpage={onSelectDoc}
                />
              ))}
            </div>

            {/* Quick Append Block Button */}
            <button
              type="button"
              onClick={() => handleEnterAfter(doc.blocks.length - 1)}
              className={`mt-6 flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg opacity-45 hover:opacity-100 hover:bg-slate-500/10 transition`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>添加新内容块（输入 / 唤起命令）</span>
            </button>
          </div>
        </article>
      </div>
    </main>
  );
};
