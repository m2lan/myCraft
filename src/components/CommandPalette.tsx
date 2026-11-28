import React, { useEffect, useMemo, useRef, useState } from "react";
import { FilePlus, Search } from "lucide-react";
import { CraftDocument } from "../types";

interface CommandPaletteProps {
  open: boolean;
  isDark: boolean;
  documents: CraftDocument[];
  onClose: () => void;
  onSelectDoc: (id: string) => void;
  onCreateDoc: (title?: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  isDark,
  documents,
  onClose,
  onSelectDoc,
  onCreateDoc,
}) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current && inputRef.current.focus(), 10);
    }
  }, [open]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return documents.slice(0, 8);
    return documents.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.blocks.some((b) => b.content.toLowerCase().includes(q))
    );
  }, [documents, query]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-start justify-center pt-24 px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden ${
          isDark
            ? "bg-[#1A1E28] border-slate-700 text-slate-100"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <div
          className={`flex items-center gap-2.5 px-4 py-3 border-b ${
            isDark ? "border-slate-800" : "border-slate-100"
          }`}
        >
          <Search className="w-4 h-4 opacity-50" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "Enter" && matches.length > 0) {
                onSelectDoc(matches[0].id);
                onClose();
              }
            }}
            placeholder="搜索文档标题或正文内容..."
            className="flex-1 bg-transparent outline-none text-sm"
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-slate-500/15 opacity-65">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
          {matches.map((doc) => (
            <button
              key={doc.id}
              onClick={() => {
                onSelectDoc(doc.id);
                onClose();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-sm transition ${
                isDark ? "hover:bg-slate-800" : "hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <span>{doc.icon || "📄"}</span>
                <span className="truncate font-medium">
                  {doc.title || "无标题文档"}
                </span>
              </span>
              <span className="text-xs opacity-45 shrink-0">{doc.folder}</span>
            </button>
          ))}

          <button
            onClick={() => {
              onCreateDoc(query.trim() || undefined);
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-sm text-blue-500 hover:bg-blue-500/10 transition"
          >
            <FilePlus className="w-4 h-4" />
            <span>
              {query.trim() ? `新建文档「${query.trim()}」` : "新建空白文档"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
