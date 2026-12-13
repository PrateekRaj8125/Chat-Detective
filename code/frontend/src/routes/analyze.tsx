import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, FileText, Loader2, RotateCcw, ScanSearch, UploadCloud, X } from "lucide-react";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { toast } from "sonner";

import { PageHeader, Panel } from "@/components/page-header";
import { CATEGORY_ICON, CategoryPill, PriorityPill } from "@/components/pill";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";
import { parseWhatsAppChat } from "@/lib/whatsapp";
import { chatService } from "@/services/chat-service";

export const Route = createFileRoute("/analyze")({
  head: () => ({
    meta: [
      { title: "Analyze Chat · Chat Detective" },
      {
        name: "description",
        content:
          "Upload a WhatsApp group export and let Chat Detective find the deadlines, exams and announcements inside.",
      },
      { property: "og:title", content: "Analyze Chat · Chat Detective" },
      {
        property: "og:description",
        content:
          "Upload a WhatsApp group export and let Chat Detective find the deadlines, exams and announcements inside.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnalyzePage,
});

const MAX_BYTES = 10 * 1024 * 1024;
const STEPS = [
  "Reading messages",
  "Finding deadlines and exams",
  "Spotting announcements and events",
  "Organizing results",
];
const SUMMARY: { category: Category; label: string }[] = [
  { category: "assignment", label: "Assignments" },
  { category: "exam", label: "Exams" },
  { category: "event", label: "Events" },
  { category: "announcement", label: "Announcements" },
];

interface LoadedFile {
  name: string;
  text: string;
  messageCount: number;
}

function AnalyzePage() {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<LoadedFile | null>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);

  const analysis = useMutation({
    mutationFn: chatService.analyzeChat,
    onSuccess: (result) => {
      setProgress(100);
      void queryClient.invalidateQueries();
      toast.success("Analysis complete", {
        description: `${result.items.length} item${result.items.length === 1 ? "" : "s"} found in ${result.chat.groupName}`,
      });
    },
    onError: (error) => {
      setProgress(0);
      toast.error("Analysis failed", { description: error.message });
    },
  });

  useEffect(() => {
    if (!analysis.isPending) return;
    const timer = setInterval(() => setProgress((value) => value + (94 - value) * 0.07), 120);
    return () => clearInterval(timer);
  }, [analysis.isPending]);

  const load = (name: string, text: string): LoadedFile | null => {
    const messageCount = parseWhatsAppChat(text).length;
    if (messageCount === 0) {
      toast.error("This doesn't look like a WhatsApp export", {
        description: "Export the chat from WhatsApp as a .txt file without media and try again.",
      });
      return null;
    }
    const loaded = { name, text, messageCount };
    setFile(loaded);
    return loaded;
  };

  const pick = async (picked: File | undefined) => {
    if (!picked) return;
    if (!picked.name.toLowerCase().endsWith(".txt")) {
      toast.error("Unsupported file", { description: "Please upload the .txt file WhatsApp exports." });
      return;
    }
    if (picked.size > MAX_BYTES) {
      toast.error("File is too large", { description: "The limit is 10 MB per chat export." });
      return;
    }
    load(picked.name, await picked.text());
  };

  const start = (target: LoadedFile) => {
    setProgress(4);
    analysis.mutate({ fileName: target.name, text: target.text });
  };

  const trySample = () => {
    const sample = chatService.getSampleChat();
    const loaded = load(sample.fileName, sample.text);
    if (loaded) start(loaded);
  };

  const reset = () => {
    analysis.reset();
    setFile(null);
    setProgress(0);
    if (inputRef.current) inputRef.current.value = "";
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    void pick(event.dataTransfer.files[0]);
  };

  const result = analysis.data;
  const activeStep = Math.min(STEPS.length - 1, Math.floor(progress / (100 / STEPS.length)));

  return (
    <>
      <PageHeader
        title="Analyze Chat"
        description="Upload a WhatsApp group export and get the important parts in seconds."
      />

      {result && file ? (
        <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
          <Panel className="p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success-soft">
                  <Check className="size-4 text-success-ink" strokeWidth={2.5} />
                </span>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold tracking-tight text-foreground">
                    Analysis complete
                  </h2>
                  <p className="truncate text-sm text-muted-foreground">
                    {result.chat.groupName} · {result.chat.messageCount.toLocaleString("en-IN")} messages
                    processed
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button variant="outline" onClick={reset} className="shadow-none">
                  <RotateCcw />
                  Analyze another
                </Button>
                <Button asChild className="shadow-none">
                  <Link to="/tasks" search={{ chat: result.chat.id }}>
                    View all items
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {SUMMARY.map(({ category, label }) => {
                const Icon = CATEGORY_ICON[category];
                return (
                  <div key={category} className="rounded-md border border-border bg-background px-4 py-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <Icon className="size-3.5 text-muted-foreground/70" />
                    </div>
                    <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                      {result.items.filter((item) => item.category === category).length}
                    </p>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel>
            <div className="border-b border-border px-5 py-3.5">
              <h2 className="text-sm font-medium text-foreground">Key findings</h2>
            </div>
            {result.items.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-muted-foreground">
                Nothing important was found in this chat. It was all small talk.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {result.items.slice(0, 6).map((item) => (
                  <li
                    key={item.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        From {item.sender} · {item.date ? formatDate(item.date) : "No date"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="hidden sm:inline-flex">
                        <PriorityPill priority={item.priority} />
                      </span>
                      <CategoryPill category={item.category} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      ) : analysis.isPending && file ? (
        <Panel className="mx-auto max-w-2xl p-6 animate-in fade-in-0 duration-300">
          <div className="flex items-center gap-3">
            <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-background">
              <FileText className="size-4 text-muted-foreground" />
              <span className="absolute inset-x-0 top-0 h-full animate-scan border-t-2 border-primary/70 bg-linear-to-b from-primary/15 to-transparent" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {file.messageCount.toLocaleString("en-IN")} messages processed
              </p>
            </div>
            <span className="text-sm font-medium text-foreground tabular-nums">
              {Math.round(progress)}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Analysis progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            className="mt-5 h-1.5 overflow-hidden rounded-full bg-secondary"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-200 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <ol className="mt-6 space-y-3">
            {STEPS.map((step, index) => (
              <li key={step} className="flex items-center gap-3 text-sm">
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full border transition-colors duration-300",
                    index < activeStep && "border-success bg-success text-primary-foreground",
                    index === activeStep && "border-primary text-primary",
                    index > activeStep && "border-border text-transparent",
                  )}
                >
                  {index === activeStep ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : (
                    <Check className="size-3" strokeWidth={3} />
                  )}
                </span>
                <span
                  className={cn(
                    "transition-colors duration-300",
                    index <= activeStep ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {step}
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-6 space-y-2.5 border-t border-border pt-5">
            <Skeleton className="h-3.5 w-3/5" />
            <Skeleton className="h-3.5 w-4/5" />
            <Skeleton className="h-3.5 w-2/5" />
          </div>
        </Panel>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div>
            <input
              ref={inputRef}
              type="file"
              accept=".txt,text/plain"
              className="sr-only"
              aria-label="Upload WhatsApp chat export"
              onChange={(event) => void pick(event.target.files?.[0])}
            />
            <div
              role="button"
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  inputRef.current?.click();
                }
              }}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={cn(
                "group flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-foreground/20 bg-card px-6 py-16 text-center shadow-card transition-all duration-200 hover:border-primary/60 hover:bg-primary-soft/40 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden",
                dragging && "scale-[1.01] border-primary bg-primary-soft/60",
              )}
            >
              <span className="flex size-12 items-center justify-center rounded-lg bg-primary-soft transition-transform duration-200 group-hover:-translate-y-0.5">
                <UploadCloud className="size-5 text-primary" />
              </span>
              <p className="mt-5 text-base font-medium text-foreground">
                {dragging ? "Drop the file to upload" : "Drop your WhatsApp export here"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                or <span className="font-medium text-primary">browse files</span> on your computer
              </p>
              <p className="mt-5 text-xs text-muted-foreground">
                WhatsApp .txt export · without media · up to 10 MB
              </p>
            </div>

            {file ? (
              <div className="mt-3 flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 shadow-card animate-in fade-in-0 slide-in-from-top-1 duration-200">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary">
                  <FileText className="size-4 text-muted-foreground" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {file.messageCount.toLocaleString("en-IN")} messages ready to analyze
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 text-muted-foreground"
                  onClick={reset}
                  aria-label="Remove file"
                >
                  <X />
                </Button>
              </div>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button
                size="lg"
                disabled={!file}
                onClick={() => file && start(file)}
                className="px-5 shadow-none transition-transform active:scale-[0.98]"
              >
                <ScanSearch />
                Analyze Chat
              </Button>
              <Button variant="ghost" size="lg" onClick={trySample} className="px-4 text-foreground/80">
                Try Sample Chat
              </Button>
            </div>
          </div>

          <Panel className="h-fit p-5">
            <h2 className="text-sm font-medium text-foreground">How to export a chat</h2>
            <ol className="mt-4 space-y-4">
              {[
                ["Open the group in WhatsApp", "Tap the group name, or the ⋮ menu, then More."],
                ["Choose Export chat", "Pick “Without media” to keep the file small."],
                ["Upload the .txt file", "Save it to your device and drop it here."],
              ].map(([title, detail], index) => (
                <li key={title} className="flex gap-3">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-medium text-foreground/70 tabular-nums">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-[13px] font-medium text-foreground">{title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
              Chat Detective looks for assignments, exams, events and announcements, and ignores the
              small talk.
            </p>
          </Panel>
        </div>
      )}
    </>
  );
}
