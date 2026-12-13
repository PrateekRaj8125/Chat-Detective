import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { PageHeader, Panel } from "@/components/page-header";
import { Pill } from "@/components/pill";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { BACKEND_CONNECTED, chatService } from "@/services/chat-service";
import { API_BASE_URL } from "@/services/http";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings · Chat Detective" },
      { name: "description", content: "Manage your Chat Detective preferences and backend connection." },
      { property: "og:title", content: "Settings · Chat Detective" },
      {
        property: "og:description",
        content: "Manage your Chat Detective preferences and backend connection.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function Row({ title, detail, children }: { title: string; detail: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="mt-0.5 text-[13px] text-muted-foreground">{detail}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

const PREFERENCES = [
  { id: "deadlines", title: "Deadline reminders", detail: "Highlight items due within two days." },
  { id: "announcements", title: "Announcement alerts", detail: "Flag new high-priority notices first." },
  { id: "completed", title: "Hide completed items", detail: "Keep finished work out of the dashboard." },
] as const;

function SettingsPage() {
  const queryClient = useQueryClient();
  const [preferences, setPreferences] = useState<Record<string, boolean>>({
    deadlines: true,
    announcements: true,
    completed: false,
  });

  const reset = useMutation({
    mutationFn: chatService.resetSampleData,
    onSuccess: () => {
      void queryClient.invalidateQueries();
      toast.success("Sample data restored");
    },
  });

  return (
    <>
      <PageHeader title="Settings" description="Preferences and connection details for Chat Detective." />

      <div className="max-w-3xl space-y-8">
        <div>
          <h2 className="mb-3 text-[13px] font-medium text-muted-foreground">Profile</h2>
          <Panel className="flex items-center gap-4 px-5 py-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
              HP
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">Harshit Prasad</p>
              <p className="text-[13px] text-muted-foreground">Student</p>
            </div>
          </Panel>
        </div>

        <div>
          <h2 className="mb-3 text-[13px] font-medium text-muted-foreground">Preferences</h2>
          <Panel className="divide-y divide-border">
            {PREFERENCES.map((preference) => (
              <Row key={preference.id} title={preference.title} detail={preference.detail}>
                <Switch
                  aria-label={preference.title}
                  checked={preferences[preference.id] ?? false}
                  onCheckedChange={(checked) => {
                    setPreferences((current) => ({ ...current, [preference.id]: checked }));
                    toast.success(`${preference.title} ${checked ? "on" : "off"}`, {
                      description: "Kept for this session only.",
                    });
                  }}
                />
              </Row>
            ))}
          </Panel>
        </div>

        <div>
          <h2 className="mb-3 text-[13px] font-medium text-muted-foreground">Backend</h2>
          <Panel className="divide-y divide-border">
            <Row
              title="Connection"
              detail={
                BACKEND_CONNECTED
                  ? "Live data from your Chat Detective backend."
                  : "Showing sample data until the backend's API is connected."
              }
            >
              {BACKEND_CONNECTED ? <Pill tone="success">Connected</Pill> : <Pill tone="warning">Sample data</Pill>}
            </Row>
            <Row title="Backend address" detail="Set with the VITE_API_BASE_URL environment variable.">
              <code className="rounded-md bg-secondary px-2 py-1 font-mono text-xs text-foreground/80">
                {API_BASE_URL ?? "Not set"}
              </code>
            </Row>
            {BACKEND_CONNECTED ? null : (
              <Row title="Sample data" detail="Undo your changes and restore the original sample chats.">
                <Button
                  variant="outline"
                  size="sm"
                  className="shadow-none"
                  disabled={reset.isPending}
                  onClick={() => reset.mutate()}
                >
                  <RotateCcw />
                  Reset
                </Button>
              </Row>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
