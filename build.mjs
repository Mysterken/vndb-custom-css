// src/*.css -> dist/vndb.css (readable) and dist/vndb.min.css (the one to paste).
// Fails when the result would be damaged or refused by VNDB's Custom CSS box.
import fs from 'node:fs';
import postcss from 'postcss';

// VNDB's limit for the Custom CSS box.
const MAX_BYTES = 256 * 1024;
// VNDB removes these from custom CSS, and every backslash too.
const STRIPPED = ['\\', '@import', '@charset', '@font-face', 'javascript:', 'expression(', 'binding:'];

// VNDB sends no viewport tag, so phones and tablets lay a page out 980px wide and
// max-width queries never match there. The sources are written as if they did:
// every breakpoint below also gets the matching device queries.
// An upright phone counts as a 392px window; a sideways phone or an upright tablet as 784px.
const PHONE = '(max-device-width: 600px) and (aspect-ratio <= 3/2)';
const TABLET = '(pointer: coarse) and (max-device-width: 1000px)';

function forDevices(css) {
  return css
    .replace(/@media \(max-width: (\d+)px\)/g, (query, px) => {
      if (px >= 784) return `${query}, (max-device-width: 600px), ${TABLET}`;
      if (px >= 392) return `${query}, ${PHONE}`;
      return query;
    })
    .replace(/@media \(min-width: (\d+)px\)/g, (query, px) => {
      if (px > 784) return `${query} and (min-device-width: 601px) and (not (${TABLET}))`;
      if (px > 392) return `${query} and ((min-device-width: 601px) or (aspect-ratio > 3/2))`;
      return query;
    })
    // Zoomed pages: viewport units ignore zoom, so phone.css and tablet.css set --vw instead.
    .replace(/\b100vw\b/g, 'var(--vw, 100vw)');
}

// Collapses whitespace and drops it around the given characters, leaving strings alone.
function squeeze(text, tight) {
  return text
    .split(/("(?:[^"]*)"|'(?:[^']*)')/)
    .map((part, i) => (i % 2 ? part : part.replace(/\s+/g, ' ').replace(tight, '$1')))
    .join('')
    .trim();
}

function minify(node) {
  if (node.type === 'comment') return '';
  if (node.type === 'decl') {
    const important = node.important ? '!important' : '';
    return `${node.prop}:${squeeze(node.value, / ?([,]) ?/g)}${important}`;
  }
  const children = (node.nodes || [])
    .map((child, i, all) => {
      const out = minify(child);
      // a declaration needs a ";" unless it closes its block
      return out && child.type === 'decl' && i < all.length - 1 ? `${out};` : out;
    })
    .join('');
  if (node.type === 'root') return children;
  if (!children) return '';
  const head = node.type === 'rule'
    ? squeeze(node.selector, / ?([>~+,]) ?/g)
    : `@${node.name} ${squeeze(node.params, / ?([:,]) (?!:)/g)}`;
  return `${head}{${children}}`;
}

function problems(css, pasted) {
  const found = STRIPPED.filter((word) => css.toLowerCase().includes(word))
    .map((word) => `contains "${word}", which VNDB strips`);
  let depth = 0;
  for (const [brace] of css.replace(/\/\*[\s\S]*?\*\/|"[^"\n]*"|'[^'\n]*'/g, '').matchAll(/[{}]/g)) {
    depth += brace === '{' ? 1 : -1;
    if (depth < 0) break;
  }
  if (depth !== 0) found.push('braces do not balance');
  const bytes = Buffer.byteLength(css);
  // only the file people paste has to fit; the readable one is for reading
  if (pasted && bytes > MAX_BYTES) found.push(`${bytes} bytes, over the ${MAX_BYTES} byte limit`);
  return found;
}

const source = fs.readdirSync('src')
  .filter((file) => file.endsWith('.css'))
  .sort() // the number in each file name is its place in the cascade
  .map((file) => fs.readFileSync(`src/${file}`, 'utf8'))
  .join('\n');

const readable = `/* VNDB Storefront, built from src/ (MIT license) */\n\n${forDevices(source)}`;
// The minified file is only made from CSS that already parses and balances.
const outputs = { 'dist/vndb.css': readable };
if (!problems(readable, false).length) {
  outputs['dist/vndb.min.css'] = minify(postcss.parse(readable));
}

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist', { recursive: true });
let failed = false;
for (const [file, css] of Object.entries(outputs)) {
  const found = problems(css, file.endsWith('.min.css'));
  for (const problem of found) console.error(`${file}: ${problem}`);
  if (found.length) {
    failed = true;
  } else {
    fs.writeFileSync(file, css);
    console.log(`${file}: ${Buffer.byteLength(css)} bytes`);
  }
}
process.exitCode = failed ? 1 : 0;
