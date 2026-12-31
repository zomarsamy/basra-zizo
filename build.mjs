/* بناء الموقع: تصغير وتجميع الملفات، وأسماء بـ hash عشان تتخزّن في المتصفح للأبد.
   التشغيل: npm run build  (الناتج بيتكتب في public/، والمصدر في web/) */
import { transformSync } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const W = 'web', P = 'public', A = path.join(P, 'a');
const rd = (f) => fs.readFileSync(path.join(W, f), 'utf8');
const hash = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);
const BANNER = '/* © 2026 Omar Samy. All rights reserved. Basra Zizo (بصرة زيزو). Unauthorized copying or republishing is prohibited. */\n';

fs.rmSync(A, { recursive: true, force: true });
fs.mkdirSync(path.join(A, 'f'), { recursive: true });

/* الخطوط: نسخة محلية (بدل Google Fonts) عشان مفيش اتصالات خارجية ولا تأخير */
const FN = 'node_modules';
const fonts = [
  ['readex-ar', `${FN}/@fontsource-variable/readex-pro/files/readex-pro-arabic-wght-normal.woff2`, "'Readex Pro'", '160 700', 'U+0600-06FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE80-FEFC'],
  ['readex-la', `${FN}/@fontsource-variable/readex-pro/files/readex-pro-latin-wght-normal.woff2`, "'Readex Pro'", '160 700', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'],
  ['playfair', `${FN}/@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff2`, "'Playfair Display'", '700', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'],
];
let faceCss = '';
const fontFiles = {};
for (const [id, src, fam, wt, ur] of fonts) {
  const buf = fs.readFileSync(src), name = `${id}.${hash(buf.toString('latin1'))}.woff2`;
  fs.writeFileSync(path.join(A, 'f', name), buf); fontFiles[id] = `/a/f/${name}`;
  faceCss += `@font-face{font-family:${fam};font-style:normal;font-weight:${wt};font-display:swap;src:url(${fontFiles[id]}) format("woff2");unicode-range:${ur}}`;
}

const emit = (name, ext, code) => { const f = `${name}.${hash(code)}.${ext}`; fs.writeFileSync(path.join(A, f), code); return `/a/${f}`; };
const minJs = (s) => BANNER + transformSync(s, { minify: true, target: 'es2019', legalComments: 'none' }).code;

const appJs = emit('app', 'js', minJs([rd('game.js'), rd('account.js'), rd('app.js')].join('\n;\n')));
const appCss = emit('app', 'css', faceCss + transformSync(rd('app.css'), { loader: 'css', minify: true }).code);
const statsJs = emit('stats', 'js', minJs([rd('account.js'), rd('stats.js')].join('\n;\n')));
const rulesJs = emit('rules', 'js', minJs(rd('rules.js')));

const squash = (h) => h.replace(/<!--(?!\[)[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\n\s*/g, '\n');
let idx = rd('index.html')
  .replace(/<link rel="preconnect"[^>]*>\n?/g, '')
  .replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>\n?/g, '')
  .replace(/<noscript><link rel="stylesheet" href="https:\/\/fonts[^>]*><\/noscript>\n?/g, '')
  .replace('<link rel="stylesheet" href="/app.css">', `<link rel="preload" href="${fontFiles['readex-ar']}" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="${appCss}">`)
  .replace(/<script src="\/game\.js"><\/script>\s*<script src="\/account\.js"><\/script>\s*<script src="\/app\.js"><\/script>/, `<script src="${appJs}" defer></script>`);
fs.writeFileSync(path.join(P, 'index.html'), squash(idx));
fs.writeFileSync(path.join(P, 'stats.html'), squash(rd('stats.html').replace(/<script src="\/account\.js"><\/script>\s*<script src="\/stats\.js"><\/script>/, `<script src="${statsJs}" defer></script>`)));
fs.writeFileSync(path.join(P, 'rules.html'), squash(rd('rules.html').replace('<script src="/rules.js"></script>', `<script src="${rulesJs}" defer></script>`)));

const assets = ['/', appJs, appCss, fontFiles['readex-ar'], fontFiles['readex-la'], fontFiles.playfair, '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];
const swSrc = rd('sw.js').replace('__CACHE__', 'bz-' + hash(appJs + appCss)).replace('__ASSETS__', JSON.stringify(assets));
fs.writeFileSync(path.join(P, 'sw.js'), transformSync(swSrc, { minify: true, target: 'es2019' }).code);
console.log('built', { appJs, appCss, statsJs, rulesJs });
