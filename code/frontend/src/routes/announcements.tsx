import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Megaphone } from "lucide-react";
import { useState } from "react";

import { EmptyState, ListSkeleton } from "@/components/empty-state";
import { ItemCard } from "@/components/item-card";
import { PageHeader } from "@/components/page-header";
import { chatsQuery, itemsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/announcements")({
  head: () => ({
    meta: [
      { title: "Announcements · Chat Detective" },
      {
        name: "description",
        content: "Important notices from your campus WhatsApp groups, pulled out of the noise.",
      },
      { property: "og:title", content: "Announcements · Chat Detective" },
      {
        property: "og:description",
        content: "Important notices from your campus WhatsApp groups, pulled out of the noise.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnnouncementsPage,
});

const VIEWS = [
  { id: "unread", label: "To review" },
  { id: "all", label: "All" },
] as const;

function AnnouncementsPage() {
  const [view, setView] = useState<(typeof VIEWS)[number]["id"]>("unread");
  const { data: items } = useQuery(itemsQuery);
  const { data: chats } = useQuery(chatsQuery);

  const announcements = items
    ?.filter((item) => item.category === "announcement")
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return (a.date ?? "9999").localeCompare(b.date ?? "9999");
    });
  const visible = announcements?.filter((item) => view === "all" || !item.completed);

  return (
    <>
      <PageHeader
        title="Announcements"
        description="Notices and updates you shouldn't miss. Tick one off once you've read it."
        actions={
          <div role="group" aria-label="Show" className="flex rounded-md border border-border bg-card p-0.5">
            {VIEWS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={view === option.id}
                onClick={() => setView(option.id)}
                className={cn(
                  "cursor-pointer rounded px-3 py-1 text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground",
                  view === option.id && "bg-secondary font-medium text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        }
      />

      {visible === undefined ? (
        <ListSkeleton rows={3} />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title={view === "unread" ? "You're all caught up" : "No announcements yet"}
          description={
            view === "unread"
              ? "Every announcement has been reviewed. New ones appear here after your next analysis."
              : "Analyze a group chat and important notices will be collected here."
          }
        />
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
    </>
  );
}
