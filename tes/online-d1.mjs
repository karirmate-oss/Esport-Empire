// Local D1-shaped SQLite adapter for tests. No production database or network.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

export function localD1() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys=ON");
  sqlite.exec(readFileSync(new URL("../server/skema.sql", import.meta.url), "utf8"));
  const prepare = sql => ({
    bind(...params) {
      const stmt = sqlite.prepare(sql);
      const run = () => ({ meta: { changes: Number(stmt.run(...params).changes) } });
      return { first: () => stmt.get(...params) ?? null, all: () => ({ results: stmt.all(...params) }), run, _run: run };
    }
  });
  return {
    sqlite, prepare,
    async batch(statements) {
      sqlite.exec("BEGIN IMMEDIATE");
      try {
        const results = statements.map(statement => statement._run());
        sqlite.exec("COMMIT");
        return results;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    }
  };
}
