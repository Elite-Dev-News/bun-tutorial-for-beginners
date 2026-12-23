import { Database } from "bun:sqlite";

export interface Link {
  readonly code: string;
  readonly url: string;
}

export interface LinkStore {
  add(link: Link): void;
  find(code: string): Link | null;
  list(): Link[];
}

export function openStore(path: string): LinkStore {
  const db = new Database(path, { create: true, strict: true });
  db.run(`CREATE TABLE IF NOT EXISTS links (
    code TEXT PRIMARY KEY,
    url  TEXT NOT NULL
  )`);

  const insert = db.query<unknown, [string, string]>(
    "INSERT INTO links (code, url) VALUES (?, ?)",
  );
  const byCode = db.query<Link, [string]>(
    "SELECT code, url FROM links WHERE code = ?",
  );
  const newestFirst = db.query<Link, []>(
    "SELECT code, url FROM links ORDER BY rowid DESC",
  );

  return {
    add: (link) => {
      insert.run(link.code, link.url);
    },
    find: (code) => byCode.get(code),
    list: () => newestFirst.all(),
  };
}
