const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

test("schema.sql на месте и содержит таблицы", () => {
  const sql = fs.readFileSync(path.join(__dirname, "../src/schema.sql"), "utf8");
  assert.match(sql, /create table/i);
});
