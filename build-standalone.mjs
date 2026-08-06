import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const entryPath = fileURLToPath(new URL('./cat feeder.entry.jsx', import.meta.url));
const htmlPath = fileURLToPath(new URL('./cat feeder.html', import.meta.url));

const result = await build({
  entryPoints: [entryPath],
  bundle: true,
  write: false,
  minify: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  jsx: 'automatic',
  loader: { '.js': 'jsx' },
});

const bundle = result.outputFiles[0].text;
const html = await readFile(htmlPath, 'utf8');
const moduleStart = html.indexOf('<script type="module">');
const styleStart = html.indexOf('<style>');

if (moduleStart === -1 || styleStart === -1 || styleStart <= moduleStart) {
  throw new Error('Standalone script/style shell was not found in cat feeder.html');
}

const safeBundle = bundle.replace(/<\/script/gi, '<\\/script');
const nextHtml = `${html.slice(0, moduleStart)}<script type="module">${safeBundle}</script>\n${html.slice(styleStart)}`
  .replace(/\r?\n?<script src="\.\/cat feeder extras\.js"><\/script>/g, '')
  .replace(/[ \t]+$/gm, '');

await writeFile(htmlPath, nextHtml, 'utf8');
