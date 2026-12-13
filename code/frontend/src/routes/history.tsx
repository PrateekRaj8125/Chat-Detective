import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, History, MessagesSquare, ScanSearch } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { PageHeader, Panel } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatFullDate, timeAgo } from "@/lib/format";
import { chatsQuery } from "@/lib/queries";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Chat History · Chat Detective" },
      {
        name: "description",
        content: "Every WhatsApp group chat you've analyzed with Chat Detective, ready to reopen.",
      },
      { property: "og:title", content: "Chat History · Chat Detective" },
      {
        property: "og:description",
        content: "Every WhatsApp group chat you've analyzed with Chat Detective, ready to reopen.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { data: chats } = useQuery(chatsQuery);

  return (
    <>
      <PageHeader
        title="Chat History"
        description="Previously analyzed conversations. Reopen one to see what was found."
        actions={
          <Button asChild variant="outline" className="shadow-none">
            <Link to="/analyze">
              <ScanSearch />
              Analyze new chat
            </Link>
          </Button>
        }
      />

      {chats === undefined ? (
        <Panel className="divide-y divide-border">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex items-center gap-4 px-5 py-4">
              <Skeleton className="size-9 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-8 w-20" />
            </div>
          ))}
        </Panel>
      ) : chats.length === 0 ? (
        <EmptyState
          icon={History}
          title="No chats analyzed yet"
          description="Your analyzed conversations will be listed here."
        />
      ) : (
        <Panel className="overflow-hidden">
          <div className="hidden grid-cols-[minmax(0,2.2fr)_1fr_0.8fr_0.8fr_1fr_auto] gap-4 border-b border-border bg-secondary/40 px-5 py-2.5 text-xs font-medium text-muted-foreground md:grid">
            <span>Group</span>
            <span>Uploaded</span>
            <span>Messages</span>
            <span>Extracted</span>
            <span>Last analyzed</span>
            <span className="w-[84px]" />
          </div>
          <ul className="divide-y divide-border">
            {chats.map((chat) => (
              <li
                key={chat.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-3.5 transition-colors hover:bg-secondary/40 md:grid-cols-[minmax(0,2.2fr)_1fr_0.8fr_0.8fr_1fr_auto]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-soft">
                    <MessagesSquare className="size-4 text-primary" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{chat.groupName}</p>
                    <p className="truncate text-xs text-muted-foreground">{chat.fileName}</p>
                  </div>
                </div>
                <span className="hidden text-[13px] text-foreground/80 md:block">
                  {formatFullDate(chat.uploadedAt)}
                </span>
                <span className="hidden text-[13px] text-foreground/80 tabular-nums md:block">
                  {chat.messageCount.toLocaleString("en-IN")}
                </span>
                <span className="hidden text-[13px] text-foreground/80 tabular-nums md:block">
                  {chat.itemCount} {chat.itemCount === 1 ? "task" : "tasks"}
                </span>
                <span className="hidden text-[13px] text-muted-foreground md:block">
                  {timeAgo(chat.lastAnalyzedAt)}
                </span>
                <Button asChild variant="ghost" size="sm" className="group w-[84px] text-foreground/80">
                  <Link to="/tasks" search={{ chat: chat.id }} aria-label={`Reopen ${chat.groupName}`}>
                    Reopen
                    <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                <p className="col-span-2 text-xs text-muted-foreground md:hidden">
                  {formatFullDate(chat.uploadedAt)} · {chat.messageCount.toLocaleString("en-IN")} messages ·{" "}
                  {chat.itemCount} tasks · analyzed {timeAgo(chat.lastAnalyzedAt).toLowerCase()}
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
