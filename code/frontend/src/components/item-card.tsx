import { CalendarDays, Check, MessageSquareQuote } from "lucide-react";

import { CategoryPill, isOverdue, Pill, PriorityPill, StatusPill } from "@/components/pill";
import { formatDate, relativeDue } from "@/lib/format";
import { useToggleItem } from "@/lib/queries";
import type { ExtractedItem } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CompleteToggle({ item }: { item: ExtractedItem }) {
  const toggle = useToggleItem();
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={item.completed}
      aria-label={`Mark "${item.title}" as completed`}
      onClick={() => toggle.mutate({ id: item.id, completed: !item.completed })}
      className={cn(
        "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all duration-150 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden active:scale-90",
        item.completed
          ? "border-success bg-success text-primary-foreground"
          : "border-foreground/25 bg-card text-transparent hover:border-primary hover:text-primary/50",
      )}
    >
      <Check className="size-3" strokeWidth={3} aria-hidden />
    </button>
  );
}

export function ItemCard({ item, chatName }: { item: ExtractedItem; chatName: string | undefined }) {
  return (
    <article
      className={cn(
        "group rounded-lg border border-border bg-card p-4 shadow-card transition-[border-color,box-shadow] duration-200 hover:border-foreground/15 hover:shadow-sm",
        item.completed && "bg-card/60",
      )}
    >
      <div className="flex items-start gap-3">
        <div className="pt-0.5">
          <CompleteToggle item={item} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <h3
              className={cn(
                "min-w-0 text-sm font-medium text-foreground",
                item.completed && "text-muted-foreground line-through decoration-foreground/20",
              )}
            >
              {item.title}
            </h3>
            <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5">
              <PriorityPill priority={item.priority} />
              <StatusPill item={item} />
            </div>
          </div>

          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.description}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <CategoryPill category={item.category} />
            {item.subject ? <Pill tone="accent">{item.subject}</Pill> : null}
            <span
              className={cn(
                "inline-flex items-center gap-1.5 pl-1 text-xs text-muted-foreground",
                isOverdue(item) && "text-danger-ink",
              )}
            >
              <CalendarDays className="size-3.5" aria-hidden />
              {item.date ? (
                <>
                  <span className="font-medium text-foreground/80">{formatDate(item.date)}</span>
                  <span>· {relativeDue(item.date)}</span>
                </>
              ) : (
                "No date mentioned"
              )}
            </span>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-md bg-secondary/70 px-3 py-2">
            <MessageSquareQuote className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            <p className="min-w-0 text-xs leading-relaxed text-muted-foreground">
              <span className="line-clamp-2 text-foreground/70">“{item.sourceMessage}”</span>
              <span className="mt-0.5 block">
                <span className="font-medium text-foreground/80">{item.sender}</span>
                {chatName ? ` · ${chatName}` : ""}
              </span>
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
