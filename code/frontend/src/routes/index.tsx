import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ListChecks,
  Megaphone,
  MessagesSquare,
  ScanSearch,
  Sparkles,
} from "lucide-react";
import type { ComponentType } from "react";

import { EmptyState } from "@/components/empty-state";
import { CompleteToggle } from "@/components/item-card";
import { PageHeader, Panel } from "@/components/page-header";
import { Pill, PriorityPill, StatusPill } from "@/components/pill";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { daysUntil, formatDate, relativeDue, timeAgo } from "@/lib/format";
import { activityQuery, chatsQuery, itemsQuery } from "@/lib/queries";
import type { ActivityEntry } from "@/lib/types";
import { cn } from "@/lib/utils";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard · Chat Detective" },
      {
        name: "description",
        content:
          "Your campus WhatsApp groups at a glance: pending tasks, upcoming deadlines and important announcements.",
      },
      { property: "og:title", content: "Dashboard · Chat Detective" },
      {
        property: "og:description",
        content:
          "Your campus WhatsApp groups at a glance: pending tasks, upcoming deadlines and important announcements.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number | undefined;
  hint: string;
  icon: ComponentType<{ className?: string }>;
  tone: "accent" | "warning" | "success" | "neutral";
}) {
  const dot = {
    accent: "bg-primary",
    warning: "bg-warning",
    success: "bg-success",
    neutral: "bg-muted-foreground/50",
  }[tone];
  return (
    <div className="rounded-lg border border-border bg-card p-4 shadow-card transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-px hover:border-foreground/15 hover:shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[13px] text-muted-foreground">{label}</p>
        <Icon className="size-4 shrink-0 text-muted-foreground/70" />
      </div>
      {value === undefined ? (
        <Skeleton className="mt-3 h-8 w-12" />
      ) : (
        <p className="mt-2 text-[28px] leading-9 font-semibold tracking-tight text-foreground tabular-nums">
          {value}
        </p>
      )}
      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className={cn("size-1.5 rounded-full", dot)} aria-hidden />
        {hint}
      </p>
    </div>
  );
}

const ACTIVITY_ICON: Record<ActivityEntry["kind"], ComponentType<{ className?: string }>> = {
  analyzed: MessagesSquare,
  extracted: Sparkles,
  completed: CheckCircle2,
};

function Dashboard() {
  const { data: items } = useQuery(itemsQuery);
  const { data: chats } = useQuery(chatsQuery);
  const { data: activity } = useQuery(activityQuery);

  const pending = items?.filter((item) => !item.completed);
  const pendingTasks = pending?.filter((item) => item.category !== "announcement");
  const deadlines = items
    ?.filter((item) => item.category === "assignment" || item.category === "exam")
    .filter((item) => item.date !== null)
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return (a.date ?? "").localeCompare(b.date ?? "");
    });
  const upcoming = deadlines?.filter(
    (item) => !item.completed && item.date !== null && daysUntil(item.date) >= 0,
  );
  const thisWeek = upcoming?.filter((item) => item.date !== null && daysUntil(item.date) <= 7);
  const announcements = pending?.filter((item) => item.category === "announcement");
  const totalMessages = chats?.reduce((sum, chat) => sum + chat.messageCount, 0) ?? 0;

  return (
    <>
      <PageHeader
        title="Good morning! Here's what's happening in your campus groups."
        description="Your important conversations, organized automatically."
        actions={
          <Button asChild className="shadow-none transition-transform active:scale-[0.98]">
            <Link to="/analyze">
              <ScanSearch />
              Analyze chat
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total Chats Analyzed"
          value={chats?.length}
          hint={`${totalMessages.toLocaleString("en-IN")} messages read`}
          icon={MessagesSquare}
          tone="accent"
        />
        <StatCard
          label="Pending Tasks"
          value={pendingTasks?.length}
          hint={`${pendingTasks?.filter((item) => item.priority === "high").length ?? 0} high priority`}
          icon={ListChecks}
          tone="warning"
        />
        <StatCard
          label="Upcoming Deadlines"
          value={upcoming?.length}
          hint={`${thisWeek?.length ?? 0} in the next 7 days`}
          icon={CalendarClock}
          tone="neutral"
        />
        <StatCard
          label="Important Announcements"
          value={announcements?.length}
          hint={`${announcements?.filter((item) => item.priority === "high").length ?? 0} need attention`}
          icon={Megaphone}
          tone="success"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel>
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <h2 className="text-sm font-medium text-foreground">Upcoming Deadlines</h2>
            <Link
              to="/tasks"
              className="group inline-flex items-center gap-1 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
            >
              View all
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          {deadlines === undefined ? (
            <div className="space-y-4 p-5">
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="flex items-center gap-3">
                  <Skeleton className="size-5 rounded-full" />
                  <Skeleton className="h-4 flex-1" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
            </div>
          ) : deadlines.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={CalendarClock}
                title="No deadlines yet"
                description="Analyze a group chat and assignments and exams will show up here."
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {deadlines.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-5 py-3 transition-colors hover:bg-secondary/50 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto_auto] sm:gap-x-4"
                >
                  <CompleteToggle item={item} />
                  <div className="min-w-0">
                    <p
                      className={cn(
                        "text-sm font-medium text-foreground",
                        item.completed && "text-muted-foreground line-through decoration-foreground/20",
                      )}
                    >
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {item.subject ?? "General"} · {item.category === "exam" ? "Exam" : "Assignment"}
                    </p>
                  </div>
                  <div className="col-start-2 text-xs sm:col-start-auto sm:w-24 sm:text-right">
                    <span className="font-medium text-foreground/80">
                      {item.date ? formatDate(item.date) : "—"}
                    </span>
                    <span className="text-muted-foreground sm:block">
                      <span className="sm:hidden"> · </span>
                      {item.date ? relativeDue(item.date) : ""}
                    </span>
                  </div>
                  <div className="col-start-2 flex items-center gap-3 sm:contents">
                    <span className="sm:w-16">
                      <PriorityPill priority={item.priority} />
                    </span>
                    <span className="sm:flex sm:w-24 sm:justify-end">
                      <StatusPill item={item} />
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <div className="border-b border-border px-5 py-3.5">
            <h2 className="text-sm font-medium text-foreground">Recent Activity</h2>
          </div>
          {activity === undefined ? (
            <div className="space-y-5 p-5">
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="flex gap-3">
                  <Skeleton className="size-7 rounded-md" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <ol className="px-5 py-4">
              {activity.slice(0, 6).map((entry, index, list) => {
                const Icon = ACTIVITY_ICON[entry.kind];
                return (
                  <li key={entry.id} className="relative flex gap-3 pb-5 last:pb-0">
                    {index < list.length - 1 ? (
                      <span className="absolute top-8 bottom-1 left-3.5 w-px bg-border" aria-hidden />
                    ) : null}
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-background",
                        entry.kind === "analyzed" && "border-transparent bg-primary-soft",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-3.5 text-muted-foreground",
                          entry.kind === "analyzed" && "text-primary",
                          entry.kind === "completed" && "text-success",
                        )}
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-[13px] font-medium text-foreground">{entry.title}</p>
                        <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(entry.at)}</span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">{entry.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </Panel>
      </div>

      {chats && chats.length > 0 ? (
        <p className="mt-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          Watching
          {chats.slice(0, 4).map((chat) => (
            <Pill key={chat.id}>{chat.groupName}</Pill>
          ))}
        </p>
      ) : null}
    </>
  );
}
