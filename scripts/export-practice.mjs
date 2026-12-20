// Package the same practice UI without an account, external scripts or telemetry.
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { writeFileSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
const [dest, fontDir, which = 'check'] = process.argv.slice(2);
if (!dest?.endsWith('.html')) throw Error('output must be an html file');
const built = await build({
  configFile: false,
  define: { PRACTICE_FORM: JSON.stringify(which), 'process.env.NODE_ENV': JSON.stringify('production') },
  plugins: [react()],
  logLevel: 'warn',
  build: {
    write: false,
    cssCodeSplit: false,
    assetsInlineLimit: Infinity,
    lib: { entry: resolve('src/practice/credentials/portable.tsx'), name: 'JargonPractice', formats: ['iife'] },
    rollupOptions: { output: { codeSplitting: false } },
  },
});
const chunks = (Array.isArray(built) ? built : [built]).flatMap((b) => b.output);
const code = chunks.find((x) => x.type === 'chunk').code;
const css = chunks
  .filter((x) => x.fileName.endsWith('.css'))
  .map((x) => x.source)
  .join('\n');
if (!css.includes('--accent-jargon') || !code.length) throw Error('expected practice styles and script');
const face = (family, file, weight) =>
  '@font-face{font-family:"' +
  family +
  '";font-weight:' +
  weight +
  ';src:url(data:font/woff2;base64,' +
  readFileSync(join(fontDir, file)).toString('base64') +
  ') format("woff2")}';
const fonts = fontDir
  ? face('IBM Plex Sans', 'ibm-plex-sans-latin.woff2', '100 700') +
    face('IBM Plex Mono', 'ibm-plex-mono-600-latin.woff2', '600')
  : '';
const license = fontDir
  ? '<!-- ' + readFileSync(join(fontDir, 'OFL.txt'), 'utf8').replaceAll('--', '- -') + ' -->'
  : '';
const title = which === 'study' ? 'jargon · certification study' : 'jargon · AIGP practice';
writeFileSync(
  dest,
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>' +
    title +
    '</title>' +
    license +
    '<style>' +
    fonts +
    css +
    'html,body,#root{height:auto;min-height:100%;overflow:visible}' +
    '</style></head><body class="bg-bg-base font-sans text-text-primary antialiased"><main id="root" style="padding:clamp(16px,4vw,48px) 16px"><noscript>Open this file in a browser with JavaScript enabled.</noscript></main><script>' +
    code.replaceAll('</script', '<\\/script') +
    '</script></body></html>',
);
