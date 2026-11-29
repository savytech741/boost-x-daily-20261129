// Boost make.fun's newest posts on X — entry program (Node 22, standard library only).
//
// It reads POSTS.json from the repository root, prints a report of each listed
// post next to the @makefunai pool post it quotes or replies to, and copies
// POSTS.json to /output/POSTS.json, where the gate reads it. That is all the
// program has to do: the entry is the posts themselves — up to 4 quote-posts
// from one public X account (@savytech741), each answering a different
// @makefunai pool post, make.fun or @makefunai and the play code in each
// one's own words. Nothing this program writes about the posts is scored;
// the house reads the posts themselves through FxTwitter.
//
// Pool (make.fun's posts on x.com/makefunai, from the floor post on):
//   1. https://x.com/makefunai/status/2126464138864152907 — deal finder bounty, $250
//   2. https://x.com/makefunai/status/2126777270366880026 — Frontrun, built with Claude Code
//   3. https://x.com/makefunai/status/2126802318142456025 — Snag, built with Claude Code
// A 4th slot stays open: any post @makefunai makes while entries are open
// joins the pool the moment it is made.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The pool this entry answers, in the order the drafts in POSTS.md use them.
const POOL: { slot: number; url: string; about: string }[] = [
  {
    slot: 1,
    url: 'https://x.com/makefunai/status/2126464138864152907',
    about: 'deal finder bounty open, $250 across 20 places',
  },
  {
    slot: 2,
    url: 'https://x.com/makefunai/status/2126777270366880026',
    about: 'Frontrun built with Claude Code, over $10K MRR',
  },
  {
    slot: 3,
    url: 'https://x.com/makefunai/status/2126802318142456025',
    about: 'Snag built with Claude Code, $30K a month',
  },
];

function isPlaceholder(address: string): boolean {
  return address.includes('<handle>') || address.includes('<id>');
}

const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
const data = JSON.parse(raw) as { posts: string[] };
const posts: string[] = Array.isArray(data.posts) ? data.posts : [];

console.log(`boost-x-daily-20261129: ${posts.length} post(s) listed in POSTS.json`);
for (let i = 0; i < posts.length; i += 1) {
  const address = posts[i];
  const pool = POOL[i];
  if (isPlaceholder(address)) {
    console.log(
      `  [${i + 1}] pending — not posted yet (placeholder). ` +
        `Pool post: ${pool ? pool.url : 'none assigned yet'}${pool ? ` (${pool.about})` : ''}`,
    );
  } else {
    console.log(`  [${i + 1}] ${address}`);
    console.log(`       quotes/replies: ${pool ? pool.url : 'pool post not recorded'}`);
  }
}
if (posts.length < 4) {
  console.log(
    `  ${4 - posts.length} slot(s) still open: a new @makefunai post before the ` +
      `deadline joins the pool and can be answered too.`,
  );
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
console.log('POSTS.json copied to /output.');
