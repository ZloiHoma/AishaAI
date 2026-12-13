import { test } from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test("schema.sql на месте и содержит таблицы", () => {
  const sql = fs.readFileSync(path.join(__dirname, "../src/schema.sql"), "utf8");
  assert.match(sql, /create table/i);
});
