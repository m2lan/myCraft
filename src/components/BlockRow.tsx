import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  Code2,
  Copy,
  FilePlus2,
  Heading1,
  Heading2,
  Heading3,
  List,
  Minus,
  Quote,
  Sparkles,
  SquareCheck,
  Trash2,
  Type,
} from "lucide-react";
import { Block, BlockType, CraftDocument } from "../types";
import { COVER_STYLES } from "../lib/utils";

interface BlockRowProps {
  block: Block;
  index: number;
  total: number;
  isDark: boolean;
  subpageDoc?: CraftDocument;
  autoFocus?: boolean;
  onChange: (updated: Block) => void;
  onEnterAfter: () => void;
  onDeleteEmpty: () => void;
  onMove: (direction: -1 | 1) => void;
  onCreateSubpage: (blockId: string) => void;
  onOpenSubpage: (docId: string) => void;
}

const SLASH_ITEMS: Array<{
  type: BlockType;
  label: string;
  desc: string;
  icon: React.ReactNode;
}> = [
  { type: "paragraph", label: "正文段落", desc: "普通文本内容", icon: <Type className="w-4 h-4" /> },
  { type: "h1", label: "一级标题", desc: "大号章节标题", icon: <Heading1 className="w-4 h-4" /> },
  { type: "h2", label: "二级标题", desc: "中号小节标题", icon: <Heading2 className="w-4 h-4" /> },
  { type: "h3", label: "三级标题", desc: "轻量分组标题", icon: <Heading3 className="w-4 h-4" /> },
  { type: "todo", label: "待办事项", desc: "可勾选的任务列表", icon: <SquareCheck className="w-4 h-4" /> },
  { type: "bullet", label: "无序列表", desc: "要点条目", icon: <List className="w-4 h-4" /> },
  { type: "callout", label: "重点卡片", desc: "Craft 风格高亮提示块", icon: <Sparkles className="w-4 h-4" /> },
  { type: "quote", label: "引用块", desc: "摘录或强调观点", icon: <Quote className="w-4 h-4" /> },
  { type: "code", label: "代码块", desc: "等宽字体代码片段", icon: <Code2 className="w-4 h-4" /> },
  { type: "subpage", label: "子页面卡片", desc: "插入可钻取的嵌套页面", icon: <FilePlus2 className="w-4 h-4" /> },
  { type: "divider", label: "分割线", desc: "视觉段落分隔", icon: <Minus className="w-4 h-4" /> },
];

export const BlockRow: React.FC<BlockRowProps> = ({
  block,
  index,
  total,
  isDark,
  subpageDoc,
  autoFocus,
  onChange,
  onEnterAfter,
  onDeleteEmpty,
  onMove,
  onCreateSubpage,
  onOpenSubpage,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashIndex, setSlashIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});

  useLayoutEffect(() => {
    if (!slashOpen) return;

    const updatePosition = () => {
      const el = textareaRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const menuHeight = 296;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = spaceBelow < menuHeight && rect.top > menuHeight;

      setMenuStyle({
        position: "fixed",
        left: Math.max(12, Math.min(rect.left, window.innerWidth - 268)),
        ...(openUpward
          ? { bottom: window.innerHeight - rect.top + 6 }
          : { top: rect.bottom + 6 }),
      });
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [slashOpen, block.content]);

  useEffect(() => {
    if (!slashOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        textareaRef.current &&
        !textareaRef.current.contains(target)
      ) {
        setSlashOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [slashOpen]);

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  useEffect(() => {
    adjustHeight();
  }, [block.content, block.type]);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [autoFocus]);

  const applySlashType = (targetType: BlockType) => {
    setSlashOpen(false);
    if (targetType === "subpage") {
      onCreateSubpage(block.id);
      return;
    }
    if (targetType === "divider") {
      onChange({ ...block, type: "divider", content: "" });
      onEnterAfter();
      return;
    }
    const cleaned = block.content === "/" ? "" : block.content.replace(/^\/\S*\s?/, "");
    onChange({
      ...block,
      type: targetType,
      content: cleaned,
      accent: targetType === "callout" ? block.accent || "blue" : block.accent,
      checked: targetType === "todo" ? false : block.checked,
    });
    setTimeout(() => textareaRef.current && textareaRef.current.focus(), 10);
  };

  const handleTextChange = (val: string) => {
    // Markdown prefix shortcuts (Safari 15 safe)
    if (block.type === "paragraph") {
      if (val === "# ") {
        onChange({ ...block, type: "h1", content: "" });
        return;
      }
      if (val === "## ") {
        onChange({ ...block, type: "h2", content: "" });
        return;
      }
      if (val === "### ") {
        onChange({ ...block, type: "h3", content: "" });
        return;
      }
      if (val === "- " || val === "* ") {
        onChange({ ...block, type: "bullet", content: "" });
        return;
      }
      if (val === "[] " || val === "[ ] ") {
        onChange({ ...block, type: "todo", checked: false, content: "" });
        return;
      }
      if (val === "> ") {
        onChange({ ...block, type: "quote", content: "" });
        return;
      }
      if (val === "---") {
        onChange({ ...block, type: "divider", content: "" });
        onEnterAfter();
        return;
      }
      if (val === "```") {
        onChange({ ...block, type: "code", language: "ts", content: "" });
        return;
      }
    }

    if (val === "/") {
      setSlashOpen(true);
      setSlashIndex(0);
    } else if (!val.startsWith("/")) {
      setSlashOpen(false);
    }

    onChange({ ...block, content: val });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (slashOpen) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSlashIndex((i) => (i + 1) % SLASH_ITEMS.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSlashIndex((i) => (i - 1 + SLASH_ITEMS.length) % SLASH_ITEMS.length);
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        applySlashType(SLASH_ITEMS[slashIndex].type);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setSlashOpen(false);
        return;
      }
    }

    // Reorder with Cmd/Ctrl + Shift + Up/Down
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "ArrowUp") {
      e.preventDefault();
      onMove(-1);
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "ArrowDown") {
      e.preventDefault();
      onMove(1);
      return;
    }

    if (e.key === "Enter" && !e.shiftKey && block.type !== "code") {
      e.preventDefault();
      onEnterAfter();
      return;
    }

    if (e.key === "Backspace" && block.content === "") {
      if (block.type !== "paragraph") {
        e.preventDefault();
        onChange({ ...block, type: "paragraph" });
      } else if (total > 1) {
        e.preventDefault();
        onDeleteEmpty();
      }
    }
  };

  const controls = (
    <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 pr-1.5 pt-1 select-none transition-opacity shrink-0">
      <button
        type="button"
        disabled={index === 0}
        onClick={() => onMove(-1)}
        title="上移块 (⌘⇧↑)"
        className="p-0.5 rounded hover:bg-slate-500/15 disabled:opacity-20"
      >
        <ArrowUp className="w-3 h-3 opacity-60" />
      </button>
      <button
        type="button"
        disabled={index === total - 1}
        onClick={() => onMove(1)}
        title="下移块 (⌘⇧↓)"
        className="p-0.5 rounded hover:bg-slate-500/15 disabled:opacity-20"
      >
        <ArrowDown className="w-3 h-3 opacity-60" />
      </button>
      {total > 1 && (
        <button
          type="button"
          onClick={onDeleteEmpty}
          title="删除块"
          className="p-0.5 rounded hover:bg-rose-500/15 hover:text-rose-500"
        >
          <Trash2 className="w-3 h-3 opacity-60" />
        </button>
      )}
    </div>
  );

  // Special Block: Divider
  if (block.type === "divider") {
    return (
      <div className="group flex items-center py-3 -ml-14 pl-2">
        {controls}
        <hr
          className={`flex-1 border-t ${
            isDark ? "border-slate-700/80" : "border-slate-200"
          }`}
        />
      </div>
    );
  }

  // Special Block: Craft Signature Subpage Card
  if (block.type === "subpage" && block.subpageId) {
    const coverPreset = subpageDoc ? subpageDoc.cover : "aurora";
    const coverClass =
      coverPreset !== "none"
        ? COVER_STYLES[coverPreset].className
        : "bg-gradient-to-r from-slate-200 to-slate-300";
    const blockCount = subpageDoc ? subpageDoc.blocks.length : 0;

    return (
      <div className="group flex items-start my-2 -ml-14 pl-2">
        {controls}
        <div
          onClick={() => block.subpageId && onOpenSubpage(block.subpageId)}
          className={`flex-1 rounded-xl border overflow-hidden cursor-pointer transition-all shadow-craft hover:shadow-craft-hover hover:-translate-y-0.5 ${
            isDark
              ? "bg-[#20242E] border-slate-700/80"
              : "bg-white border-slate-200/90"
          }`}
        >
          <div className={`h-2.5 w-full ${coverClass}`} />
          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0 ${
                  isDark ? "bg-slate-800" : "bg-slate-100"
                }`}
              >
                {subpageDoc?.icon || "📄"}
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-[15px] truncate">
                  {subpageDoc?.title || block.content || "无标题子页面"}
                </div>
                <div className="text-xs opacity-55 mt-0.5">
                  {blockCount} 个内容块 · 点击进入子页面
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 opacity-45 shrink-0" />
          </div>
        </div>
      </div>
    );
  }

  // Text / Rich Block Styling
  const textClassMap: Record<BlockType, string> = {
    paragraph: "text-[15px] leading-7",
    h1: "text-2xl font-bold tracking-tight mt-4 mb-1 leading-snug",
    h2: "text-xl font-semibold tracking-tight mt-3 mb-0.5 leading-snug",
    h3: "text-[17px] font-semibold mt-2 leading-snug",
    todo: `text-[15px] leading-7 ${block.checked ? "line-through opacity-50" : ""}`,
    bullet: "text-[15px] leading-7",
    callout: "text-[14.5px] leading-relaxed",
    quote: "text-[15px] italic leading-7 opacity-85",
    code: "font-mono text-[13px] leading-6",
    divider: "",
    subpage: "",
  };

  const accentStyles = {
    blue: isDark
      ? "bg-blue-500/10 border-blue-400/50"
      : "bg-blue-50/80 border-blue-500",
    amber: isDark
      ? "bg-amber-500/10 border-amber-400/50"
      : "bg-amber-50/80 border-amber-500",
    emerald: isDark
      ? "bg-emerald-500/10 border-emerald-400/50"
      : "bg-emerald-50/80 border-emerald-500",
    rose: isDark
      ? "bg-rose-500/10 border-rose-400/50"
      : "bg-rose-50/80 border-rose-500",
  };

  const placeholderMap: Partial<Record<BlockType, string>> = {
    paragraph: "输入内容，或输入 / 唤起命令菜单...",
    h1: "一级标题",
    h2: "二级标题",
    h3: "三级标题",
    todo: "待办事项...",
    bullet: "列表条目...",
    callout: "重点提示内容...",
    quote: "输入引用语...",
    code: "// 在此输入代码...",
  };

  return (
    <div className="group relative flex items-start my-1 -ml-14 pl-2">
      {controls}

      <div className="flex-1 min-w-0 relative">
        {block.type === "callout" ? (
          <div
            className={`rounded-xl border-l-4 px-4 py-3 my-1 ${
              accentStyles[block.accent || "blue"]
            }`}
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={block.content}
              placeholder={placeholderMap.callout}
              onChange={(e) => handleTextChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className={`craft-textarea ${textClassMap.callout}`}
            />
          </div>
        ) : block.type === "quote" ? (
          <div
            className={`border-l-[3px] pl-4 py-0.5 my-1 ${
              isDark ? "border-slate-600" : "border-slate-300"
            }`}
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={block.content}
              placeholder={placeholderMap.quote}
              onChange={(e) => handleTextChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className={`craft-textarea ${textClassMap.quote}`}
            />
          </div>
        ) : block.type === "code" ? (
          <div
            className={`rounded-xl border my-1.5 overflow-hidden ${
              isDark
                ? "bg-[#0F1117] border-slate-800"
                : "bg-slate-900 text-slate-100 border-slate-800"
            }`}
          >
            <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-800 text-[11px] text-slate-400">
              <input
                value={block.language || "text"}
                onChange={(e) => onChange({ ...block, language: e.target.value })}
                className="bg-transparent outline-none w-24 font-mono uppercase tracking-wider"
              />
              <button
                type="button"
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(block.content).catch(() => {});
                  }
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1400);
                }}
                className="flex items-center gap-1 hover:text-white transition"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? "已复制" : "复制"}</span>
              </button>
            </div>
            <div className="p-3">
              <textarea
                ref={textareaRef}
                rows={2}
                value={block.content}
                placeholder={placeholderMap.code}
                onChange={(e) => handleTextChange(e.target.value)}
                onKeyDown={handleKeyDown}
                className={`craft-textarea text-slate-100 ${textClassMap.code}`}
              />
            </div>
          </div>
        ) : block.type === "todo" ? (
          <div className="flex items-start gap-2.5 py-0.5">
            <button
              type="button"
              onClick={() => onChange({ ...block, checked: !block.checked })}
              className={`mt-1.5 w-4 h-4 rounded-[5px] border flex items-center justify-center shrink-0 transition ${
                block.checked
                  ? "bg-blue-600 border-blue-600 text-white"
                  : isDark
                  ? "border-slate-600 hover:border-blue-400"
                  : "border-slate-300 hover:border-blue-500"
              }`}
            >
              {block.checked && <Check className="w-3 h-3 stroke-[3]" />}
            </button>
            <textarea
              ref={textareaRef}
              rows={1}
              value={block.content}
              placeholder={placeholderMap.todo}
              onChange={(e) => handleTextChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className={`craft-textarea ${textClassMap.todo}`}
            />
          </div>
        ) : block.type === "bullet" ? (
          <div className="flex items-start gap-2.5 py-0.5">
            <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-current opacity-50 shrink-0" />
            <textarea
              ref={textareaRef}
              rows={1}
              value={block.content}
              placeholder={placeholderMap.bullet}
              onChange={(e) => handleTextChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className={`craft-textarea ${textClassMap.bullet}`}
            />
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            rows={1}
            value={block.content}
            placeholder={placeholderMap[block.type] || ""}
            onChange={(e) => handleTextChange(e.target.value)}
            onKeyDown={handleKeyDown}
            className={`craft-textarea py-0.5 ${textClassMap[block.type]}`}
          />
        )}

        {/* Slash Command Menu */}
        {slashOpen &&
          createPortal(
            <div
              ref={menuRef}
              style={menuStyle}
              className={`z-50 w-64 rounded-xl border shadow-xl py-1.5 max-h-72 overflow-y-auto ${
                isDark
                  ? "bg-[#1F2430] border-slate-700 text-slate-100"
                  : "bg-white border-slate-200 text-slate-800"
              }`}
            >
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider opacity-50">
                插入内容块
              </div>
              {SLASH_ITEMS.map((item, idx) => (
                <button
                  key={item.type}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applySlashType(item.type);
                  }}
                  onMouseEnter={() => setSlashIndex(idx)}
                  className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-left transition ${
                    idx === slashIndex
                      ? isDark
                        ? "bg-blue-500/20 text-blue-300"
                        : "bg-blue-50 text-blue-700"
                      : ""
                  }`}
                >
                  <span className="opacity-75">{item.icon}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-medium">{item.label}</div>
                    <div className="text-[11px] opacity-55 truncate">
                      {item.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>,
            document.body
          )}
      </div>
    </div>
  );
};
