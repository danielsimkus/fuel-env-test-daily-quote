import { Database } from "bun:sqlite";

const SEED: [string, string][] = [
  ["Simplicity is prerequisite for reliability.", "Edsger W. Dijkstra"],
  ["Make it work, make it right, make it fast.", "Kent Beck"],
  ["Programs must be written for people to read.", "Harold Abelson"],
  ["The best error message is the one that never shows up.", "Thomas Fuchs"],
  ["Deleted code is debugged code.", "Jeff Sickel"],
];

export type Quote = { id: number; text: string; author: string; likes: number };

export function openQuotes(path: string) {
  const db = new Database(path, { create: true });
  db.run(`CREATE TABLE IF NOT EXISTS quotes (
    id INTEGER PRIMARY KEY, text TEXT NOT NULL, author TEXT NOT NULL, likes INTEGER NOT NULL DEFAULT 0)`);
  if ((db.query("SELECT COUNT(*) AS n FROM quotes").get() as { n: number }).n === 0) {
    const insert = db.prepare("INSERT INTO quotes (text, author) VALUES (?, ?)");
    for (const [text, author] of SEED) insert.run(text, author);
  }

  return {
    count: () => (db.query("SELECT COUNT(*) AS n FROM quotes").get() as { n: number }).n,
    forDay(date: Date): Quote {
      const day = Math.floor(date.getTime() / 86_400_000);
      const all = db.query("SELECT * FROM quotes ORDER BY id").all() as Quote[];
      return all[day % all.length];
    },
    like(id: number): Quote | null {
      db.run("UPDATE quotes SET likes = likes + 1 WHERE id = ?", [id]);
      return db.query("SELECT * FROM quotes WHERE id = ?").get(id) as Quote | null;
    },
  };
}
