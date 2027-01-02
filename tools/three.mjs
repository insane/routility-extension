import { build, transform } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const file = path.join(root, 'vendor', 'three.js');

await build({
  entryPoints: [path.join(root, 'tools', 'three-entry.js')],
  outfile: file,
  bundle: true,
  format: 'esm',
  legalComments: 'inline',
  logLevel: 'info',
});

const bare = await transform(fs.readFileSync(file, 'utf8'), { format: 'esm', minifyWhitespace: true, legalComments: 'inline' });
const { code } = await transform(bare.code, { format: 'esm', legalComments: 'inline' });
fs.writeFileSync(file, code);
