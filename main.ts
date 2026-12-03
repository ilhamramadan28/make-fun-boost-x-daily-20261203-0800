// Boost X Daily 3 Des 0800 — entry program (Node 22, standard library only).
//
// The entry itself is ilham's own X posts: up to 4 quote/reply posts to
// @makefunai's newest posts, each carrying make.fun or @makefunai plus the
// play code makefun-dome-shamrock-branch, with a like on each make.fun post
// answered. The program's only job is the one the kit asks for: read the
// POSTS.json at the repository root, confirm every address looks like an X
// status URL, and copy the same bytes to $MAKEFUN_OUTPUT_DIR/POSTS.json
// (mode 0644) so both grader runs write identical output. Nothing written
// here is scored — the house reads POSTS.json from the repository and the
// posts themselves from X.
//
// Local run: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const STATUS_PATTERN =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;

function loadPostList(): { posts: string[]; text: string } {
  const text = readFileSync(join(BOT_DIR, "POSTS.json"), "utf8");
  const data: unknown = JSON.parse(text);
  if (typeof data !== "object" || data === null || !("posts" in data)) {
    throw new Error("POSTS.json must be an object with a posts list");
  }
  const posts = (data as { posts: unknown }).posts;
  if (!Array.isArray(posts)) {
    throw new Error("POSTS.json posts must be a list");
  }
  if (posts.length < 1 || posts.length > 4) {
    throw new Error("POSTS.json must name between 1 and 4 posts");
  }
  for (const item of posts) {
    if (typeof item !== "string" || !STATUS_PATTERN.test(item)) {
      throw new Error(`not an X status address: ${String(item)}`);
    }
  }
  if (new Set(posts).size !== posts.length) {
    throw new Error("POSTS.json names the same post more than once");
  }
  return { posts: posts as string[], text };
}

const { text } = loadPostList();
mkdirSync(OUTPUT_DIR, { recursive: true });
const target = join(OUTPUT_DIR, "POSTS.json");
writeFileSync(target, text);
chmodSync(target, 0o644);
