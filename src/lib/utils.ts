import { CraftDocument, CoverPreset, PaperTheme } from "../types";

// Safari 15 safe unique ID generator (no reliance on crypto.randomUUID)
export function genId(prefix = "id"): string {
  const rand = Math.random().toString(36).slice(2, 9);
  const time = Date.now().toString(36);
  return `${prefix}_${time}_${rand}`;
}

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatRelativeDate(ts: number): string {
  const d = new Date(ts);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${m}/${day} ${hh}:${mm}`;
}

export const COVER_STYLES: Record<CoverPreset, { label: string; className: string }> = {
  none: { label: "无封面", className: "" },
  aurora: {
    label: "极光蓝",
    className: "bg-gradient-to-r from-indigo-500 via-sky-500 to-teal-400",
  },
  sunset: {
    label: "落日橘",
    className: "bg-gradient-to-r from-rose-400 via-orange-400 to-amber-300",
  },
  ocean: {
    label: "深海青",
    className: "bg-gradient-to-r from-slate-800 via-blue-800 to-cyan-700",
  },
  forest: {
    label: "松林绿",
    className: "bg-gradient-to-r from-emerald-700 via-teal-600 to-lime-500",
  },
  graphite: {
    label: "石墨灰",
    className: "bg-gradient-to-r from-zinc-800 via-neutral-700 to-stone-600",
  },
};

export const PAPER_STYLES: Record<
  PaperTheme,
  {
    label: string;
    canvasBg: string;
    cardBg: string;
    textPrimary: string;
    textMuted: string;
    border: string;
    isDark: boolean;
  }
> = {
  clean: {
    label: "纯净白",
    canvasBg: "bg-[#F5F6F8]",
    cardBg: "bg-white",
    textPrimary: "text-slate-900",
    textMuted: "text-slate-500",
    border: "border-slate-200/80",
    isDark: false,
  },
  cream: {
    label: "暖纸米",
    canvasBg: "bg-[#F3EFE6]",
    cardBg: "bg-[#FBF9F4]",
    textPrimary: "text-stone-900",
    textMuted: "text-stone-500",
    border: "border-stone-200/90",
    isDark: false,
  },
  slate: {
    label: "冷灰蓝",
    canvasBg: "bg-[#ECEFF4]",
    cardBg: "bg-[#F8FAFC]",
    textPrimary: "text-slate-900",
    textMuted: "text-slate-500",
    border: "border-slate-200",
    isDark: false,
  },
  night: {
    label: "深邃夜",
    canvasBg: "bg-[#111318]",
    cardBg: "bg-[#181B22]",
    textPrimary: "text-slate-100",
    textMuted: "text-slate-400",
    border: "border-slate-800",
    isDark: true,
  },
};

export function documentToMarkdown(
  doc: CraftDocument,
  allDocs: CraftDocument[]
): string {
  const lines: string[] = [];
  lines.push(`# ${doc.icon ? doc.icon + " " : ""}${doc.title}`);
  lines.push("");

  for (const b of doc.blocks) {
    switch (b.type) {
      case "h1":
        lines.push(`# ${b.content}`);
        break;
      case "h2":
        lines.push(`## ${b.content}`);
        break;
      case "h3":
        lines.push(`### ${b.content}`);
        break;
      case "todo":
        lines.push(`- [${b.checked ? "x" : " "}] ${b.content}`);
        break;
      case "bullet":
        lines.push(`- ${b.content}`);
        break;
      case "quote":
        lines.push(`> ${b.content}`);
        break;
      case "callout":
        lines.push(`> **Note:** ${b.content}`);
        break;
      case "code":
        lines.push("```" + (b.language || ""));
        lines.push(b.content);
        lines.push("```");
        break;
      case "divider":
        lines.push("---");
        break;
      case "subpage": {
        const child = allDocs.find((d) => d.id === b.subpageId);
        lines.push(`- 📄 **${child ? child.title : b.content || "子页面"}**`);
        break;
      }
      default:
        lines.push(b.content);
        break;
    }
    lines.push("");
  }

  return lines.join("\n").trim() + "\n";
}
