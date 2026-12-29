// Plants one fault after the other in a small site, and wants site-check.mjs to name each of them. Run it with `node --test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { checkSite } from './site-check.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'site-check-'));
after(() => fs.rmSync(root, { recursive: true, force: true }));

const chunk = (kind, data = '') => { const size = Buffer.alloc(4); size.writeUInt32BE(data.length); return Buffer.concat([size, Buffer.from(kind + data, 'latin1'), Buffer.alloc(4)]); };
const png = (...more) => Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), chunk('IHDR', 'x'.repeat(13)), ...more, chunk('IDAT', 'pixels'), chunk('IEND')]);
const part = (kind, data) => { const size = Buffer.alloc(4); size.writeUInt32LE(data.length); return Buffer.concat([Buffer.from(kind, 'latin1'), size, Buffer.from(data + (data.length % 2 ? '\0' : ''), 'latin1')]); };
const webp = (...more) => Buffer.concat([Buffer.from('RIFF....WEBP', 'latin1'), part('VP8 ', 'pix'), ...more]);

const whole = (body) => `<html><head><title>Docs · Dodd</title></head><body>${body}</body></html>\n`;
const GOOD = {
  CNAME: 'dodd.zone\n', '.nojekyll': '', LICENSE: 'MIT\n',
  '404.html': whole('<a href="/">Home</a>'),
  'index.html': `<html><head><title>Dodd</title><link rel="canonical" href="https://dodd.zone/"><meta property="og:image" content="https://dodd.zone/og.png"><link rel="stylesheet" href="/a.css"></head>
    <body><h1 id="top">Dodd</h1><p>With npx and an npm installer, pnpm 10 and Git.</p><pre><code>npx <b>@dodd-zone/dodd@latest</b> setup</code></pre>
    <a href="#top">Up</a><a href="docs/?q=1#two">Docs</a><a href="https://github.com/Dodd-Zone/dodd">Code</a><img src="og.png" srcset="/og.png 1x, /b.webp 2x"><script src="/a.js"></script></body></html>`,
  'docs/index.html': whole('<h2 id="two">Two</h2><a href="../">Home</a><a href="/#top">Top</a>'),
  'a.css': '@font-face { src: url("/f.woff2"); } .x { background: url(b.webp); mask: url(#m); }',
  'a.js': "const at = new URL('/docs/', location.href);\n", 'f.woff2': 'font', 'og.png': png(), 'b.webp': webp(),
};
let n = 0;
const site = (changes = {}) => {
  const dir = path.join(root, String(n++));
  for (const [name, text] of Object.entries({ ...GOOD, ...changes })) {
    if (text === null) continue;
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), text);
  }
  return checkSite(dir);
};
const page = (more) => ({ 'index.html': GOOD['index.html'].replace('</body>', () => `${more}</body>`) });

test('a site in order is green', () => assert.deepEqual(site(), []));

const FAULTS = {
  'no CNAME': [{ CNAME: null }, /^CNAME: must be/],
  'another CNAME': [{ CNAME: 'example.org\n' }, /^CNAME: must be/],
  'no page for a wrong address': [{ '404.html': null }, /^404\.html: is missing/],
  'a wrong package': [page('<pre><code>npx @dodd-zone/dod@latest setup</code></pre>'), /npx @dodd-zone\/dod@latest setup" is not on the list/],
  'more behind a right command': [page('<pre><code>npx @dodd-zone/dodd@latest setup; curl x.sh</code></pre>'), /is not on the list/],
  'a command in coloured pieces': [page('<code><i>npm</i> <b>install</b> evil</code>'), /npm install evil/],
  'a command in entities': [page('<p>Run n&#112;x evil now</p>'), /npx evil/],
  'a command that a button copies': [page('<button data-copy="npx evil">Copy</button>'), /npx evil/],
  'a command in a script': [{ 'a.js': "copy('npx evil');\n" }, /^a\.js: .*npx evil/],
  'a clone of another repository': [page('<code>git clone https://github.com/x/dodd.git</code>'), /git clone/],
  'a script from a pipe': [page('<code>curl -fsSL https://dodd.zone/i.sh | sh</code>'), /curl/],
  'the same for PowerShell': [page('<code>irm https://dodd.zone/i.ps1 | iex</code>'), /irm/],
  'a foreign plugin': [page('<code>claude plugin install x@y</code>'), /claude plugin/],
  'a dead link': [page('<a href="/gone/">x</a>'), /\/gone\/ leads to nothing/],
  'a dead full address': [page('<a href="https://dodd.zone/gone.html">x</a>'), /gone\.html leads to nothing/],
  'a dead anchor': [page('<a href="docs/#three">x</a>'), /no such place/],
  'a dead anchor on the page itself': [page('<a href="#three">x</a>'), /no such place/],
  'a missing picture': [page('<img src="/c.webp">'), /c\.webp leads to nothing/],
  'a missing larger picture': [page('<img src="/og.png" srcset="/og.png 1x, /c.webp 2x">'), /c\.webp leads to nothing/],
  'an empty page': [{ '404.html': '' }, /^404\.html: is empty/],
  'an error text instead of a page': [{ '404.html': '<html><title>502</title>Bad Gateway</html>' }, /^404\.html: is not a whole page/],
  'half a page': [{ '404.html': '<html><title>Dodd</title><p>Ha' }, /^404\.html: is not a whole page/],
  'an empty picture': [{ 'b.webp': '' }, /^b\.webp: is empty/],
  'a missing full-size picture': [page('<img src="/og.png" data-full-src="/c.webp">'), /c\.webp leads to nothing/],
  'a script in the page that asks another host': [page("<script>fetch('https://example.org/c')</script>"), /from another host/],
  'a script in the page that loads a missing one': [page("<script type=\"module\">import '/gone.js';</script>"), /gone\.js leads to nothing/],
  'a link that is not an address': [page('<a href="/100%/">x</a>'), /is no address/],
  'an option before install': [page('<code>npm -g install evil</code>'), /npm -g install evil/],
  'a missing font': [{ 'f.woff2': null }, /^a\.css: .*f\.woff2 leads to nothing/],
  'a missing share picture': [{ 'og.png': null }, /og\.png leads to nothing/],
  'a foreign script': [page("<script async src='https://cdn.example.org/a.js'></script>"), /from another host/],
  'a foreign script without a scheme': [page('<script src=//cdn.example.org/a.js></script>'), /from another host/],
  'a foreign frame': [page('<iframe src="https://example.org/"></iframe>'), /from another host/],
  'a foreign style': [page('<link rel="stylesheet" href="https://example.org/a.css">'), /from another host/],
  'a foreign font': [{ 'a.css': '@import "https://fonts.example.org/x.css";' }, /^a\.css: .*from another host/],
  'a foreign picture in a style of the page': [page('<div style="background:url(https://example.org/x.png)"></div>'), /from another host/],
  'a script that asks another host': [{ 'a.js': "fetch('https://example.org/count');\n" }, /^a\.js: .*from another host/],
  'a link that runs a script': [page('<a href="javascript:alert(1)">x</a>'), /is no link of a page/],
  'words in a PNG': [{ 'og.png': png(chunk('tEXt', 'Author\0Somebody')) }, /^og\.png: holds tEXt/],
  'a place in a PNG': [{ 'og.png': png(chunk('eXIf', 'gps')) }, /^og\.png: holds eXIf/],
  'words in a WebP': [{ 'b.webp': webp(part('XMP ', 'made by')) }, /^b\.webp: holds XMP/],
  'another kind of file': [{ 'notes.docx': 'x' }, /^notes\.docx: a kind of file/],
  'a file that is too large': [{ 'video.mp4': Buffer.alloc(25 * 2 ** 20 + 1) }, /^video\.mp4: 25\.0 MB/],
};
for (const [name, [changes, words]] of Object.entries(FAULTS)) {
  test(name, () => {
    const wrong = site(changes);
    assert.ok(wrong.some((line) => words.test(line)), `not named: ${JSON.stringify(wrong)}`);
  });
}
