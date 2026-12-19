import { expect, test } from "bun:test";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createFetch } from "../src/app.ts";
import { loadConfig } from "../src/config.ts";
import { openQuotes } from "../src/quotes.ts";

const day = new Date("2026-12-19T12:00:00Z");

test("home page shows the quote of the day and liking it counts", async () => {
  const fetch = createFetch(openQuotes(":memory:"), () => day);
  const home = await (await fetch(new Request("http://x/"))).text();
  expect(home).toContain("5 quotes in the collection");
  const today = await (await fetch(new Request("http://x/api/today"))).json();
  const liked = await fetch(new Request(`http://x/quotes/${today.id}/like`, { method: "POST" }));
  expect(liked.status).toBe(303);
  expect((await (await fetch(new Request("http://x/api/today"))).json()).likes).toBe(1);
});

test("config requires an integer port", async () => {
  const dir = mkdtempSync(join(tmpdir(), "quote-"));
  writeFileSync(join(dir, "c.toml"), '[server]\nport = "7319"\n');
  await expect(loadConfig(join(dir, "c.toml"))).rejects.toThrow("port must be an integer");
  await expect(loadConfig(join(dir, "missing.toml"))).rejects.toThrow("Copy config.example.toml");
});

test("config reads host, port and database path", async () => {
  const dir = mkdtempSync(join(tmpdir(), "quote-"));
  writeFileSync(join(dir, "c.toml"), '[server]\nhost = "127.0.0.1"\nport = 9001\n[database]\npath = "x.sqlite"\n');
  expect(await loadConfig(join(dir, "c.toml"))).toEqual({
    server: { host: "127.0.0.1", port: 9001 },
    database: { path: "x.sqlite" },
  });
});
