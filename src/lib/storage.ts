import { WorkspaceState } from "../types";

const LOCAL_STORAGE_KEY = "mycraft_workspace_v1";

export function isTauriRuntime(): boolean {
  return (
    typeof window !== "undefined" &&
    ("__TAURI_INTERNALS__" in window || "__TAURI__" in window)
  );
}

export async function loadWorkspace(): Promise<WorkspaceState | null> {
  if (isTauriRuntime()) {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const raw = await invoke<string | null>("load_workspace");
      if (raw) {
        return JSON.parse(raw) as WorkspaceState;
      }
    } catch (err) {
      console.error("Failed to load workspace via Tauri IPC:", err);
    }
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as WorkspaceState;
    }
  } catch (err) {
    console.error("Failed to load workspace from localStorage:", err);
  }
  return null;
}

export async function saveWorkspace(state: WorkspaceState): Promise<void> {
  const serialized = JSON.stringify(state, null, 2);

  if (isTauriRuntime()) {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      await invoke("save_workspace", { payload: serialized });
    } catch (err) {
      console.error("Failed to save workspace via Tauri IPC:", err);
    }
  }

  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, serialized);
  } catch (err) {
    console.error("Failed to save workspace to localStorage:", err);
  }
}

export async function exportMarkdownFile(
  filename: string,
  content: string
): Promise<string> {
  if (isTauriRuntime()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const savedPath = await invoke<string>("export_markdown", {
      filename,
      content,
    });
    return `已导出至：${savedPath}`;
  }

  // Browser fallback download
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".md") ? filename : `${filename}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return `已下载 ${a.download}`;
}
