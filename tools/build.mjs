import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const zip = args.includes('--zip');
const release = args.includes('--release');
const only = args.includes('--chrome') ? ['chrome'] : args.includes('--firefox') ? ['firefox'] : ['chrome', 'firefox'];
const skip = /^(tools|_metadata|dist|node_modules)\/|^(README\.md|CHANGELOG\.md|locales\/en\.json|package\.json|package-lock\.json)$/;

const inGit = fs.existsSync(path.join(root, '.git'));
const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap(e => {
  const f = dir ? dir + '/' + e.name : e.name;
  if (e.name.startsWith('.') || /^(dist|node_modules)$/.test(f)) return [];
  return e.isDirectory() ? walk(f) : [f];
});
const list = !inGit
  ? walk('').join('\n')
  : release
    ? execFileSync('git', ['ls-tree', '-r', '--name-only', 'HEAD'], { cwd: root, encoding: 'utf8' })
    : execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' });
const all = list.split('\n').filter(f => f && !f.startsWith('.'));
const read = (f) => (release && inGit ? execFileSync('git', ['show', 'HEAD:' + f], { cwd: root, maxBuffer: 64 * 1024 * 1024 }) : fs.readFileSync(path.join(root, f)));
const files = all.filter(f => !skip.test(f) && ((release && inGit) || fs.existsSync(path.join(root, f))));

const keys = Object.keys(JSON.parse(read('locales/en.json')));
const at = new Map(keys.map((k, i) => [k, i]));
function pack(buf) {
  const dict = JSON.parse(buf);
  const out = new Array(keys.length).fill(null);
  for (const [k, v] of Object.entries(dict)) if (at.has(k)) out[at.get(k)] = v;
  return JSON.stringify(out);
}

function build(target) {
  const out = path.join(root, 'dist', target);
  fs.rmSync(out, { recursive: true, force: true });
  for (const f of files) {
    const to = path.join(out, f);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    let data = read(f);
    if (/^locales\/[\w-]+\.json$/.test(f)) data = pack(data);
    else if (f.endsWith('.json') && f !== 'manifest.json') data = JSON.stringify(JSON.parse(data));
    else if (target === 'firefox' && f.endsWith('.css')) data = String(data).replaceAll('chrome-extension://', 'moz-extension://');
    fs.writeFileSync(to, data);
  }
  fs.writeFileSync(path.join(out, 'locales', 'keys.json'), JSON.stringify(keys));

  const manifest = JSON.parse(fs.readFileSync(path.join(out, 'manifest.json'), 'utf8'));
  if (target === 'firefox') {
    manifest.background = { scripts: ['src/core/net.js', manifest.background.service_worker] };
    manifest.browser_specific_settings = {
      gecko: {
        id: 'routility@routility.io',
        strict_min_version: '128.0',
        data_collection_permissions: { required: ['none'] },
      },
    };
    fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  }
  console.log(`${target} build ${manifest.version} in ${path.relative(root, out)}`);

  if (zip) {
    const file = path.join(root, 'dist', `RoUtility-${manifest.version}${target === 'firefox' ? '-firefox' : ''}.zip`);
    fs.rmSync(file, { force: true });
    execFileSync('zip', ['-qrX9', file, '.'], { cwd: out });
    console.log(`Zipped to ${path.relative(root, file)} (${(fs.statSync(file).size / 1048576).toFixed(2)} MB)`);
  }
}

only.forEach(build);
