import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const zip = args.includes('--zip');
const release = args.includes('--release');
const out = path.join(root, 'dist', 'firefox');
const skip = /^(tools|_metadata|dist)\/|^(README\.md|CHANGELOG\.md|locales\/en\.json)$/;

const list = release
  ? execFileSync('git', ['ls-tree', '-r', '--name-only', 'HEAD'], { cwd: root, encoding: 'utf8' })
  : execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' });
const files = list.split('\n').filter(f => f && !skip.test(f) && !f.startsWith('.'));

fs.rmSync(out, { recursive: true, force: true });
for (const f of files) {
  const to = path.join(out, f);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  if (release) fs.writeFileSync(to, execFileSync('git', ['show', 'HEAD:' + f], { cwd: root, maxBuffer: 64 * 1024 * 1024 }));
  else if (fs.existsSync(path.join(root, f))) fs.copyFileSync(path.join(root, f), to);
}

for (const f of files.filter(f => f.endsWith('.css'))) {
  const file = path.join(out, f);
  if (!fs.existsSync(file)) continue;
  const css = fs.readFileSync(file, 'utf8');
  if (css.includes('chrome-extension://')) fs.writeFileSync(file, css.replaceAll('chrome-extension://', 'moz-extension://'));
}

const manifest = JSON.parse(fs.readFileSync(path.join(out, 'manifest.json'), 'utf8'));
manifest.background = { scripts: ['src/core/net.js', manifest.background.service_worker] };
manifest.browser_specific_settings = {
  gecko: {
    id: 'routility@routility.io',
    strict_min_version: '128.0',
    data_collection_permissions: { required: ['none'] },
  },
};
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Firefox build ${manifest.version} in ${path.relative(root, out)} (${files.length} files)`);

if (zip) {
  const file = path.join(root, 'dist', `RoUtility-${manifest.version}-firefox.zip`);
  fs.rmSync(file, { force: true });
  execFileSync('zip', ['-qrX', file, '.'], { cwd: out });
  console.log(`Zipped to ${path.relative(root, file)}`);
}
