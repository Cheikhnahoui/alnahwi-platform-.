import {
  BookOpen,
  FileText,
  Feather,
  Headphones,
  Lightbulb,
  Mic,
  NotepadText,
  type LucideIcon,
} from "lucide-react";

export type TypeUi = {
  Icon: LucideIcon;
  /** Icon of the round action button on a material card. */
  action: "play" | "file" | "feather";
};

const NEUTRAL: TypeUi = {
  Icon: FileText,
  action: "file",
};

export const TYPE_UI: Record<string, TypeUi> = {
  lecture: {
    Icon: Mic,
    action: "play",
  },
  lesson: {
    Icon: BookOpen,
    action: "play",
  },
  audio: {
    Icon: Headphones,
    action: "play",
  },
  research: {
    Icon: FileText,
    action: "file",
  },
  article: {
    Icon: NotepadText,
    action: "file",
  },
  book: NEUTRAL,
  participation: { ...NEUTRAL, action: "play" },
  seminar: { ...NEUTRAL, action: "play" },
  khawatir: {
    Icon: Lightbulb,
    action: "file",
  },
  poem: {
    Icon: Feather,
    action: "feather",
  },
};

export function typeUi(key: string): TypeUi {
  return TYPE_UI[key] ?? NEUTRAL;
}
