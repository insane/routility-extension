import * as THREE from '../../vendor/three.js';

export const PLASTIC = 0.65;
const MAP_SIDE = 1024;
const GLOW_MAX = 1.6;

function picture(bitmap, fill) {
  const c = document.createElement('canvas');
  c.width = c.height = Math.min(MAP_SIDE, Math.max(bitmap.width || 0, bitmap.height || 0) || 512);
  const g = c.getContext('2d');
  if (fill) {
    g.fillStyle = fill;
    g.fillRect(0, 0, c.width, c.height);
  }
  g.drawImage(bitmap, 0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}

function chain(m, name, change) {
  const before = m.onBeforeCompile;
  const key = m.customProgramCacheKey();
  m.onBeforeCompile = (shader, renderer) => {
    before.call(m, shader, renderer);
    change(shader);
  };
  m.customProgramCacheKey = () => key + name;
}

export function applySurface(m, { normal, rough, metal, glass }) {
  if (!normal && !rough && !metal) return;
  if (normal) m.normalMap = picture(normal);
  if (rough) m.roughnessMap = picture(rough);
  if (metal) m.metalnessMap = picture(metal);
  m.roughness = rough ? 1 : 0.8;
  m.metalness = metal ? 1 : 0;
  m.userData.surface = true;
  if (glass) {
    m.alphaTest = 0.01;
    m.side = THREE.DoubleSide;
  }
  chain(m, glass ? '|surface-glass' : '|surface', (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse ) && defined( USE_ENVMAP )
  iblIrradiance = vec3( 0.0 );
#endif
#if defined( RE_IndirectSpecular ) && defined( USE_ENVMAP )
  radiance *= mix( 0.25, 1.0, metalnessFactor );
#endif`);
    if (glass) shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `diffuseColor.a = min( 1.0, diffuseColor.a + max( totalSpecular.r, max( totalSpecular.g, totalSpecular.b ) ) );
#include <opaque_fragment>`);
  });
}

export function applyGlow(m, mask, tint, strength) {
  m.emissiveMap = picture(mask, '#000');
  m.emissive = new THREE.Color().setRGB(...tint, THREE.SRGBColorSpace);
  m.emissiveIntensity = Math.max(0, Math.min(GLOW_MAX, strength));
  chain(m, '|glow', (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= texture2D( emissiveMap, vEmissiveMapUv ).rrr * diffuseColor.rgb;');
  });
}

function studio(scene) {
  if (scene.studioTarget) return scene.studioTarget.texture;
  const room = new THREE.Scene();
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 p; void main() { p = normalize( position ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: 'varying vec3 p; void main() { gl_FragColor = vec4( mix( vec3( 0.16, 0.15, 0.145 ), vec3( 0.78, 0.82, 0.9 ), smoothstep( -0.35, 0.75, p.y ) ), 1.0 ); }',
  })));
  const panel = (color, bright, x, y, z, w, h) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(bright), side: THREE.DoubleSide }));
    p.position.set(x, y, z);
    p.lookAt(0, 0, 0);
    room.add(p);
  };
  panel(0xffffff, 5, -7, 9, -8, 7, 7);
  panel(0xe8f0ff, 2.2, 9, 5, 8, 6, 9);
  panel(0xffffff, 1.6, 8, 2, -9, 3, 8);
  const gen = new THREE.PMREMGenerator(scene.renderer);
  scene.studioTarget = gen.fromScene(room, 0.03);
  gen.dispose();
  room.traverse(o => {
    if (!o.geometry) return;
    o.geometry.dispose();
    o.material.dispose();
  });
  return scene.studioTarget.texture;
}

export function softSun(sun) {
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  sun.shadow.intensity = 0.6;
}

export function dress(scene, group) {
  group.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.isMeshStandardMaterial) return;
    o.receiveShadow = true;
    if (o.material.transparent) o.castShadow = false;
    if (!o.material.userData.surface) return;
    if (o.material.transparent) o.renderOrder = 11;
    o.material.envMap = studio(scene);
    o.material.envMapIntensity = 1;
  });
}

export function dropMaterial(m) {
  for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap']) if (m[k] && !m[k].userData.shared) m[k].dispose();
  m.dispose();
}
