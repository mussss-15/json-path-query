#!/usr/bin/env node
"use strict";

const fs = require("node:fs");

function usage() {
  console.log(`Usage: node json-path-query.js <expr> [file]

Query nested JSON documents with dot and array-index expressions.
Examples:
  node json-path-query.js user.name data.json
  cat data.json | node json-path-query.js items.0.id`);
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h") || args.length === 0) {
  usage();
  process.exit(args.length === 0 ? 1 : 0);
}

const [expr, file] = args;
const raw = file && file !== "-" ? fs.readFileSync(file, "utf8") : fs.readFileSync(0, "utf8");
const data = JSON.parse(raw);

const tokens = expr
  .replace(/^\$\.?/, "")
  .split(/\.|\[|\]/)
  .filter(Boolean);

let cur = data;
for (const tok of tokens) {
  if (cur == null || !(tok in Object(cur))) {
    console.error(`Path not found at segment: ${tok}`);
    process.exit(1);
  }
  cur = cur[tok];
}

console.log(typeof cur === "string" ? cur : JSON.stringify(cur, null, 2));
