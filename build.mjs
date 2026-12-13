import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, transform } from 'esbuild';
const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(root, 'dist');
await fs.mkdir(output, { recursive: true });
await build({ entryPoints: [path.join(root, 'src/site.js')], outfile: path.join(root, 'script.js'), bundle: true, minify: true, format: 'iife', target: ['es2020'], legalComments: 'inline' });
const pages = ['index.html', 'sobre-o-projeto.html', 'politica-de-privacidade.html', 'termos-de-uso.html', '404.html'];
for (const name of [...pages, 'script.js', 'robots.txt', 'sitemap.xml']) {
  await fs.copyFile(path.join(root, name), path.join(output, name));
}
const verificationTags = [
  ['google-site-verification', process.env.GOOGLE_SITE_VERIFICATION],
  ['msvalidate.01', process.env.BING_SITE_VERIFICATION],
].filter(([, token]) => token?.trim()).map(([name, token]) => {
  const value = token.trim();
  if (!/^[a-zA-Z0-9_-]+$/.test(value)) throw new Error('Invalid site verification token: ' + name);
  return '  <meta name="' + name + '" content="' + value + '">';
});
if (verificationTags.length) {
  const homePath = path.join(output, 'index.html');
  const home = await fs.readFile(homePath, 'utf8');
  await fs.writeFile(homePath, home.replace('</head>', verificationTags.join('\n') + '\n</head>'));
}
const css = await fs.readFile(path.join(root, 'styles.css'), 'utf8');
const compiledCss = await transform(css, { loader: 'css', minify: true, target: ['chrome105', 'safari15'] });
await fs.writeFile(path.join(output, 'styles.css'), compiledCss.code);
const documents = await Promise.all(pages.map(name => fs.readFile(path.join(root, name), 'utf8')));
const assetFiles = new Set([...css.matchAll(/url\(assets\/([^)]+)\)/g)].map(match => match[1]));
for (const html of documents) {
  for (const match of html.matchAll(/(?:src|href|content)="(?:https:\/\/[^"]+\/)?assets\/([^"]+)"/g)) {
    assetFiles.add(match[1]);
  }
  for (const [, srcset] of html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)) {
    for (const candidate of srcset.split(',')) {
      const [url] = candidate.trim().split(/\s+/);
      if (url.startsWith('assets/')) assetFiles.add(url.slice('assets/'.length));
    }
  }
}
const assetOutput = path.join(output, 'assets');
await fs.mkdir(assetOutput, { recursive: true });
for (const name of assetFiles) await fs.copyFile(path.join(root, 'assets', name), path.join(assetOutput, name));
// Remove only obsolete regular files in the known generated asset directory.
for (const entry of await fs.readdir(assetOutput, { withFileTypes: true })) if (entry.isFile() && !assetFiles.has(entry.name)) await fs.unlink(path.join(assetOutput, entry.name));
for (const html of documents) {
  const ids = new Set();
  for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) {
    if (ids.has(id)) throw Error('Duplicate ID: ' + id);
    ids.add(id);
  }
  for (const [, href] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const [file, anchor] = href.split('#');
    if (file.includes(':')) continue;
    if (!file && anchor && !ids.has(anchor)) throw Error('Broken anchor: ' + anchor);
    if (file) await fs.access(path.join(output, file));
  }
}
console.log('Built: Motion bundle, minified CSS, ' + assetFiles.size + ' local assets; references verified.');
