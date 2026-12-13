import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ListChecks, ScanSearch, SearchX, X } from "lucide-react";
import { z } from "zod";

import { EmptyState, ListSkeleton } from "@/components/empty-state";
import { ItemCard } from "@/components/item-card";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { daysUntil } from "@/lib/format";
import { chatsQuery, itemsQuery } from "@/lib/queries";
import type { Category, ExtractedItem } from "@/lib/types";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  tab: z.string().optional(),
  status: z.string().optional(),
  when: z.string().optional(),
  chat: z.string().optional(),
});

export const Route = createFileRoute("/tasks")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Extracted Tasks · Chat Detective" },
      {
        name: "description",
        content:
          "Every assignment, exam, event and announcement Chat Detective found in your group chats, in one filterable list.",
      },
      { property: "og:title", content: "Extracted Tasks · Chat Detective" },
      {
        property: "og:description",
        content:
          "Every assignment, exam, event and announcement Chat Detective found in your group chats, in one filterable list.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TasksPage,
});

const TABS: { id: string; label: string; category: Category | null }[] = [
  { id: "all", label: "All", category: null },
  { id: "assignments", label: "Assignments", category: "assignment" },
  { id: "exams", label: "Exams", category: "exam" },
  { id: "events", label: "Events", category: "event" },
  { id: "announcements", label: "Announcements", category: "announcement" },
];

const STATUS_OPTIONS = [
  { id: "all", label: "All statuses" },
  { id: "pending", label: "Pending" },
  { id: "completed", label: "Completed" },
];

const WHEN_OPTIONS = [
  { id: "any", label: "Any date" },
  { id: "overdue", label: "Overdue" },
  { id: "week", label: "Next 7 days" },
  { id: "month", label: "Next 30 days" },
  { id: "none", label: "No date" },
];

function matchesWhen(item: ExtractedItem, when: string): boolean {
  if (when === "any") return true;
  if (item.date === null) return when === "none";
  const days = daysUntil(item.date);
  if (when === "overdue") return days < 0 && !item.completed;
  if (when === "week") return days >= 0 && days <= 7;
  if (when === "month") return days >= 0 && days <= 30;
  return false;
}

function TasksPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: items } = useQuery(itemsQuery);
  const { data: chats } = useQuery(chatsQuery);

  const tab = TABS.find((candidate) => candidate.id === search.tab) ?? TABS[0];
  const status = STATUS_OPTIONS.some((option) => option.id === search.status)
    ? (search.status ?? "all")
    : "all";
  const when = WHEN_OPTIONS.some((option) => option.id === search.when)
    ? (search.when ?? "any")
    : "any";
  const chat = chats?.find((candidate) => candidate.id === search.chat);

  const update = (patch: z.infer<typeof searchSchema>) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });

  const filtered = items
    ?.filter((item) => !search.chat || item.chatId === search.chat)
    .filter((item) => status === "all" || (status === "completed") === item.completed)
    .filter((item) => matchesWhen(item, when))
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return (a.date ?? "9999").localeCompare(b.date ?? "9999");
    });
  const visible = filtered?.filter((item) => !tab?.category || item.category === tab.category);
  const hasFilters = status !== "all" || when !== "any" || Boolean(search.chat);

  return (
    <>
      <PageHeader
        title="Extracted Tasks"
        description="Everything Chat Detective found in your groups, ready to act on."
      />

      <div className="flex flex-col gap-3 border-b border-border lg:flex-row lg:items-end lg:justify-between">
        <div role="tablist" aria-label="Category" className="-mb-px flex gap-1 overflow-x-auto">
          {TABS.map((candidate) => {
            const selected = candidate.id === tab?.id;
            const count = filtered?.filter(
              (item) => !candidate.category || item.category === candidate.category,
            ).length;
            return (
              <button
                key={candidate.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => update({ tab: candidate.id === "all" ? undefined : candidate.id })}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 border-b-2 border-transparent px-3 py-2.5 text-sm whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
                  selected && "border-primary font-medium text-foreground",
                )}
              >
                {candidate.label}
                {count !== undefined ? (
                  <span
                    className={cn(
                      "rounded px-1.5 text-[11px] tabular-nums",
                      selected ? "bg-primary-soft text-primary" : "bg-secondary text-muted-foreground",
                    )}
                  >
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 pb-2">
          <Select value={when} onValueChange={(value) => update({ when: value === "any" ? undefined : value })}>
            <SelectTrigger aria-label="Filter by date" className="h-8 w-[140px] bg-card text-[13px] shadow-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {WHEN_OPTIONS.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={status}
            onValueChange={(value) => update({ status: value === "all" ? undefined : value })}
          >
            <SelectTrigger aria-label="Filter by status" className="h-8 w-[140px] bg-card text-[13px] shadow-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {search.chat ? (
        <div className="mt-4 flex items-center gap-2 text-[13px] text-muted-foreground">
          Showing items from
          <span className="inline-flex items-center gap-1 rounded-md bg-primary-soft py-0.5 pr-1 pl-2 font-medium text-primary">
            {chat?.groupName ?? "this chat"}
            <button
              type="button"
              onClick={() => update({ chat: undefined })}
              aria-label="Show items from all chats"
              className="cursor-pointer rounded p-0.5 transition-colors hover:bg-primary/15"
            >
              <X className="size-3" />
            </button>
          </span>
        </div>
      ) : null}

      <div className="mt-5">
        {visible === undefined ? (
          <ListSkeleton />
        ) : visible.length === 0 ? (
          hasFilters || tab?.category ? (
            <EmptyState
              icon={SearchX}
              title="Nothing matches these filters"
              description="Try a different category, date range or status."
              action={
                <Button variant="outline" size="sm" asChild className="shadow-none">
                  <Link to="/tasks">Clear filters</Link>
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={ListChecks}
              title="No extracted items yet"
              description="Analyze a WhatsApp group chat and the important parts will appear here."
              action={
                <Button size="sm" asChild className="shadow-none">
                  <Link to="/analyze">
                    <ScanSearch />
                    Analyze a chat
                  </Link>
                </Button>
              }
            />
          )
        ) : (
          <div className="space-y-3">
            {visible.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                chatName={chats?.find((candidate) => candidate.id === item.chatId)?.groupName}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
