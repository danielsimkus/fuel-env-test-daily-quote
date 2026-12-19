export type Config = {
  server: { host: string; port: number };
  database: { path: string };
};

export async function loadConfig(path: string): Promise<Config> {
  const file = Bun.file(path);
  if (!(await file.exists())) {
    throw new Error(`${path} not found. Copy config.example.toml to config.toml first.`);
  }
  const raw = Bun.TOML.parse(await file.text()) as Partial<Config>;
  const port = raw.server?.port;
  if (typeof port !== "number" || !Number.isInteger(port)) {
    throw new Error(`${path}: [server] port must be an integer`);
  }
  return {
    server: { host: raw.server?.host ?? "0.0.0.0", port },
    database: { path: raw.database?.path ?? "quotes.sqlite" },
  };
}
