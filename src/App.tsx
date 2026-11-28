import React, { useEffect, useMemo, useRef, useState } from "react";
import { CraftDocument, WorkspaceState } from "./types";
import { createInitialWorkspace } from "./data/seed";
import { loadWorkspace, saveWorkspace } from "./lib/storage";
import { PAPER_STYLES, genId, getTodayKey } from "./lib/utils";
import { Sidebar } from "./components/Sidebar";
import { EditorCanvas } from "./components/EditorCanvas";
import { InspectorPanel } from "./components/InspectorPanel";
import { CommandPalette } from "./components/CommandPalette";

export default function App() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(createInitialWorkspace);
  const [loaded, setLoaded] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const saveTimerRef = useRef<number | null>(null);

  // Hydrate from Tauri AppData / localStorage
  useEffect(() => {
    let active = true;
    loadWorkspace().then((saved) => {
      if (active && saved && saved.documents && saved.documents.length > 0) {
        setWorkspace(saved);
      }
      if (active) setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Debounced auto-save
  useEffect(() => {
    if (!loaded) return;
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      saveWorkspace(workspace);
    }, 350);
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [workspace, loaded]);

  // Global keyboard shortcuts (⌘K search, ⌘\ toggle sidebar)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if ((e.metaKey || e.ctrlKey) && e.key === "\\") {
        e.preventDefault();
        setSidebarOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const activeDoc = useMemo(() => {
    return (
      workspace.documents.find((d) => d.id === workspace.activeDocId) ||
      workspace.documents[0]
    );
  }, [workspace]);

  const breadcrumbs = useMemo(() => {
    const chain: CraftDocument[] = [];
    let current: CraftDocument | undefined = activeDoc;
    const guard = new Set<string>();
    while (current && !guard.has(current.id)) {
      guard.add(current.id);
      chain.unshift(current);
      current = current.parentId
        ? workspace.documents.find((d) => d.id === current?.parentId)
        : undefined;
    }
    return chain;
  }, [activeDoc, workspace.documents]);

  const isDark = PAPER_STYLES[activeDoc.paperTheme].isDark;

  const handleUpdateDoc = (updated: CraftDocument) => {
    setWorkspace((prev) => ({
      ...prev,
      documents: prev.documents.map((d) => (d.id === updated.id ? updated : d)),
    }));
  };

  const handleCreateDoc = (folder = "我的文档", customTitle?: string) => {
    const now = Date.now();
    const newDoc: CraftDocument = {
      id: genId("doc"),
      title: customTitle || "无标题文档",
      icon: "📝",
      folder,
      parentId: null,
      favorite: false,
      cover: "none",
      paperTheme: activeDoc.paperTheme,
      fontStyle: activeDoc.fontStyle,
      wideWidth: false,
      blocks: [{ id: genId("blk"), type: "paragraph", content: "" }],
      createdAt: now,
      updatedAt: now,
    };
    setWorkspace((prev) => ({
      ...prev,
      documents: [newDoc, ...prev.documents],
      activeDocId: newDoc.id,
    }));
  };

  const handleOpenDailyNote = () => {
    const today = getTodayKey();
    const existing = workspace.documents.find(
      (d) => d.isDailyNote && d.dailyDate === today
    );
    if (existing) {
      setWorkspace((prev) => ({ ...prev, activeDocId: existing.id }));
      return;
    }
    const now = Date.now();
    const daily: CraftDocument = {
      id: genId("daily"),
      title: `${today} 日记`,
      icon: "🗓️",
      folder: "每日记录",
      parentId: null,
      isDailyNote: true,
      dailyDate: today,
      favorite: false,
      cover: "sunset",
      paperTheme: activeDoc.paperTheme,
      fontStyle: "sans",
      wideWidth: false,
      blocks: [
        { id: genId("blk"), type: "h2", content: "今日重点" },
        { id: genId("blk"), type: "todo", checked: false, content: "" },
        { id: genId("blk"), type: "h2", content: "笔记与灵感" },
        { id: genId("blk"), type: "paragraph", content: "" },
      ],
      createdAt: now,
      updatedAt: now,
    };
    setWorkspace((prev) => ({
      ...prev,
      documents: [daily, ...prev.documents],
      activeDocId: daily.id,
    }));
  };

  const handleCreateSubpage = (parentDocId: string, blockId: string) => {
    const parent = workspace.documents.find((d) => d.id === parentDocId);
    if (!parent) return;
    const now = Date.now();
    const childId = genId("sub");
    const childDoc: CraftDocument = {
      id: childId,
      title: "新建子页面",
      icon: "📄",
      folder: parent.folder,
      parentId: parentDocId,
      favorite: false,
      cover: "aurora",
      paperTheme: parent.paperTheme,
      fontStyle: parent.fontStyle,
      wideWidth: false,
      blocks: [{ id: genId("blk"), type: "paragraph", content: "" }],
      createdAt: now,
      updatedAt: now,
    };

    setWorkspace((prev) => ({
      ...prev,
      documents: [
        childDoc,
        ...prev.documents.map((d) =>
          d.id === parentDocId
            ? {
                ...d,
                updatedAt: now,
                blocks: d.blocks.map((b) =>
                  b.id === blockId
                    ? {
                        ...b,
                        type: "subpage" as const,
                        content: childDoc.title,
                        subpageId: childId,
                      }
                    : b
                ),
              }
            : d
        ),
      ],
    }));
  };

  const handleDeleteDoc = (docId: string) => {
    setWorkspace((prev) => {
      if (prev.documents.length <= 1) return prev;
      const remaining = prev.documents.filter(
        (d) => d.id !== docId && d.parentId !== docId
      );
      if (remaining.length === 0) return prev;
      const nextActive =
        prev.activeDocId === docId || !remaining.some((d) => d.id === prev.activeDocId)
          ? remaining[0].id
          : prev.activeDocId;
      return {
        ...prev,
        documents: remaining,
        activeDocId: nextActive,
      };
    });
  };

  return (
    <div className={`w-screen h-screen flex overflow-hidden ${isDark ? "dark" : ""}`}>
      {sidebarOpen && (
        <Sidebar
          documents={workspace.documents}
          activeDocId={activeDoc.id}
          isDark={isDark}
          onSelectDoc={(id) =>
            setWorkspace((prev) => ({ ...prev, activeDocId: id }))
          }
          onCreateDoc={(folder) => handleCreateDoc(folder)}
          onOpenDailyNote={handleOpenDailyNote}
          onDeleteDoc={handleDeleteDoc}
          onOpenSearch={() => setPaletteOpen(true)}
        />
      )}

      <EditorCanvas
        doc={activeDoc}
        allDocs={workspace.documents}
        breadcrumbs={breadcrumbs}
        sidebarOpen={sidebarOpen}
        inspectorOpen={inspectorOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        onToggleInspector={() => setInspectorOpen((v) => !v)}
        onUpdateDoc={handleUpdateDoc}
        onSelectDoc={(id) =>
          setWorkspace((prev) => ({ ...prev, activeDocId: id }))
        }
        onCreateSubpage={handleCreateSubpage}
      />

      {inspectorOpen && (
        <InspectorPanel
          doc={activeDoc}
          allDocs={workspace.documents}
          onUpdateDoc={handleUpdateDoc}
        />
      )}

      <CommandPalette
        open={paletteOpen}
        isDark={isDark}
        documents={workspace.documents}
        onClose={() => setPaletteOpen(false)}
        onSelectDoc={(id) =>
          setWorkspace((prev) => ({ ...prev, activeDocId: id }))
        }
        onCreateDoc={(title) => handleCreateDoc("我的文档", title)}
      />
    </div>
  );
}
