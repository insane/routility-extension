import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

await build({
  entryPoints: [path.join(root, 'tools', 'three-entry.js')],
  outfile: path.join(root, 'vendor', 'three.js'),
  bundle: true,
  format: 'esm',
  legalComments: 'inline',
  logLevel: 'info',
});
