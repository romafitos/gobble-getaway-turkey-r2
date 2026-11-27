// Approximates the judge's source outline: each source file's path, size and first declarations.
// Usage: node tools/outline.mjs <gameDir> [maxLines]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const gameDir = process.argv[2];
const maxLines = Number(process.argv[3] || 45);
const SRC = /\.(html|js|mjs|css|json|glsl)$/;
const files = [];
(function walk(d) {
  for (const n of readdirSync(d).sort()) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) { if (n !== 'vendor') walk(p); continue; }
    if (SRC.test(n) && !/\.min\./.test(n)) files.push(p);
  }
})(gameDir);
const out = [`Outline of the game's source: ${files.length} files`];
for (const f of files) {
  const text = readFileSync(f, 'utf8');
  const lines = text.split('\n');
  const decl = lines.map((l) => (l.match(/^(?:export\s+)?(?:async\s+)?function\s+(\w+)/) || l.match(/^(?:export\s+)?(?:const|let|class)\s+(\w+)/) || l.match(/id="([\w-]+)"/) || [])[1]).filter(Boolean).slice(0, 8);
  out.push(`${relative(gameDir, f)} (${lines.length} lines, ${Buffer.byteLength(text)} bytes): ${decl.join(', ')}`);
}
console.log(out.slice(0, maxLines).join('\n'));
