import { fetchAsset, loadModel, assetIdOf, descendants } from './avatar.js';

const FIELDS = [
  ['ShirtTemplate', 'Shirt template'], ['PantsTemplate', 'Pants template'], ['Graphic', 'T-shirt picture'],
  ['ColorMap', 'Texture'], ['ColorMapContent', 'Texture'],
  ['TextureId', 'Texture'], ['TextureID', 'Texture'], ['TextureContent', 'Texture'],
  ['Texture', 'Picture'],
];
const EFFECTS = new Set(['ParticleEmitter', 'Beam', 'Trail', 'Fire', 'Smoke', 'Sparkles']);
const MOST = 10;

function pictureType(buffer) {
  const b = new Uint8Array(buffer, 0, Math.min(12, buffer.byteLength));
  if (b[0] === 0x89 && b[1] === 0x50) return ['png', 'image/png'];
  if (b[0] === 0xff && b[1] === 0xd8) return ['jpg', 'image/jpeg'];
  if (b[0] === 0x47 && b[1] === 0x49) return ['gif', 'image/gif'];
  if (b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57) return ['webp', 'image/webp'];
  return null;
}

const whyNot = (e) => (/ (401|403|409)$/.test(String(e && e.message)) ? 'locked' : 'failed');

function pictureIds(model) {
  const found = [];
  for (const node of model.roots.flatMap(descendants)) {
    for (const p of node.props) {
      const rank = FIELDS.findIndex(f => f[0] === p.name);
      if (rank < 0) continue;
      const id = assetIdOf(p.value);
      if (!id) continue;
      const effect = EFFECTS.has(node.className);
      const order = rank + (effect ? 100 : 0);
      const seen = found.find(f => f.id === id);
      if (seen && seen.order <= order) continue;
      if (seen) found.splice(found.indexOf(seen), 1);
      found.push({ id, label: effect ? 'Effect' : FIELDS[rank][1], order });
    }
  }
  return found.sort((a, b) => a.order - b.order);
}

export async function getTemplates(assetId) {
  let ids;
  try {
    const { buffer } = await fetchAsset(assetId);
    if (pictureType(buffer)) ids = [{ id: String(assetId), label: 'Original picture' }];
    else ids = pictureIds((await loadModel(assetId)).model);
  } catch (e) {
    return { ok: false, why: whyNot(e) };
  }
  if (!ids.length) return { ok: false, why: 'none' };
  const files = [];
  let why = 'locked';
  for (const { id, label } of ids.slice(0, MOST)) {
    try {
      const { buffer } = await fetchAsset(id);
      const type = pictureType(buffer);
      if (!type) continue;
      const blob = new Blob([buffer], { type: type[1] });
      const bmp = await createImageBitmap(blob);
      files.push({ id, label, blob, ext: type[0], width: bmp.width, height: bmp.height });
      bmp.close();
    } catch (e) {
      if (whyNot(e) === 'failed') why = 'failed';
    }
  }
  return files.length ? { ok: true, files } : { ok: false, why };
}

export function saveTemplate(file, itemName) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file.blob);
  a.download = `${String(itemName || file.id).replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 80) || file.id} ${file.label.toLowerCase()}.${file.ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
