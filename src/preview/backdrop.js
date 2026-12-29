import * as THREE from '../../vendor/three.js';

const { LT } = window.RoUtilityI18n;

export const ROOMS = [
    { key: "boutique", name: LT('Boutique') },
    { key: "loft", name: LT('Night loft') },
    { key: "vault", name: LT('Vault') },
];
export const COLORS = [
    { key: "white", name: LT('White'), hex: "#ffffff" },
    { key: "gray", name: LT('Gray'), hex: "#8b9099" },
    { key: "black", name: LT('Black'), hex: "#0f1114" },
    { key: "red", name: LT('Red'), hex: "#d5443d" },
    { key: "orange", name: LT('Orange'), hex: "#ee8a2b" },
    { key: "yellow", name: LT('Yellow'), hex: "#f4c93c" },
    { key: "green", name: LT('Green'), hex: "#2fa45f" },
    { key: "blue", name: LT('Blue'), hex: "#2f7fd6" },
    { key: "purple", name: LT('Purple'), hex: "#7b5bd6" },
    { key: "clear", name: LT('Transparent'), hex: "" },
];
export const ROOM_BASE = { boutique: "#2a170b", loft: "#10151f", vault: "#0d0c0a" };
let uid = 0;
export const RUGS = {
    boutique: { base: "#ead4ad", mid: "#c9a476", edge: "#9c5a35" },
    loft: { base: "#5c6b83", mid: "#46536a", edge: "#2b3446" },
    vault: { base: "#3a3326", mid: "#262118", edge: "#d4af37" },
};
export function roomSvg(kind, blur = true, cls = "sbx-room", withRug = true, ext = 0) {
    const k = "sr" + (uid++);
    const g = (id) => `${k}-${id}`;
    const shelfItems = (x0, y, seed) => {
        const cols = kind === "vault" ? ["#d4af37", "#b8902a", "#e8c766"] : kind === "loft" ? ["#c9d4e3", "#7f93ad", "#e4b77a", "#4b5d78"] : ["#efe2c8", "#2f4a6b", "#b0532e", "#6f7a3c", "#d9b98a"];
        let s = "";
        for (let i = 0; i < 3; i++) {
            const x = x0 + i * 52 + ((seed + i) % 2) * 4;
            if ((seed + i) % 3 === 2) {
                const c = cols[(seed + i) % cols.length];
                s += `<rect x="${x}" y="${y - 34}" width="42" height="34" rx="4" fill="${c}"/><rect x="${x}" y="${y - 34}" width="42" height="7" rx="3" fill="#000" opacity=".18"/><rect x="${x + 18}" y="${y - 34}" width="6" height="34" fill="#fff" opacity=".22"/>`;
            }
            else {
                const n = 3 + ((seed + i) % 2);
                for (let j = 0; j < n; j++)
                    s += `<rect x="${x}" y="${y - 11 * (j + 1)}" width="44" height="10" rx="3.5" fill="${cols[(seed + i + j) % cols.length]}"/><rect x="${x}" y="${y - 11 * (j + 1) + 7}" width="44" height="3" rx="1.5" fill="#000" opacity=".16"/>`;
            }
        }
        return s;
    };
    const shelfWood = kind === "vault" ? "#2a2620" : kind === "loft" ? "#3b4658" : "#9a6136";
    const shelves = (x0) => [150, 250, 350, 450].map((y, i) => `<rect x="${x0 - 6}" y="${y}" width="172" height="9" rx="2" fill="${shelfWood}"/><rect x="${x0 - 6}" y="${y + 9}" width="172" height="10" fill="#000" opacity=".22"/>${shelfItems(x0 + 6, y, i + Math.abs(x0))}`).join("");
    let wall, extras, floor, rug, glow;
    if (kind === "boutique") {
        wall = `<linearGradient id="${g("w")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c4a26"/><stop offset="1" stop-color="#43250f"/></linearGradient>
      <pattern id="${g("p")}" width="38" height="800" patternUnits="userSpaceOnUse"><rect width="38" height="800" fill="url(#${g("w")})"/><rect x="0" width="1.6" height="800" fill="#2b170a" opacity=".45"/><rect x="2" width="10" height="800" fill="#fff" opacity=".035"/></pattern>`;
        glow = "#ffc477";
        extras = `<path d="M228 560V250a72 72 0 0 1 144 0v310Z" fill="#2c180b" opacity=".55"/><path d="M240 560V254a60 60 0 0 1 120 0v306Z" fill="#ffcf8f" opacity=".16"/>
      <rect x="0" y="470" width="600" height="12" fill="#5a3218"/><line x1="300" y1="0" x2="300" y2="78" stroke="#1d1007" stroke-width="2"/><path d="M262 104a38 30 0 0 1 76 0Z" fill="#c98a3e"/><ellipse cx="300" cy="106" rx="12" ry="6" fill="#fff3c9"/>`;
        floor = ["#6a3b1b", "#2b160a"];
        rug = ["#ead4ad", "#c9a476", "#9c5a35"];
    }
    else if (kind === "loft") {
        wall = `<linearGradient id="${g("w")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26324a"/><stop offset="1" stop-color="#121a2a"/></linearGradient>
      <pattern id="${g("p")}" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="url(#${g("w")})"/><path d="M0 29.5h60M30 0v15M0 15h60" stroke="#0b1120" stroke-width="1.2" opacity=".5"/></pattern>`;
        glow = "#8fb4ff";
        extras = `<rect x="210" y="120" width="180" height="330" rx="6" fill="#0b1426"/><rect x="214" y="124" width="172" height="322" fill="#3f6aa8" opacity=".55"/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="${222 + (i % 6) * 27}" y="${300 + Math.floor(i / 6) * 50 + (i % 3) * 12}" width="${10 + (i % 3) * 4}" height="${130 - Math.floor(i / 6) * 40}" fill="#0d1830" opacity=".85"/>`).join("")}
      ${Array.from({ length: 9 }, (_, i) => `<rect x="${228 + (i * 19) % 150}" y="${330 + (i * 37) % 90}" width="3" height="3" fill="#ffd98a"/>`).join("")}
      <path d="M300 124v322M214 285h172" stroke="#0b1426" stroke-width="6"/><circle cx="350" cy="170" r="14" fill="#e9f0ff" opacity=".9"/>
      <rect x="0" y="470" width="600" height="10" fill="#1a2335"/>`;
        floor = ["#2d3442", "#11151d"];
        rug = ["#5c6b83", "#46536a", "#2b3446"];
    }
    else {
        wall = `<linearGradient id="${g("w")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1a17"/><stop offset="1" stop-color="#0c0b09"/></linearGradient>
      <pattern id="${g("p")}" width="75" height="800" patternUnits="userSpaceOnUse"><rect width="75" height="800" fill="url(#${g("w")})"/><rect x="0" width="1.4" height="800" fill="#d4af37" opacity=".22"/></pattern>`;
        glow = "#f2c75c";
        extras = `${[60, 470, ...(ext ? [-260, -100, 630, 790] : [])].map(x => `<path d="M${x} 440V200a35 35 0 0 1 70 0v240Z" fill="#100e0b" stroke="#d4af37" stroke-opacity=".5" stroke-width="2"/><ellipse cx="${x + 35}" cy="250" rx="22" ry="22" fill="#f6d36b" opacity=".35"/><path d="M${x + 20} 268h30l-4 18h-22Z" fill="#d4af37" opacity=".8"/>`).join("")}
      <path d="M228 560V250a72 72 0 0 1 144 0v310Z" fill="#14120e" stroke="#d4af37" stroke-opacity=".55" stroke-width="2.5"/>
      <rect x="0" y="470" width="600" height="6" fill="#d4af37" opacity=".55"/>`;
        floor = ["#2a2620", "#0d0c0a"];
        rug = ["#3a3326", "#262118", "#d4af37"];
    }
    const X0 = -ext, WW = 600 + 2 * ext;
    const shelfAt = [22, 418, ...(ext ? [-374, 814] : [])];
    const back = `<g ${blur ? `filter="url(#${g("b")})"` : ""}><rect x="${X0}" width="${WW}" height="560" fill="url(#${g("p")})"/>${extras.replace(/<rect x="0" y="470" width="600"/, `<rect x="${X0}" y="470" width="${WW}"`)}${kind !== "vault" ? shelfAt.map(shelves).join("") : ""}
     <circle cx="300" cy="${kind === "loft" ? 220 : 120}" r="380" fill="url(#${g("gl")})"/></g>`;
    const fl = `<rect x="${X0}" y="556" width="${WW}" height="244" fill="url(#${g("f")})"/>
     ${[-300, -150, -60, 0, 60, 150, 300, 480, -480, ...(ext ? [-700, 700, -950, 950] : [])].map(dx => `<path d="M${300 + dx * 0.25} 556 L${300 + dx * 1.6} 800" stroke="#000" stroke-opacity=".18" stroke-width="1.5"/>`).join("")}
     <rect x="${X0}" y="556" width="${WW}" height="244" fill="url(#${g("fg")})"/>${withRug ? `
     <ellipse cx="300" cy="692" rx="226" ry="64" fill="#000" opacity=".28"/>
     <ellipse cx="300" cy="686" rx="222" ry="60" fill="url(#${g("r")})"/>
     <ellipse cx="300" cy="686" rx="200" ry="52" fill="none" stroke="${rug[2]}" stroke-width="5" opacity=".75"/>
     <ellipse cx="300" cy="686" rx="150" ry="38" fill="none" stroke="${rug[2]}" stroke-width="2.5" opacity=".45"/>` : ""}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="${X0} 0 ${WW} 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${wall}
    <radialGradient id="${g("gl")}"><stop offset="0" stop-color="${glow}" stop-opacity=".55"/><stop offset=".55" stop-color="${glow}" stop-opacity=".12"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${g("f")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${floor[0]}"/><stop offset="1" stop-color="${floor[1]}"/></linearGradient>
    <radialGradient id="${g("fg")}" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="${glow}" stop-opacity=".22"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${g("r")}"><stop offset="0" stop-color="${rug[0]}"/><stop offset=".8" stop-color="${rug[1]}"/><stop offset="1" stop-color="${rug[2]}"/></radialGradient>
    <filter id="${g("b")}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="4"/></filter></defs>${back}${fl}</svg>`;
}

export const DEFAULT = 'none';
export const CHOICES = [
  [LT('Default'), 'none', LT('Default')],
  ...COLORS.map(c => [LT('Colors'), 'c:' + c.key, c.name]),
  ...ROOMS.map(r => [LT('Rooms'), r.key, r.name]),
];

function svgNode(kind, blur, rug) {
  const doc = new DOMParser().parseFromString(roomSvg(kind, blur, 'routility-pv-room', rug), 'image/svg+xml');
  return document.importNode(doc.documentElement, true);
}

export function swatch(key) {
  const n = document.createElement('span');
  n.className = 'routility-pv-swatch';
  const c = COLORS.find(x => 'c:' + x.key === key);
  if (c) c.hex ? n.style.background = c.hex : n.classList.add('routility-pv-clear');
  else if (ROOMS.some(r => r.key === key)) n.appendChild(svgNode(key, false, true));
  return n;
}

function rugTexture(r) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d'), R = 256, rug = R * 0.9;
  const halo = g.createRadialGradient(R, R, rug * 0.96, R, R, R);
  halo.addColorStop(0, 'rgba(0,0,0,0.38)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, 512, 512);
  const fill = g.createRadialGradient(R, R, 0, R, R, rug);
  fill.addColorStop(0, r.base);
  fill.addColorStop(0.8, r.mid);
  fill.addColorStop(1, r.edge);
  g.fillStyle = fill;
  g.beginPath(); g.arc(R, R, rug, 0, Math.PI * 2); g.fill();
  g.strokeStyle = r.edge;
  g.globalAlpha = 0.75; g.lineWidth = rug * 0.024;
  g.beginPath(); g.arc(R, R, rug * 0.9, 0, Math.PI * 2); g.stroke();
  g.globalAlpha = 0.45; g.lineWidth = rug * 0.012;
  g.beginPath(); g.arc(R, R, rug * 0.68, 0, Math.PI * 2); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export class Backdrop {
  constructor(scene, stage) {
    this.scene = scene;
    this.stage = stage;
    this.key = DEFAULT;
    this.before = stage.style.background;
    this.rug = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
    this.rug.rotation.x = -Math.PI / 2;
    this.rug.renderOrder = -1;
    this.rug.visible = false;
    scene.scene.add(this.rug);
    const frameBox = scene.frameBox.bind(scene);
    scene.frameBox = (box) => { frameBox(box); this.place(); };
    this.unhook = () => { delete scene.frameBox; };
  }

  place() {
    const p = this.scene.ground.position;
    this.rug.position.set(p.x, p.y - 0.01, p.z);
  }

  set(key) {
    if (!CHOICES.some(c => c[1] === key)) key = DEFAULT;
    this.key = key;
    if (this.room) { this.room.remove(); this.room = null; }
    const color = COLORS.find(c => 'c:' + c.key === key), rug = RUGS[key];
    this.stage.classList.toggle('routility-pv-clear', !!color && !color.hex);
    this.stage.style.background = color ? color.hex : rug ? ROOM_BASE[key] : this.before;
    if (rug) {
      this.room = svgNode(key, true, false);
      this.stage.prepend(this.room);
      const old = this.rug.material.map;
      this.rug.material.map = rugTexture(rug);
      this.rug.material.needsUpdate = true;
      if (old) old.dispose();
      this.place();
    }
    this.rug.visible = !!rug;
  }

  dispose() {
    this.unhook();
    if (this.room) this.room.remove();
    this.stage.style.background = this.before;
    this.stage.classList.remove('routility-pv-clear');
    this.scene.scene.remove(this.rug);
    this.rug.geometry.dispose();
    if (this.rug.material.map) this.rug.material.map.dispose();
    this.rug.material.dispose();
  }
}
