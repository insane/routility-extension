import * as T from '../../vendor/three.js';

export const SPOTS = [[0, -1.2], [-2.55, -2.1], [2.55, -2.1], [-4.8, 0.7], [4.8, 0.7], [-5.4, -3.7], [5.4, -3.7], [-5.4, 4.4], [5.4, 4.4]];
const START = { x: 0, z: 9.2, yaw: 0, pitch: -0.06 };
const EYE = 2.35;
const GLOW = '#8fa2ff';
const FONT = '"Builder Sans", Montserrat, "Avenir Next", Arial, sans-serif';

function hashUrls(hash) {
  let n = 31;
  for (const c of hash) n ^= c.charCodeAt(0);
  const first = n % 8;
  return [first, 0, 1, 2, 3, 4, 5, 6, 7].filter((x, i, all) => all.indexOf(x) === i).map(x => `https://t${x}.rbxcdn.com/${hash}`);
}

async function file(hash, signal) {
  if (!/^[\w-]+$/.test(hash || '')) throw new Error('bad file');
  for (const url of hashUrls(hash)) {
    const r = await fetch(url, { credentials: 'omit', signal });
    if (r.ok) return r;
  }
  throw new Error('no file');
}

async function picture(blob) {
  const t = new T.Texture(await createImageBitmap(blob, { imageOrientation: 'flipY' }));
  t.flipY = false;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

async function model(info, signal) {
  const [obj, map] = await Promise.all([file(info.obj, signal).then(r => r.text()), file(info.textures[0], signal).then(r => r.blob()).then(picture)]);
  const mesh = new T.OBJLoader().parse(obj);
  mesh.traverse((m) => {
    if (!m.isMesh) return;
    m.material = new T.MeshStandardMaterial({ map, roughness: 0.5, metalness: 0.05, side: T.DoubleSide, alphaTest: 0.08 });
    m.castShadow = true;
    m.receiveShadow = true;
  });
  return mesh;
}

async function flat(url, signal) {
  const map = await picture(await fetch(url, { credentials: 'omit', signal }).then(r => r.blob()));
  return new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map, transparent: true, side: T.DoubleSide, alphaTest: 0.05 }));
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function fitText(g, text, size, width, weight) {
  let f = size;
  do g.font = `${weight} ${f}px ${FONT}`; while (g.measureText(text).width > width && (f -= 2) > 20);
}

export function openRoom({ host, title, items, load, onPick, onReady }) {
  const stop = new AbortController();
  const r = new T.WebGLRenderer({ antialias: true });
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  r.toneMapping = T.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  host.appendChild(r.domElement);
  let ratio = Math.min(1.5, window.devicePixelRatio || 1);
  const s = new T.Scene();
  s.background = new T.Color('#0b0d16');
  s.fog = new T.Fog('#0b0d16', 16, 40);
  const pm = new T.PMREMGenerator(r);
  s.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
  s.environmentIntensity = 0.28;
  pm.dispose();
  const cam = new T.PerspectiveCamera(47, 1, 0.1, 60);
  cam.rotation.order = 'YXZ';
  const at = { ...START };
  const mat = (color, roughness = 0.8, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const add = (geo, material, x, y, z, ry = 0) => {
    const m = new T.Mesh(geo, material);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.receiveShadow = true;
    s.add(m);
    return m;
  };
  const mirror = new T.Reflector(new T.PlaneGeometry(16, 17), { textureWidth: 1024, textureHeight: 640, color: 0x8a8a90 });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.set(0, -0.002, 3);
  s.add(mirror);
  const floorMat = new T.MeshStandardMaterial({ color: '#1a1e2e', roughness: 0.5, transparent: true, opacity: 0.84 });
  add(new T.PlaneGeometry(16, 17), floorMat, 0, 0, 3).rotation.x = -Math.PI / 2;
  const wall = (w, x, z, ry) => {
    add(new T.PlaneGeometry(w, 7), mat('#3a4270', 0.95), x, 3.5, z, ry);
    add(new T.BoxGeometry(w, 0.18, 0.06), mat('#111422'), x, 0.09, z, ry);
    add(new T.BoxGeometry(w, 0.05, 0.05), new T.MeshBasicMaterial({ color: GLOW }), x * 0.994, 5.2, z + (x ? 0 : z < 0 ? 0.05 : -0.05), ry);
  };
  wall(16, 0, -5.5, 0);
  wall(16, 0, 11.5, Math.PI);
  wall(17, -8, 3, Math.PI / 2);
  wall(17, 8, 3, -Math.PI / 2);
  add(new T.PlaneGeometry(6.4, 1), new T.MeshBasicMaterial({ transparent: true, map: canvasTexture(1280, 200, (g) => {
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    fitText(g, title, 104, 1240, 700);
    g.fillText(title, 640, 128);
  }) }), 0, 4.45, -5.44);
  s.add(new T.HemisphereLight('#7c8cff', '#1a1020', 0.55));
  const fill = new T.PointLight('#6f7dff', 26, 14);
  fill.position.set(0, 4, 5);
  s.add(fill);

  const targets = [];
  items.slice(0, SPOTS.length).forEach((item, i) => {
    const [x, z] = SPOTS[i];
    const main = i === 0;
    const h = main ? 1.15 : 1.05;
    const w = main ? 1.7 : 1.15;
    const yaw = Math.abs(x) > 5 && z > 3 ? -Math.sign(x) * 0.9 : -x * 0.075;
    const spot = new T.SpotLight('#fff3dc', main ? 150 : 95, 14, 0.36, 0.55, 1.6);
    spot.position.set(x * 0.92, 6.4, z + 2.1);
    spot.target.position.set(x, h, z);
    if (i < 5) {
      spot.castShadow = true;
      spot.shadow.mapSize.set(1024, 1024);
      spot.shadow.bias = -0.0006;
      spot.shadow.normalBias = 0.02;
    }
    s.add(spot, spot.target);
    const ped = add(new T.RoundedBoxGeometry(w, h, w, 4, 0.05), mat(main ? '#e9ebf5' : '#d5d8e6', 0.45), x, h / 2, z, yaw);
    ped.castShadow = true;
    if (main) {
      add(new T.CylinderGeometry(1.75, 1.85, 0.16, 96), mat('#39406a', 0.4), x, 0.08, z);
      add(new T.TorusGeometry(1.77, 0.018, 8, 128), new T.MeshBasicMaterial({ color: GLOW }), x, 0.165, z).rotation.x = Math.PI / 2;
    }
    const pw = w * 0.84;
    const plate = add(new T.PlaneGeometry(pw, pw * 0.42), new T.MeshStandardMaterial({ roughness: 0.5, map: canvasTexture(800, 336, (g) => {
      g.fillStyle = '#161a2b';
      g.fillRect(0, 0, 800, 336);
      g.textAlign = 'center';
      g.fillStyle = '#fff';
      fitText(g, item.name, 74, 730, 700);
      g.fillText(item.name, 400, [190, 145, 108][item.lines.length]);
      item.lines.forEach((text, n) => {
        g.fillStyle = n ? '#7fd6a2' : '#a9b6ff';
        fitText(g, text, 62, 730, 600);
        g.fillText(text, 400, (item.lines.length > 1 ? 196 : 250) + n * 84);
      });
    }) }), x + Math.sin(yaw) * (w / 2 + 0.006), h * 0.62, z + Math.cos(yaw) * (w / 2 + 0.006), yaw);
    ped.userData.pick = plate.userData.pick = i;
    targets.push(ped, plate);
    const show = async () => {
      let info = null;
      try { info = await load(item, stop.signal); } catch {}
      let o = null;
      let face = 0;
      try {
        if (info && info.obj && info.textures && info.textures[0]) {
          o = await model(info, stop.signal);
          const d = info.camera && info.camera.direction;
          face = d ? -Math.atan2(d.x, d.z) : 0;
        }
      } catch {}
      if (!o && item.thumb) { try { o = await flat(item.thumb, stop.signal); } catch {} }
      if (!o || stop.signal.aborted) return;
      const box = new T.Box3().setFromObject(o);
      const size = box.getSize(new T.Vector3());
      const k = (main ? 1.75 : 1.22) / Math.max(size.x, size.y, size.z, 0.001);
      o.position.sub(box.getCenter(new T.Vector3()));
      const g = new T.Group();
      g.add(o);
      g.scale.setScalar(k);
      g.rotation.y = face + yaw;
      g.position.set(x, h + size.y * k / 2 + 0.08, z);
      g.traverse((m) => { m.userData.pick = i; });
      s.add(g);
      targets.push(g);
      wake();
    };
    item.job = show();
  });
  Promise.all(items.slice(0, SPOTS.length).map(i => i.job)).then(() => { if (!stop.signal.aborted && onReady) onReady(); });

  const held = new Set();
  let frame = 0;
  let last = 0;
  let slow = 0;
  let queued = false;
  const free = (x, z) => Math.abs(x) < 7.4 && z > -4.9 && z < 10.9 && !items.some((it, i) => i < SPOTS.length && Math.hypot(x - SPOTS[i][0], z - SPOTS[i][1]) < (i ? 1.05 : 2.05));

  function draw() {
    cam.position.set(at.x, EYE, at.z);
    cam.rotation.set(at.pitch, at.yaw, 0);
    r.render(s, cam);
  }

  function tick(now) {
    frame = 0;
    queued = false;
    const gap = last ? now - last : 16;
    const dt = Math.min(0.05, gap / 1000);
    const go = (held.has('w') || held.has('arrowup') ? 1 : 0) - (held.has('s') || held.has('arrowdown') ? 1 : 0);
    const side = (held.has('d') ? 1 : 0) - (held.has('a') ? 1 : 0);
    const turn = (held.has('arrowleft') ? 1 : 0) - (held.has('arrowright') ? 1 : 0);
    const moving = go || side || turn;
    if (moving) {
      at.yaw += turn * dt * 1.7;
      const n = Math.hypot(go, side) || 1;
      const step = 3.6 * dt / n;
      const x = at.x + (-Math.sin(at.yaw) * go + Math.cos(at.yaw) * side) * step;
      const z = at.z + (-Math.cos(at.yaw) * go - Math.sin(at.yaw) * side) * step;
      if (free(x, at.z)) at.x = x;
      if (free(at.x, z)) at.z = z;
      slow = last && gap > 45 && gap < 1000 ? slow + 1 : 0;
      if (slow > 12 && (mirror.visible || ratio > 1)) {
        slow = 0;
        if (mirror.visible) { mirror.visible = false; floorMat.opacity = 1; }
        else { ratio = 1; size(); }
      }
    }
    last = moving ? now : 0;
    draw();
    if (moving) wake();
  }

  function wake() {
    if (queued || stop.signal.aborted) return;
    queued = true;
    frame = requestAnimationFrame(tick);
  }

  function size() {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    r.setPixelRatio(ratio);
    r.setSize(w, h);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    wake();
  }

  const ray = new T.Raycaster();
  function hit(e) {
    const b = r.domElement.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam);
    const found = ray.intersectObjects(targets, true)[0];
    return found && found.object.userData.pick !== undefined ? found.object.userData.pick : -1;
  }

  let drag = null;
  const opts = { signal: stop.signal };
  r.domElement.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 };
    r.domElement.setPointerCapture(e.pointerId);
  }, opts);
  r.domElement.addEventListener('pointermove', (e) => {
    if (!drag) {
      r.domElement.style.cursor = hit(e) >= 0 ? 'pointer' : 'grab';
      return;
    }
    if (drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.far += Math.abs(dx) + Math.abs(dy);
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (drag.far < 5) return;
    r.domElement.style.cursor = 'grabbing';
    at.yaw += dx * 0.0032;
    at.pitch = Math.max(-0.7, Math.min(0.5, at.pitch + dy * 0.0026));
    wake();
  }, opts);
  const drop = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const tap = drag.far < 5 && e.type === 'pointerup';
    drag = null;
    if (tap) onPick(hit(e));
  };
  r.domElement.addEventListener('pointerup', drop, opts);
  r.domElement.addEventListener('pointercancel', drop, opts);
  r.domElement.addEventListener('wheel', (e) => {
    e.preventDefault();
    const step = -Math.sign(e.deltaY) * 0.35;
    const x = at.x - Math.sin(at.yaw) * step;
    const z = at.z - Math.cos(at.yaw) * step;
    if (free(x, at.z)) at.x = x;
    if (free(at.x, z)) at.z = z;
    wake();
  }, { passive: false, signal: stop.signal });
  const resize = new ResizeObserver(size);
  resize.observe(host);
  size();

  return {
    key(name, down) {
      if (!/^([wasd]|arrow(up|down|left|right))$/.test(name)) return false;
      if (down) held.add(name);
      else held.delete(name);
      wake();
      return true;
    },
    release() { held.clear(); },
    shot() {
      draw();
      return new Promise(done => r.domElement.toBlob(done, 'image/png'));
    },
    close() {
      stop.abort();
      cancelAnimationFrame(frame);
      resize.disconnect();
      mirror.dispose();
      s.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.shadow && o.shadow.map) o.shadow.map.dispose();
        for (const m of [].concat(o.material || [])) {
          if (m.map) m.map.dispose();
          m.dispose();
        }
      });
      s.environment.dispose();
      r.dispose();
      r.forceContextLoss();
      r.domElement.remove();
    },
  };
}
