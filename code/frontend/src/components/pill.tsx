import type { ReactNode } from "react";
import { CalendarDays, FileText, GraduationCap, Megaphone } from "lucide-react";

import { daysUntil } from "@/lib/format";
import { CATEGORY_LABEL, type Category, type ExtractedItem, type Priority } from "@/lib/types";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "accent" | "success" | "warning" | "danger";

const TONES: Record<Tone, string> = {
  neutral: "bg-secondary text-foreground/70",
  accent: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success-ink",
  warning: "bg-warning-soft text-warning-ink",
  danger: "bg-danger-soft text-danger-ink",
};

export function Pill({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1.5 rounded-md px-2 text-xs font-medium whitespace-nowrap",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export const CATEGORY_ICON = {
  assignment: FileText,
  exam: GraduationCap,
  event: CalendarDays,
  announcement: Megaphone,
} as const satisfies Record<Category, unknown>;

export function CategoryPill({ category }: { category: Category }) {
  const Icon = CATEGORY_ICON[category];
  return (
    <Pill>
      <Icon className="size-3" aria-hidden />
      {CATEGORY_LABEL[category]}
    </Pill>
  );
}

const PRIORITY: Record<Priority, { label: string; dot: string }> = {
  high: { label: "High", dot: "bg-destructive" },
  medium: { label: "Medium", dot: "bg-warning" },
  low: { label: "Low", dot: "bg-muted-foreground/50" },
};

export function PriorityPill({ priority }: { priority: Priority }) {
  const { label, dot } = PRIORITY[priority];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap text-foreground/70">
      <span className={cn("size-1.5 rounded-full", dot)} aria-hidden />
      {label}
      <span className="sr-only"> priority</span>
    </span>
  );
}

export function isOverdue(item: ExtractedItem): boolean {
  return !item.completed && item.date !== null && daysUntil(item.date) < 0;
}

export function StatusPill({ item }: { item: ExtractedItem }) {
  if (item.completed) return <Pill tone="success">Completed</Pill>;
  if (isOverdue(item)) return <Pill tone="danger">Overdue</Pill>;
  if (item.date !== null && daysUntil(item.date) <= 2) return <Pill tone="warning">Due soon</Pill>;
  return <Pill>Pending</Pill>;
}
