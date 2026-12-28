// Checks the whole site before a merge: node .github/site-check.mjs [folder]
//
// Red when the address of the site is gone, a command that loads something is not on the list below, an own link or anchor leads
// nowhere, a page loads something from another host, a picture carries text, or a file has a kind or a size that doesn't belong here.
// It stops mistakes, not somebody who changes this file too. Outside links are not tried: another site's fault must not stop a repair.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const HOST = 'dodd.zone';
const MOST = 25 * 2 ** 20;

/** Every line of the site with a command that loads something, exactly. A new one is a decision: visitors run it on their computers. */
export const COMMANDS = [
  'npx @dodd-zone/dodd@latest setup',
  'npx @dodd-zone/dodd@latest setup --yes',
  'npx @dodd-zone/dodd@latest start --background',
  'npm install -g @dodd-zone/dodd',
  'corepack pnpm install --frozen-lockfile',
  'pnpm install',
  'pnpm install --frozen-lockfile',
  'git clone --branch main https://github.com/Dodd-Zone/dodd.git dodd-core',
  'claude plugin update dodd@dodd',
];
const LOADS = /(?<![\w@./-])(?:(?:npx|pnpx|bunx)(?:\.cmd)?\s+(?!(?:and|or|is|in|to|for|with|that|needs|takes|downloads|runs)\b)(?=[\w@-])|(?:npm|pnpm|yarn|bun)(?:\.cmd)?\s+(?:-\S+\s+)*(?:install|i|ci|add|dlx|exec|x|create|init|link)\b|git\s+(?:-\S+\s+(?:[^\s-]\S*\s+)?)*(?:clone|pull|fetch|submodule)\b|claude\s+plugin\b|codex\s+plugin\b|gh\s+(?:repo\s+clone|release\s+download|extension)\b|(?:curl|wget|iwr|irm|iex|invoke-webrequest|invoke-restmethod|invoke-expression)\s+(?=\S)|(?:pip3?|pipx|uv|uvx|brew|winget|scoop|choco|apt|apt-get|cargo|go|docker|podman|deno)\s+(?:install|run|pull|tool)\b)/i;

const TEXT = /\.(?:html|css|js|svg|vtt|txt|md)$/;
const KNOWN = /\.(?:html|css|js|svg|vtt|txt|md|webp|png|woff2|mp4)$/;
const NAMES = new Set(['CNAME', 'LICENSE', '.nojekyll']);
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const plain = (text) => text.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, dec, hex, name) => (dec || hex ? String.fromCodePoint(parseInt(dec ?? hex, dec ? 10 : 16)) : ENTITIES[name] ?? all));

/** The lines that a visitor reads. An element inside a line, such as a coloured word of a command, doesn't end it. */
const readable = (html) => plain(html
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\s(?:title|alt|content|data-[\w-]+|aria-label|placeholder|value)=(?:"([^"]*)"|'([^']*)')/g, '>\n$1$2\n<i ')
  .replace(/<\/?(?:p|div|li|ul|ol|pre|code|kbd|br|hr|h[1-6]|t[dhr]|table|section|article|main|header|footer|nav|figure|figcaption|summary|details|button|script|style|title|dt|dd|dl|blockquote)\b[^>]*>/gi, '\n')
  .replace(/<[^>]*>/g, '')).split('\n').map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean);

/** Kinds of the parts of a picture that hold neither pixels nor how to draw them. */
function textIn(name, bytes) {
  const odd = [];
  if (name.endsWith('.png')) {
    for (let at = 8; at + 8 <= bytes.length; at += 12 + bytes.readUInt32BE(at)) odd.push(bytes.toString('latin1', at + 4, at + 8));
    return odd.filter((kind) => ['tEXt', 'zTXt', 'iTXt', 'eXIf'].includes(kind));
  }
  if (name.endsWith('.webp')) {
    for (let at = 12, size; at + 8 <= bytes.length; at += 8 + size + (size & 1)) { size = bytes.readUInt32LE(at + 4); odd.push(bytes.toString('latin1', at, at + 4).trim()); }
    return odd.filter((kind) => !['VP8', 'VP8L', 'VP8X', 'ALPH', 'ANIM', 'ANMF', 'ICCP'].includes(kind));
  }
  return [];
}

/** What is wrong with the site in `root`: one line each. */
export function checkSite(root) {
  const wrong = new Set();
  const files = new Map();
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const at = path.join(dir, entry.name), name = path.relative(root, at).replaceAll('\\', '/');
      if (name === '.git' || name === '.github') continue;
      if (entry.isDirectory()) walk(at);
      else if (!entry.isFile()) wrong.add(`${name}: not a file`);
      else files.set(name, fs.statSync(at).size);
    }
  })(root);
  const bytes = (name) => fs.readFileSync(path.join(root, name));
  const texts = new Map([...files.keys()].filter((name) => TEXT.test(name)).map((name) => [name, bytes(name).toString('utf8')]));

  if (!files.has('CNAME') || bytes('CNAME').toString('utf8').trim() !== HOST) wrong.add(`CNAME: must be ${HOST}, or the site loses its address`);
  for (const must of ['index.html', '404.html', '.nojekyll']) if (!files.has(must)) wrong.add(`${must}: is missing`);
  for (const [name, size] of files) {
    if (size > MOST) wrong.add(`${name}: ${(size / 2 ** 20).toFixed(1)} MB, more than ${MOST / 2 ** 20}`);
    if (!size && name !== '.nojekyll') wrong.add(`${name}: is empty`);
    if (!KNOWN.test(name) && !NAMES.has(name)) wrong.add(`${name}: a kind of file that this site doesn't have`);
    for (const kind of new Set(/\.(?:png|webp)$/.test(name) ? textIn(name, bytes(name)) : [])) wrong.add(`${name}: holds ${kind} data, which can name a place, a person or a program`);
  }

  for (const [name, text] of texts) {
    if (name.endsWith('.html') && !(/<title>[^<]*Dodd/.test(text) && /<\/html>\s*$/.test(text))) wrong.add(`${name}: is not a whole page of this site (a title with Dodd, </html> at the end)`);
    for (const line of name.endsWith('.html') || name.endsWith('.svg') ? readable(text) : text.split('\n').map((l) => l.trim())) {
      if (LOADS.test(line) && !COMMANDS.includes(line)) wrong.add(`${name}: "${line.slice(0, 160)}" is not on the list of commands (.github/site-check.mjs)`);
    }
  }

  const anchors = new Map([...texts].filter(([name]) => name.endsWith('.html')).map(([name, text]) => [name, new Set(['top', ...[...text.replace(/<!--[\s\S]*?-->/g, '').matchAll(/\s(?:id|name)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s"'>]+))/g)].map((m) => plain(m[1] ?? m[2] ?? m[3]))])]));
  /** `loads`: the browser fetches it by itself, so it must be ours. */
  const refer = (name, ref, loads) => {
    const to = plain(ref.trim());
    if (!to || /^(?:data|mailto|blob):/i.test(to) || (to.startsWith('#') && !name.endsWith('.html'))) return;
    let url, file, place;
    try { url = new URL(to, `https://${HOST}/${name.replace(/index\.html$/, '')}`); file = decodeURIComponent(url.pathname).slice(1); place = decodeURIComponent(url.hash.slice(1)); } catch { return void wrong.add(`${name}: "${to}" is no address`); }
    if (!/^https?:$/.test(url.protocol)) return void wrong.add(`${name}: "${to.slice(0, 80)}" is no link of a page`);
    if (url.host !== HOST) {
      if (loads) wrong.add(`${name}: loads ${to} from another host`);
      return;
    }
    if (file === '' || file.endsWith('/')) file += 'index.html';
    else if (!files.has(file) && files.has(`${file}/index.html`)) file += '/index.html';
    if (!files.has(file)) wrong.add(`${name}: ${to} leads to nothing`);
    else if (place && anchors.has(file) && !anchors.get(file).has(place)) wrong.add(`${name}: ${to} has no such place on its page`);
  };
  for (const [name, text] of texts) {
    if (/\.(?:html|svg)$/.test(name)) {
      const body = text.replace(/<!--[\s\S]*?-->/g, '');
      for (const [, tag, rest] of body.matchAll(/<([a-z][\w-]*)((?:(?:\s+|(?<=["'])(?=[a-z]))[^\s=>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>][^\s>]*))?)*)\s*\/?>/gi)) {
        const own = Object.fromEntries([...rest.matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)].map((m) => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4]]));
        const link = tag.toLowerCase() === 'a' || (tag.toLowerCase() === 'link' && /\b(?:canonical|alternate|me)\b/.test(own.rel ?? ''));
        for (const key of ['href', 'xlink:href', 'src', 'poster', 'data-src', 'data-full-src', 'data-full-phone', 'data', 'action', 'formaction']) if (own[key] !== undefined) refer(name, own[key], !link);
        for (const part of (own.srcset ?? '').split(',')) refer(name, part.trim().split(/\s+/)[0], true);
        if (tag.toLowerCase() === 'meta' && /^https?:/.test(own.content ?? '')) refer(name, own.content, /image/.test(own.property ?? own.name ?? ''));
      }
    }
    for (const m of text.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)|@import\s+(['"])([^'"]+)\3/g)) refer(name, m[2] ?? m[4], true);
    const code = name.endsWith('.js') ? text : name.endsWith('.html') ? [...text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join('\n') : '';
    for (const m of code.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|\bfetch\s*\(\s*|\bnew\s+(?:URL|Worker|EventSource|WebSocket)\s*\(\s*|\bsendBeacon\s*\(\s*|\.open\s*\(\s*['"]\w+['"]\s*,\s*|\.src\s*=\s*)(['"`])([^'"`$]+)\1/g)) refer(name, m[2], true);
  }
  return [...wrong].sort();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const wrong = checkSite(path.resolve(process.argv[2] ?? '.'));
  for (const line of wrong) console.log(process.env.GITHUB_ACTIONS ? `::error::${line}` : line);
  console.log(wrong.length ? `site-check: ${wrong.length} wrong` : 'site-check: ok');
  process.exitCode = wrong.length ? 1 : 0;
}
