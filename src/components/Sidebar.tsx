import React, { useMemo, useState } from "react";
import {
  Calendar,
  FileText,
  Folder,
  Plus,
  Search,
  Star,
  Trash2,
  Sparkles,
} from "lucide-react";
import { CraftDocument } from "../types";

interface SidebarProps {
  documents: CraftDocument[];
  activeDocId: string;
  isDark: boolean;
  onSelectDoc: (id: string) => void;
  onCreateDoc: (folder?: string) => void;
  onOpenDailyNote: () => void;
  onDeleteDoc: (id: string) => void;
  onOpenSearch: () => void;
}

type NavFilter = "all" | "favorites" | "daily" | string;

export const Sidebar: React.FC<SidebarProps> = ({
  documents,
  activeDocId,
  isDark,
  onSelectDoc,
  onCreateDoc,
  onOpenDailyNote,
  onDeleteDoc,
  onOpenSearch,
}) => {
  const [filter, setFilter] = useState<NavFilter>("all");

  const topLevelDocs = useMemo(
    () => documents.filter((d) => d.parentId === null),
    [documents]
  );

  const folders = useMemo(() => {
    const set = new Set<string>();
    for (const d of topLevelDocs) {
      if (d.folder && !d.isDailyNote) set.add(d.folder);
    }
    return Array.from(set);
  }, [topLevelDocs]);

  const visibleDocs = useMemo(() => {
    const list =
      filter === "favorites"
        ? documents.filter((d) => d.favorite)
        : filter === "daily"
        ? documents.filter((d) => d.isDailyNote)
        : filter === "all"
        ? topLevelDocs
        : topLevelDocs.filter((d) => d.folder === filter);

    return list.slice().sort((a, b) => b.updatedAt - a.updatedAt);
  }, [documents, topLevelDocs, filter]);

  const baseBg = isDark
    ? "bg-[#15181F] border-slate-800/90 text-slate-200"
    : "bg-[#EFEFF2]/90 border-slate-200/90 text-slate-800";

  const itemHover = isDark ? "hover:bg-slate-800/70" : "hover:bg-black/5";
  const itemActive = isDark
    ? "bg-blue-500/20 text-blue-300 font-medium"
    : "bg-white text-slate-900 shadow-sm font-medium";

  return (
    <aside
      className={`w-64 shrink-0 h-full border-r flex flex-col select-none transition-colors ${baseBg}`}
    >
      {/* macOS Overlay Traffic-Light Safe Drag Region */}
      <div
        data-tauri-drag-region
        className="h-11 px-4 pt-2 flex items-center justify-end shrink-0"
      >
        <div
          data-tauri-drag-region
          className="flex items-center gap-1.5 text-xs font-semibold tracking-wide opacity-65"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-500" />
          <span>MyCraft</span>
        </div>
      </div>

      {/* Quick Search Trigger */}
      <div className="px-3 pb-2">
        <button
          onClick={onOpenSearch}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs border transition ${
            isDark
              ? "bg-slate-900/70 border-slate-800 text-slate-400 hover:border-slate-700"
              : "bg-white/80 border-slate-200/80 text-slate-500 hover:bg-white"
          }`}
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5" />
            <span>搜索文档...</span>
          </span>
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-slate-500/10 font-mono">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Primary Views */}
      <div className="px-2 space-y-0.5">
        <button
          onClick={onOpenDailyNote}
          className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] transition ${itemHover}`}
        >
          <Calendar className="w-4 h-4 text-orange-500" />
          <span>今日日记</span>
        </button>

        <button
          onClick={() => setFilter("all")}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] transition ${
            filter === "all" ? itemActive : itemHover
          }`}
        >
          <span className="flex items-center gap-2.5">
            <FileText className="w-4 h-4 text-blue-500" />
            <span>全部文档</span>
          </span>
          <span className="text-[11px] opacity-55">{topLevelDocs.length}</span>
        </button>

        <button
          onClick={() => setFilter("favorites")}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] transition ${
            filter === "favorites" ? itemActive : itemHover
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Star className="w-4 h-4 text-amber-500" />
            <span>星标收藏</span>
          </span>
          <span className="text-[11px] opacity-55">
            {documents.filter((d) => d.favorite).length}
          </span>
        </button>
      </div>

      {/* Folders */}
      {folders.length > 0 && (
        <div className="mt-4 px-2">
          <div className="px-2.5 mb-1 text-[11px] font-semibold uppercase tracking-wider opacity-45">
            文件夹
          </div>
          <div className="space-y-0.5">
            {folders.map((folder) => (
              <button
                key={folder}
                onClick={() => setFilter(folder)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] transition ${
                  filter === folder ? itemActive : itemHover
                }`}
              >
                <Folder className="w-3.5 h-3.5 opacity-65" />
                <span className="truncate">{folder}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Document List */}
      <div className="mt-4 px-2 flex-1 overflow-y-auto">
        <div className="px-2.5 mb-1.5 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider opacity-45">
            文档列表
          </span>
          <button
            onClick={() =>
              onCreateDoc(
                filter !== "all" && filter !== "favorites" && filter !== "daily"
                  ? filter
                  : "我的文档"
              )
            }
            title="新建文档"
            className={`p-1 rounded-md transition ${itemHover}`}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-0.5 pb-4">
          {visibleDocs.map((doc) => {
            const active = doc.id === activeDocId;
            return (
              <div
                key={doc.id}
                onClick={() => onSelectDoc(doc.id)}
                className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] cursor-pointer transition ${
                  active ? itemActive : itemHover
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm shrink-0">{doc.icon || "📄"}</span>
                  <span className="truncate">{doc.title || "无标题文档"}</span>
                </div>
                {documents.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteDoc(doc.id);
                    }}
                    title="删除文档"
                    className="opacity-0 group-hover:opacity-60 hover:!opacity-100 p-0.5 rounded hover:text-rose-500 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
          {visibleDocs.length === 0 && (
            <div className="px-2.5 py-6 text-center text-xs opacity-45">
              暂无匹配文档
            </div>
          )}
        </div>
      </div>

      {/* Bottom Action */}
      <div
        className={`p-2.5 border-t ${
          isDark ? "border-slate-800/80" : "border-slate-200/80"
        }`}
      >
        <button
          onClick={() => onCreateDoc("我的文档")}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>新建文档</span>
        </button>
      </div>
    </aside>
  );
};
