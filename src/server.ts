import { parseArgs } from "node:util";
import { createFetch } from "./app.ts";
import { loadConfig } from "./config.ts";
import { openQuotes } from "./quotes.ts";

const { values } = parseArgs({ args: Bun.argv.slice(2), options: { config: { type: "string", default: "config.toml" } } });
const config = await loadConfig(values.config!);
const server = Bun.serve({
  hostname: config.server.host,
  port: config.server.port,
  fetch: createFetch(openQuotes(config.database.path)),
});
console.log(`daily-quote listening on ${server.url}`);
