import * as T from '../../vendor/three.js';
import { exhibit, calmDown } from './museum.js';

const LIVE = 3;
const views = new Set();
const awake = [];
let gl = null;
let env = null;
let frame = 0;
const still = window.matchMedia('(prefers-reduced-motion: reduce)');

function renderer() {
  if (gl) return gl;
  gl = new T.WebGLRenderer({ antialias: true, alpha: true });
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.1;
  gl.setClearColor(0x000000, 0);
  const pm = new T.PMREMGenerator(gl);
  env = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
  pm.dispose();
  return gl;
}

function finish() {
  if (!gl || awake.length) return;
  env.dispose();
  gl.dispose();
  gl.forceContextLoss();
  gl = env = null;
}

function wake() {
  if (!frame) frame = requestAnimationFrame(tick);
}

function tick(now) {
  frame = 0;
  let again = false;
  for (const v of [...awake]) {
    if (!v.canvas.isConnected) {
      v.gone = v.gone || now;
      if (now - v.gone > 2500) v.sleep();
      else again = true;
      continue;
    }
    v.gone = 0;
    if (!v.group || !v.visible || document.hidden) continue;
    v.step(now);
    if (v.dirty || !still.matches || v.held) again = true;
  }
  if (again) wake();
}

document.addEventListener('visibilitychange', wake);

const watch = new IntersectionObserver((list) => {
  for (const e of list) {
    const v = [...views].find(x => x.canvas === e.target);
    if (!v) continue;
    v.visible = e.isIntersecting;
    if (v.visible && !v.group && !v.loading) v.load();
    if (v.visible) { v.last = 0; wake(); }
  }
});

class View {
  constructor(canvas, opts) {
    this.canvas = canvas;
    this.opts = opts;
    this.g = canvas.getContext('2d');
    this.spin = 0;
    this.speed = 0.7;
    this.effects = [];
  }

  async load() {
    this.loading = true;
    this.stop = new AbortController();
    const signal = this.stop.signal;
    let made = null;
    try { made = await exhibit(this.opts.item, this.opts.load, signal); } catch {}
    this.loading = false;
    if (!made || signal.aborted) { if (!signal.aborted && this.opts.onFail) this.opts.onFail(); return; }
    renderer();
    this.scene = new T.Scene();
    this.scene.environment = env;
    this.scene.environmentIntensity = 0.55;
    const key = new T.DirectionalLight('#fff4e0', 2.4);
    key.position.set(2, 3, 4);
    const rim = new T.DirectionalLight(this.opts.color || '#8fa2ff', 3.2);
    rim.position.set(-3, 2, -3);
    this.scene.add(key, rim, new T.HemisphereLight('#ffffff', '#303650', 0.7));
    this.cam = new T.PerspectiveCamera(30, 1, 0.1, 30);
    this.cam.position.set(0, 0.35, 4.4);
    this.cam.lookAt(0, 0, 0);
    const { o, face, fancy, solid } = made;
    o.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(o);
    const size = box.getSize(new T.Vector3());
    const k = 1.75 / Math.max(size.y, Math.hypot(size.x, size.z) * 0.86, 0.001);
    o.position.sub(box.getCenter(new T.Vector3()));
    this.solid = solid;
    this.face = face;
    this.group = new T.Group();
    this.group.add(o);
    this.group.scale.setScalar(k);
    if (fancy) for (const fx of fancy.effects) {
      calmDown(fx, k);
      o.add(fx.points);
      for (let n = 0; n < 30; n++) fx.update(0.1);
      this.effects.push(fx);
    }
    this.scene.add(this.group);
    this.born = 0;
    this.dirty = true;
    awake.push(this);
    while (awake.length > LIVE) (awake.find(v => !v.visible) || awake[0]).sleep();
    wake();
  }

  step(now) {
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0;
    this.last = now;
    this.born = this.born || now;
    const age = still.matches ? 1 : Math.min(1, (now - this.born) / 700);
    const ease = 1 - Math.pow(1 - age, 3);
    if (!this.held && !still.matches) {
      this.speed += (0.7 - this.speed) * Math.min(1, dt * 1.6);
      this.spin += this.speed * dt;
    }
    const turn = this.solid ? this.spin : Math.sin(this.spin) * 0.5;
    this.group.rotation.y = this.face + turn - (1 - ease) * 4;
    this.group.position.y = still.matches ? 0 : Math.sin(now / 900) * 0.035 - (1 - ease) * 0.5;
    if (!still.matches) for (const fx of this.effects) fx.update(dt);
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.round(w * ratio);
    const ph = Math.round(h * ratio);
    if (this.canvas.width !== pw || this.canvas.height !== ph) { this.canvas.width = pw; this.canvas.height = ph; }
    const at = gl.getSize(new T.Vector2());
    if (at.x !== pw || at.y !== ph) gl.setSize(pw, ph, false);
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    gl.render(this.scene, this.cam);
    this.g.clearRect(0, 0, pw, ph);
    this.g.drawImage(gl.domElement, 0, 0);
    if (this.dirty) {
      this.dirty = false;
      if (this.opts.onReady) this.opts.onReady();
    }
  }

  turn(dx) {
    this.spin += dx;
    this.speed = Math.max(-9, Math.min(9, dx * 60));
    this.dirty = this.dirty || still.matches;
    wake();
  }

  sleep() {
    const n = awake.indexOf(this);
    if (n >= 0) awake.splice(n, 1);
    if (this.stop) this.stop.abort();
    for (const fx of this.effects) fx.dispose();
    this.effects = [];
    if (this.scene) this.scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      for (const m of [].concat(o.material || [])) {
        if (m.map) m.map.dispose();
        m.dispose();
      }
    });
    this.group = this.scene = null;
    this.gone = 0;
    finish();
  }
}

export function mount(canvas, opts) {
  if (views.size > 30) for (const old of [...views]) {
    if (old.canvas.isConnected || old.group || old.loading) continue;
    views.delete(old);
    watch.unobserve(old.canvas);
  }
  const v = new View(canvas, opts);
  views.add(v);
  watch.observe(canvas);
  let x = 0;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    v.held = true;
    x = e.clientX;
    canvas.setPointerCapture(e.pointerId);
    wake();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!v.held) return;
    v.turn((e.clientX - x) * 0.014);
    x = e.clientX;
  });
  const drop = () => { v.held = false; v.last = 0; wake(); };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);
  return v;
}
