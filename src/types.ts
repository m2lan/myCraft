export type BlockType =
  | "paragraph"
  | "h1"
  | "h2"
  | "h3"
  | "todo"
  | "bullet"
  | "callout"
  | "quote"
  | "code"
  | "divider"
  | "subpage";

export type PaperTheme = "clean" | "cream" | "slate" | "night";
export type FontStyle = "sans" | "serif" | "mono";
export type CoverPreset =
  | "none"
  | "aurora"
  | "sunset"
  | "ocean"
  | "forest"
  | "graphite";

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
  accent?: "blue" | "amber" | "emerald" | "rose";
  language?: string;
  subpageId?: string;
}

export interface CraftDocument {
  id: string;
  title: string;
  icon: string;
  folder: string;
  parentId: string | null;
  isDailyNote?: boolean;
  dailyDate?: string; // YYYY-MM-DD
  favorite: boolean;
  cover: CoverPreset;
  paperTheme: PaperTheme;
  fontStyle: FontStyle;
  wideWidth: boolean;
  blocks: Block[];
  createdAt: number;
  updatedAt: number;
}

export interface WorkspaceState {
  version: number;
  documents: CraftDocument[];
  activeDocId: string;
}
