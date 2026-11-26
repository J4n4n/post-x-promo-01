// Entry for make.fun's "Promote make.fun's make-your-own-bounty post on X" bounty
// (Node 22, standard library only). The entry is the post itself: it quotes
// make.fun's make-your-own-bounty post from a public X account, carries a photo
// of its own, the sponsor line and the entrant's play code in its text. This
// program copies POST.json from the repository root to /output/POST.json, where
// the gate reads it, and validates that it names one real post address:
// https://x.com/<handle>/status/<digits>. That is all the program has to do —
// the house reads the post from X (its first picture and its text) and scores
// it on replies + reposts + quotes.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand
// in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// A real post address: https://x.com/<handle>/status/<digits> — nothing else
// counts. (The old check only asked for the https://x.com/ prefix, which would
// also have accepted a bare profile link or a look-alike host.)
const POST_URL = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const sourcePath = join(BOT_DIR, 'POST.json');
const outputPath = join(OUTPUT_DIR, 'POST.json');

let sourceText: string;
try {
  sourceText = readFileSync(sourcePath, 'utf8');
} catch (err) {
  fail(`POST.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(sourceText) as unknown;
} catch (err) {
  fail(`POST.json is not valid JSON: ${(err as Error).message}`);
}
const url = (parsed as { url?: unknown } | null)?.url;
if (typeof url !== 'string') fail('POST.json must name the submitted post with a "url" string.');
const match = POST_URL.exec(url);
if (match === null) {
  fail(`POST.json "url" must be https://x.com/<handle>/status/<digits>, got: ${url}`);
}
const [, handle, postId] = match as unknown as [string, string, string];

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(sourcePath, outputPath);
} catch (err) {
  fail(`POST.json could not be copied to ${OUTPUT_DIR}: ${(err as Error).message}`);
}

// The copy must be byte-identical to the source — the gate reads the copy.
if (readFileSync(outputPath, 'utf8') !== sourceText) {
  fail('the copied POST.json differs from the source; refusing to report success.');
}
console.log(`Entry post: https://x.com/${handle}/status/${postId} (post ${postId})`);
// Machine-readable result line for scripts that call this entry.
console.log(JSON.stringify({ ok: true, handle, postId, url }));
