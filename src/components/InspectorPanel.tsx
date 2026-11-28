import React, { useMemo, useState } from "react";
import { Download, FileCode2, Maximize2, Minimize2 } from "lucide-react";
import {
  CoverPreset,
  CraftDocument,
  FontStyle,
  PaperTheme,
} from "../types";
import {
  COVER_STYLES,
  PAPER_STYLES,
  documentToMarkdown,
  formatRelativeDate,
} from "../lib/utils";
import { exportMarkdownFile } from "../lib/storage";

interface InspectorPanelProps {
  doc: CraftDocument;
  allDocs: CraftDocument[];
  onUpdateDoc: (updated: CraftDocument) => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  doc,
  allDocs,
  onUpdateDoc,
}) => {
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const paper = PAPER_STYLES[doc.paperTheme];
  const isDark = paper.isDark;

  const headings = useMemo(
    () =>
      doc.blocks.filter(
        (b) => (b.type === "h1" || b.type === "h2" || b.type === "h3") && b.content.trim()
      ),
    [doc.blocks]
  );

  const charCount = useMemo(
    () =>
      doc.blocks.reduce((sum, b) => sum + b.content.trim().length, doc.title.trim().length),
    [doc.blocks, doc.title]
  );

  const handleExport = async () => {
    try {
      const md = documentToMarkdown(doc, allDocs);
      const msg = await exportMarkdownFile(doc.title || "untitled", md);
      setExportStatus(msg);
      setTimeout(() => setExportStatus(null), 3500);
    } catch (err) {
      setExportStatus("导出失败：" + String(err));
    }
  };

  return (
    <aside
      className={`w-64 shrink-0 h-full border-l overflow-y-auto p-4 space-y-6 select-none transition-colors ${
        isDark
          ? "bg-[#15181F] border-slate-800/90 text-slate-200"
          : "bg-[#F7F7F9] border-slate-200/90 text-slate-800"
      }`}
    >
      {/* Page Paper Theme */}
      <section>
        <h3 className="text-[11px] font-semibold uppercase tracking-wider opacity-50 mb-2.5">
          纸张风格
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(PAPER_STYLES) as PaperTheme[]).map((themeKey) => {
            const active = doc.paperTheme === themeKey;
            return (
              <button
                key={themeKey}
                onClick={() =>
                  onUpdateDoc({ ...doc, paperTheme: themeKey, updatedAt: Date.now() })
                }
                className={`px-2.5 py-2 rounded-lg text-xs border text-left transition ${
                  active
                    ? "border-blue-500 ring-1 ring-blue-500/40 font-medium"
                    : isDark
                    ? "border-slate-700 hover:border-slate-600"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                {PAPER_STYLES[themeKey].label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Cover Banner */}
      <section>
        <h3 className="text-[11px] font-semibold uppercase tracking-wider opacity-50 mb-2.5">
          封面配色
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(COVER_STYLES) as CoverPreset[]).map((preset) => {
            const active = doc.cover === preset;
            return (
              <button
                key={preset}
                onClick={() =>
                  onUpdateDoc({ ...doc, cover: preset, updatedAt: Date.now() })
                }
                title={COVER_STYLES[preset].label}
                className={`h-8 rounded-lg border transition overflow-hidden ${
                  active ? "ring-2 ring-blue-500 border-transparent" : "border-slate-400/30"
                }`}
              >
                {preset === "none" ? (
                  <span className="text-[10px] opacity-60">无</span>
                ) : (
                  <div className={`w-full h-full ${COVER_STYLES[preset].className}`} />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Typography & Width */}
      <section>
        <h3 className="text-[11px] font-semibold uppercase tracking-wider opacity-50 mb-2.5">
          字体与版面
        </h3>
        <div className="grid grid-cols-3 gap-1.5 mb-2.5">
          {(
            [
              ["sans", "无衬线"],
              ["serif", "衬线体"],
              ["mono", "等宽"],
            ] as Array<[FontStyle, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() =>
                onUpdateDoc({ ...doc, fontStyle: key, updatedAt: Date.now() })
              }
              className={`py-1.5 rounded-lg text-xs border transition ${
                doc.fontStyle === key
                  ? "bg-blue-600 text-white border-blue-600"
                  : isDark
                  ? "border-slate-700 hover:bg-slate-800"
                  : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={() =>
            onUpdateDoc({ ...doc, wideWidth: !doc.wideWidth, updatedAt: Date.now() })
          }
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs border transition ${
            isDark
              ? "border-slate-700 hover:bg-slate-800"
              : "border-slate-200 bg-white hover:bg-slate-50"
          }`}
        >
          <span>{doc.wideWidth ? "宽屏版面" : "标准阅读宽度"}</span>
          {doc.wideWidth ? (
            <Minimize2 className="w-3.5 h-3.5 opacity-65" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5 opacity-65" />
          )}
        </button>
      </section>

      {/* Outline */}
      <section>
        <h3 className="text-[11px] font-semibold uppercase tracking-wider opacity-50 mb-2">
          页面大纲
        </h3>
        {headings.length === 0 ? (
          <p className="text-xs opacity-45">添加 H1 / H2 / H3 标题自动生成大纲</p>
        ) : (
          <ul className="space-y-1.5">
            {headings.map((h) => (
              <li
                key={h.id}
                className={`text-xs truncate opacity-75 ${
                  h.type === "h2" ? "pl-2.5" : h.type === "h3" ? "pl-5" : "font-medium"
                }`}
              >
                {h.content}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Export & Stats */}
      <section className="pt-3 border-t border-slate-500/15 space-y-2.5">
        <button
          onClick={handleExport}
          className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium border transition ${
            isDark
              ? "border-slate-700 bg-slate-800/80 hover:bg-slate-700"
              : "border-slate-200 bg-white hover:bg-slate-100"
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>导出 Markdown</span>
        </button>

        {exportStatus && (
          <div className="text-[11px] text-emerald-500 break-all leading-relaxed">
            {exportStatus}
          </div>
        )}

        <div className="text-[11px] opacity-55 space-y-1 pt-1">
          <div className="flex justify-between">
            <span>内容块</span>
            <span>{doc.blocks.length}</span>
          </div>
          <div className="flex justify-between">
            <span>字符数</span>
            <span>{charCount}</span>
          </div>
          <div className="flex justify-between">
            <span>最近更新</span>
            <span>{formatRelativeDate(doc.updatedAt)}</span>
          </div>
          <div className="flex items-center gap-1 pt-1 text-[10px] opacity-70">
            <FileCode2 className="w-3 h-3" />
            <span>Local-First · macOS 12.7.6+</span>
          </div>
        </div>
      </section>
    </aside>
  );
};
