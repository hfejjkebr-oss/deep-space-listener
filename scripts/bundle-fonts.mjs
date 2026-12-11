// Downloads the Google Fonts used by www/index.html and rewrites the page to use
// local copies, so the app looks the same with no internet. Never fails the build:
// if anything goes wrong the original online <link> is left untouched.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename } from 'node:path';

const HTML = 'www/index.html';
const UA = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36';

try {
  const html = readFileSync(HTML, 'utf8');
  const link = html.match(/<link[^>]+href="(https:\/\/fonts\.googleapis\.com\/[^"]+)"[^>]*>/);
  if (!link) { console.log('No Google Fonts link found, nothing to do.'); process.exit(0); }

  const res = await fetch(link[1].replace(/&amp;/g, '&'), { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error('CSS request failed: ' + res.status);
  let css = await res.text();

  mkdirSync('www/fonts', { recursive: true });
  const urls = [...new Set([...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m => m[1]))];
  if (!urls.length) throw new Error('No font files found in CSS');

  let i = 0;
  for (const u of urls) {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    if (!r.ok) throw new Error('Font request failed: ' + r.status + ' ' + u);
    const name = `${i++}-${basename(new URL(u).pathname)}`;
    writeFileSync('www/fonts/' + name, Buffer.from(await r.arrayBuffer()));
    css = css.split(u).join(name);
  }

  writeFileSync('www/fonts/fonts.css', css);
  writeFileSync(HTML, html.replace(link[0], '<link rel="stylesheet" href="fonts/fonts.css">'));
  console.log(`Bundled ${urls.length} font files.`);
} catch (e) {
  console.warn('Font bundling skipped:', e.message);
}
