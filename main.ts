// Entry for make.fun's "Promote make.fun's make-your-own-bounty post on X" bounty
// (Node 22, standard library only). The entry is the post itself: it quotes
// make.fun's make-your-own-bounty post from a public X account, carries a photo
// of its own, the sponsor line and the entrant's play code in its text. This
// program copies POST.json from the repository root to /output/POST.json, where
// the gate reads it, and validates that it names a real https:// post address.
// That is all the program has to do — the house reads the post from X (its
// first picture and its text) and scores it on replies + reposts + quotes.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand
// in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

const copied = JSON.parse(readFileSync(join(OUTPUT_DIR, 'POST.json'), 'utf8')) as unknown;
const copiedUrl = (copied as { url?: unknown } | null)?.url;
if (typeof copiedUrl !== 'string' || !copiedUrl.startsWith('https://x.com/')) {
  console.error('POST.json must name the submitted post with an https://x.com/ url.');
  process.exit(1);
}
console.log(`Entry post: ${copiedUrl}`);
