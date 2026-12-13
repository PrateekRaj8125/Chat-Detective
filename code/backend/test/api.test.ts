import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createApp } from "../src/app.js";
import { config } from "../src/config.js";
import { openDatabase } from "../src/db.js";
import { buildSampleChat, SAMPLE_CHAT_FILE_NAME } from "../src/sample-chat.js";
import { ChatService } from "../src/service.js";

let server: Server;
let base: string;
let service: ChatService;

beforeAll(async () => {
  service = new ChatService(openDatabase(":memory:"));
  server = createApp(service).listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => server.close());
beforeEach(() => {
  service.reset();
  config.anthropicApiKey = null;
});

const json = async (res: Response): Promise<any> => res.json(); // eslint-disable-line @typescript-eslint/no-explicit-any

const post = (path: string, body: unknown) =>
  fetch(base + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

const sample = () => ({ fileName: SAMPLE_CHAT_FILE_NAME, text: buildSampleChat(new Date()) });

describe("API (rule-based engine)", () => {
  it("starts empty and reports health", async () => {
    expect((await json(await fetch(`${base}/api/health`))).status).toBe("ok");
    expect(await json(await fetch(`${base}/api/items`))).toEqual([]);
  });

  it("analyzes a chat, stores items, chats and activity", async () => {
    const res = await post("/api/chats/analyze", sample());
    expect(res.status).toBe(200);
    const body = await json(res);
    expect(body.engine).toBe("rules");
    expect(body.chat.groupName).toBe("CSE 3rd Year - Section B");
    expect(body.items.length).toBeGreaterThan(3);
    expect(body.chat.itemCount).toBe(body.items.length);

    const items = await json(await fetch(`${base}/api/items`));
    expect(items).toHaveLength(body.items.length);
    const chats = await json(await fetch(`${base}/api/chats`));
    expect(chats[0].itemCount).toBe(items.length);
    const activity = await json(await fetch(`${base}/api/activity`));
    expect(activity[0].kind).toBe("analyzed");
  });

  it("toggles completion and logs it", async () => {
    const { items } = await json(await post("/api/chats/analyze", sample()));
    const res = await fetch(`${base}/api/items/${items[0].id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ completed: true }),
    });
    expect((await json(res)).completed).toBe(true);
    expect((await json(await fetch(`${base}/api/activity`)))[0].kind).toBe("completed");
  });

  it("returns clean errors", async () => {
    expect((await post("/api/chats/analyze", { fileName: "x.txt", text: "not a chat" })).status).toBe(422);
    expect((await post("/api/chats/analyze", { nope: 1 })).status).toBe(400);
    const missing = await fetch(`${base}/api/items/nope`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ completed: true }),
    });
    expect(missing.status).toBe(404);
    expect((await json(missing)).error).toMatch(/no longer exists/);
  });

  it("answers questions from stored items and deletes chats", async () => {
    const { chat } = await json(await post("/api/chats/analyze", sample()));
    const reply = await json(await post("/api/assistant", { question: "When is the DBMS assignment due?" }));
    expect(reply.text).toMatch(/DBMS/i);
    expect(reply.sources.length).toBeGreaterThan(0);

    expect((await fetch(`${base}/api/chats/${chat.id}`, { method: "DELETE" })).status).toBe(204);
    expect(await json(await fetch(`${base}/api/items`))).toEqual([]);
  });
});

describe("API (Claude engine, Anthropic mocked)", () => {
  it("uses the AI result, and falls back to rules when the AI call fails", async () => {
    config.anthropicApiKey = "test-key";
    const realFetch = globalThis.fetch;
    const aiJson = JSON.stringify([
      { category: "exam", title: "OS Mid-Sem Exam", description: "Room 204, 10 AM", date: "2026-12-20",
        subject: "Operating Systems", sender: "Rahul (CR)", sourceMessage: "OS mid-sem is on 20 Dec", priority: "high" },
      { category: "bogus", title: "dropped by validation" },
    ]);
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      if (String(input).startsWith("https://api.anthropic.com")) {
        expect((init?.headers as Record<string, string>)["x-api-key"]).toBe("test-key");
        return new Response(JSON.stringify({ content: [{ type: "text", text: "```json\n" + aiJson + "\n```" }] }), { status: 200 });
      }
      return realFetch(input, init);
    });

    const ok = await json(await post("/api/chats/analyze", sample()));
    expect(ok.engine).toBe("ai");
    expect(ok.items).toHaveLength(1);
    expect(ok.items[0].title).toBe("OS Mid-Sem Exam");
    expect(new Date(ok.items[0].date).getDate()).toBe(20);

    spy.mockImplementation(async (input, init) =>
      String(input).startsWith("https://api.anthropic.com")
        ? new Response("overloaded", { status: 529 })
        : realFetch(input, init),
    );
    const fallback = await json(await post("/api/chats/analyze", sample()));
    expect(fallback.engine).toBe("rules");
    expect(fallback.items.length).toBeGreaterThan(1);
    spy.mockRestore();
  });
});
