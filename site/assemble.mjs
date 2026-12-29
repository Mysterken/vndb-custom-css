// Puts the GitHub Pages site together.
// Usage: node site/assemble.mjs <vndb.min.css> <version> [output folder, default dist/site]
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = dirname(fileURLToPath(import.meta.url));
const root = dirname(site);
const [css, tag, out = join(root, 'dist', 'site')] = process.argv.slice(2);
const version = tag?.replace(/^v/, '');
if (!css || !/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version)) {
  console.error('Usage: node site/assemble.mjs <vndb.min.css> <version like 1.2.3> [output folder]');
  process.exit(1);
}
const size = statSync(css).size;
if (!size) throw new Error(`${css} is empty`);

let html = readFileSync(join(site, 'index.html'), 'utf8').replaceAll('\r\n', '\n')
  .replaceAll('{{VERSION}}', version)
  .replaceAll('{{SIZE}}', `${Math.round(size / 1000)} kB`);

// The Content-Security-Policy allows the one inline style and script by their hashes.
for (const [name, element] of [['{{STYLE_HASH}}', 'style'], ['{{SCRIPT_HASH}}', 'script']]) {
  const [, body] = html.match(new RegExp(`<${element}>([\\s\\S]*?)</${element}>`));
  html = html.replace(name, `sha256-${createHash('sha256').update(body).digest('base64')}`);
}
const left = html.match(/\{\{\w+\}\}/);
if (left) throw new Error(`placeholder ${left[0]} was not filled in`);

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
writeFileSync(join(out, 'index.html'), html);
cpSync(join(site, 'favicon.svg'), join(out, 'favicon.svg'));
cpSync(css, join(out, 'vndb.min.css'));
for (const picture of new Set(html.match(/screenshots\/[\w.-]+\.(png|webp)/g))) {
  cpSync(join(root, picture), join(out, picture));
}
console.log(`Wrote ${out} for version ${version}`);
