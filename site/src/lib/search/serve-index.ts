/**
 * Serves a compact search index (see ./build-index.ts) with one
 * site-build-time fact stamped onto each row: whether the emoji's SVG exists
 * in the local asset set (index 6). Asset presence is a property of this
 * build, not of the dataset, so it must not be baked into the committed
 * pipeline output. Shared by the EN and GA index routes (issue #24).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import type { SearchIndexFile } from '../search/build-index.ts';
import type { FoundMessages } from '../search/messages.ts';

async function findRepoRoot(startDir: string): Promise<string> {
  let dir = path.resolve(startDir);
  for (;;) {
    try {
      await fs.access(path.join(dir, 'assets', 'emoji', 'base'));
      return dir;
    } catch {
      const parent = path.dirname(dir);
      if (parent === dir) {
        throw new Error(`Could not locate assets/emoji/base walking up from ${startDir}`);
      }
      dir = parent;
    }
  }
}

export async function serveSearchIndex(
  filename: string,
  messages: FoundMessages[],
  answers?: Record<string, string[]>
): Promise<Response> {
  const repoRoot = await findRepoRoot(process.cwd());
  const index: SearchIndexFile = JSON.parse(
    await fs.readFile(
      path.join(repoRoot, 'site', 'src', 'lib', 'data', 'generated', filename),
      'utf8'
    )
  );

  let localAssets = new Set<string>();
  try {
    localAssets = new Set(await fs.readdir(path.join(repoRoot, 'assets', 'emoji', 'base')));
  } catch {
    // No local assets: every row falls back to the CDN.
  }

  const rows = index.rows.map((row) => [...row, localAssets.has(`${row[5]}.svg`) ? 1 : 0]);

  return new Response(JSON.stringify({ ...index, answers, messages, rows }), {
    headers: { 'content-type': 'application/json' },
  });
}
