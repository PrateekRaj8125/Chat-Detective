import { useMutation } from "@tanstack/react-query";
import { ArrowUp, Sparkles, X } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import { CategoryPill } from "@/components/pill";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import type { ExtractedItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BACKEND_CONNECTED, chatService } from "@/services/chat-service";

const SUGGESTIONS = [
  "When is the DBMS assignment due?",
  "What exams are coming next week?",
  "What announcements did I miss?",
  "Who shared the Java assignment?",
  "Summarize today's important messages.",
];

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
  sources: ExtractedItem[];
}

const AssistantContext = createContext<{ open: boolean; setOpen: (open: boolean) => void } | null>(
  null,
);

export function AssistantProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const value = useMemo(() => ({ open, setOpen }), [open]);
  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
}

export function useAssistant() {
  const context = useContext(AssistantContext);
  if (!context) throw new Error("useAssistant must be used inside AssistantProvider");
  return context;
}

export function AssistantPanel() {
  const { open, setOpen } = useAssistant();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const nextId = useRef(1);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const add = (message: Omit<Message, "id">) => {
    const id = nextId.current;
    nextId.current += 1;
    setMessages((current) => [...current, { ...message, id }]);
  };

  const ask = useMutation({
    mutationFn: chatService.askAssistant,
    onSuccess: (reply) => add({ role: "assistant", text: reply.text, sources: reply.sources }),
    onError: () =>
      add({
        role: "assistant",
        text: "Something went wrong while answering. Please try again.",
        sources: [],
      }),
  });

  const send = (question: string) => {
    const text = question.trim();
    if (!text || ask.isPending) return;
    add({ role: "user", text, sources: [] });
    setDraft("");
    ask.mutate(text);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send(draft);
  };

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, ask.isPending]);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  return (
    <>
      {open ? (
        <section
          aria-label="AI assistant"
          className="fixed inset-x-3 bottom-3 z-40 flex h-[min(600px,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-float animate-in fade-in-0 slide-in-from-bottom-3 duration-200 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[400px]"
        >
          <header className="flex items-center gap-2.5 border-b border-border px-4 py-3">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary-soft">
              <Sparkles className="size-3.5 text-primary" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-medium text-foreground">Ask Chat Detective</h2>
              <p className="truncate text-xs text-muted-foreground">
                {BACKEND_CONNECTED
                  ? "Answers from your analyzed chats"
                  : "Preview mode · answers from sample data"}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-muted-foreground"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
            >
              <X />
            </Button>
          </header>

          <div ref={scroller} className="flex-1 space-y-4 overflow-y-auto px-4 py-4" aria-live="polite">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col justify-end">
                <p className="text-sm font-medium text-foreground">What do you want to find?</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Ask anything about deadlines, exams and announcements in your groups.
                </p>
                <div className="mt-4 flex flex-col items-start gap-1.5">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => send(suggestion)}
                      className="cursor-pointer rounded-md border border-border bg-card px-3 py-1.5 text-left text-[13px] text-foreground/80 transition-colors duration-150 hover:border-primary/40 hover:bg-primary-soft hover:text-primary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex animate-in fade-in-0 slide-in-from-bottom-1 duration-200",
                    message.role === "user" ? "justify-end" : "justify-start",
                  )}
                >
                  <div className={cn("max-w-[88%] space-y-2", message.role === "user" && "max-w-[80%]")}>
                    <p
                      className={cn(
                        "text-sm leading-relaxed whitespace-pre-wrap",
                        message.role === "user"
                          ? "rounded-lg rounded-br-sm bg-primary px-3 py-2 text-primary-foreground"
                          : "text-foreground",
                      )}
                    >
                      {message.text}
                    </p>
                    {message.sources.map((source) => (
                      <div
                        key={source.id}
                        className="rounded-md border border-border bg-background px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <CategoryPill category={source.category} />
                          <span className="text-xs text-muted-foreground">
                            {source.date ? formatDate(source.date) : "No date"}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[13px] font-medium text-foreground">{source.title}</p>
                        <p className="text-xs text-muted-foreground">From {source.sender}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
            {ask.isPending ? (
              <div className="flex items-center gap-1 py-1" role="status" aria-label="Thinking">
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="size-1.5 rounded-full bg-muted-foreground animate-dot"
                    style={{ animationDelay: `${dot * 150}ms` }}
                  />
                ))}
              </div>
            ) : null}
          </div>

          <form onSubmit={onSubmit} className="border-t border-border p-3">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-background py-1 pr-1 pl-3 transition-shadow focus-within:border-primary/50 focus-within:ring-3 focus-within:ring-ring/40">
              <input
                ref={input}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ask about your chats…"
                aria-label="Ask a question"
                className="h-8 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-hidden placeholder:text-muted-foreground"
              />
              <Button
                type="submit"
                size="icon"
                className="size-7 shrink-0 shadow-none"
                disabled={!draft.trim() || ask.isPending}
                aria-label="Send question"
              >
                <ArrowUp />
              </Button>
            </div>
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI assistant"
          className="fixed right-5 bottom-5 z-40 flex h-11 cursor-pointer items-center gap-2 rounded-full bg-foreground pr-4 pl-3.5 text-sm font-medium text-background shadow-float transition-transform duration-150 hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden active:translate-y-0 active:scale-[0.98]"
        >
          <Sparkles className="size-4" aria-hidden />
          Ask AI
        </button>
      )}
    </>
  );
}
