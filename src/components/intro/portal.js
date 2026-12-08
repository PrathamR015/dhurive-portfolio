/**
 * Letter-portal transition (Three.js). Lazy-loaded only when a capable device
 * opens the intro, so Three.js never weighs on the main bundle.
 *
 * How it works: the intro screen (tint, headline, roles) is redrawn 1:1 onto
 * a canvas texture on a full-screen plane, and the DOM intro is hidden under
 * it. The chosen letter becomes transparent, a window onto the real site
 * behind, and the camera flies into the thickest point of that letter until
 * the window fills the screen. The doodle symbols become sprites at different depths,
 * so they stream past the camera. Rendering runs only during the transition,
 * then everything is disposed.
 */
import {
  CanvasTexture,
  LinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';

const DURATION = 1900; // ms
const FOV = 40;
const OVER = 3; // plane size relative to the viewport

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

function fontOf(cs) {
  return `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
}

/** Draw one DOM glyph span onto a 2D context at its exact on-screen position. */
function drawGlyph(ctx, el, color) {
  const text = el.textContent;
  const r = el.getBoundingClientRect();
  if (!text.trim() || !r.width) return;
  const cs = getComputedStyle(el);
  ctx.font = fontOf(cs);
  ctx.fillStyle = color || cs.color;
  const m = ctx.measureText(text);
  const asc = m.fontBoundingBoxAscent;
  const desc = m.fontBoundingBoxDescent;
  // Baseline: the content area is centred in the line box (half-leading).
  ctx.fillText(text, r.left, r.top + (r.height - (asc + desc)) / 2 + asc);
}

/** Paint the intro's radial tint exactly as the CSS `ellipse at center` does. */
function paintTint(ctx, w, h, stops) {
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(1, h / w);
  const rad = w / Math.SQRT2; // ellipse farthest-corner
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rad);
  for (const [p, c] of stops) g.addColorStop(p, c);
  ctx.fillStyle = g;
  ctx.fillRect(-w / 2, -w / 2, w, w);
  ctx.restore();
}

/**
 * The point deepest inside the glyph (largest inscribed circle), found with a
 * two-pass chamfer distance transform on a small offscreen render.
 */
function deepestPoint(el) {
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const pad = 8;
  const k = 160 / Math.max(r.width, r.height);
  const w = Math.ceil(r.width * k) + pad * 2;
  const h = Math.ceil(r.height * k) + pad * 2;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.translate(pad, pad);
  x.scale(k, k);
  x.font = fontOf(cs);
  x.fillStyle = '#fff';
  const m = x.measureText(el.textContent);
  const asc = m.fontBoundingBoxAscent;
  const desc = m.fontBoundingBoxDescent;
  x.fillText(el.textContent, 0, (r.height - (asc + desc)) / 2 + asc);
  const px = x.getImageData(0, 0, w, h).data;

  const INF = 1e9;
  const d = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) d[i] = px[i * 4 + 3] > 127 ? INF : 0;
  const D = Math.SQRT2;
  for (let yy = 1; yy < h - 1; yy++) {
    for (let xx = 1; xx < w - 1; xx++) {
      const i = yy * w + xx;
      if (!d[i]) continue;
      d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + D, d[i - w + 1] + D);
    }
  }
  let best = 0;
  let bi = -1;
  for (let yy = h - 2; yy > 0; yy--) {
    for (let xx = w - 2; xx > 0; xx--) {
      const i = yy * w + xx;
      if (!d[i]) continue;
      d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + D, d[i + w - 1] + D);
      if (d[i] > best) {
        best = d[i];
        bi = i;
      }
    }
  }
  if (bi < 0) {
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, radius: Math.max(4, r.width / 6) };
  }
  const bx = bi % w;
  const by = Math.floor(bi / w);
  return {
    x: r.left + (bx + 0.5 - pad) / k,
    y: r.top + (by + 0.5 - pad) / k,
    radius: Math.max(3, best / k),
  };
}

/** Rasterise a doodle symbol's inline SVG (in its current colour) to a texture. */
const symbolCache = new Map();
function symbolTexture(el) {
  const svg = el.querySelector('svg');
  if (!svg) return Promise.resolve(null);
  const clone = svg.cloneNode(true);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', '128');
  clone.setAttribute('height', '128');
  const markup = clone.outerHTML.replaceAll('currentColor', getComputedStyle(el).color);
  if (symbolCache.has(markup)) return symbolCache.get(markup);
  const p = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      c.getContext('2d').drawImage(img, 0, 0, 128, 128);
      const t = new CanvasTexture(c);
      t.minFilter = LinearFilter;
      t.generateMipmaps = false;
      resolve(t);
    };
    img.onerror = () => resolve(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  });
  symbolCache.set(markup, p);
  return p;
}

const VERT = /* glsl */ `
  uniform float uOver;
  varying vec2 vUv;
  void main() {
    // The plane is oversized so its edges never show; UVs stay 1:1 with the
    // screen in the middle and clamp (smear the dark tint) beyond it.
    vUv = (uv - 0.5) * uOver + 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uBase;
  uniform sampler2D uMask;
  uniform sampler2D uGlow;
  uniform float uOpen;
  uniform float uRim;
  uniform float uFade;
  uniform float uDim;
  uniform vec3 uRimColor;
  varying vec2 vUv;
  void main() {
    vec4 b = texture2D(uBase, vUv);
    float m = texture2D(uMask, vUv).r;
    float g = texture2D(uGlow, vUv).r;
    float rim = clamp(g * (1.0 - m) * uRim, 0.0, 1.0);
    vec3 col = mix(b.rgb, uRimColor, rim);
    // Outside the letter the tint deepens, so the site only shows through it.
    float outside = mix(b.a, max(b.a, 0.96), uDim);
    float a = max(outside * (1.0 - m * uOpen), rim * 0.85);
    gl_FragColor = vec4(col, a * uFade);
  }
`;

/**
 * Play the portal. Resolves when the letter's window fills the screen.
 * @param {object} o
 * @param {HTMLElement} o.root     the intro element (hidden once the canvas takes over)
 * @param {HTMLElement[]} o.glyphs every visible text glyph span on the intro
 * @param {HTMLElement[]} o.symbols doodle symbol spans (each wraps an inline SVG)
 * @param {HTMLElement} o.target   the letter to fly into
 * @param {Array} o.tint           [[stop, css colour], ...] of the intro backdrop
 * @param {string} o.rimColor      css hex for the portal's edge glow
 * @param {() => void} o.onReveal  called as the window opens (unblur the site)
 */
export async function playPortal({ root, glyphs, symbols, target, tint, rimColor, onReveal }) {
  await document.fonts.ready;

  const W = window.innerWidth;
  const H = window.innerHeight;

  const renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' });
  const maxTex = renderer.capabilities.maxTextureSize;
  const dpr = Math.min(window.devicePixelRatio || 1, 2, maxTex / W, maxTex / H);
  renderer.setPixelRatio(dpr);
  renderer.setSize(W, H);
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', zIndex: '1500', pointerEvents: 'none' });
  canvas.setAttribute('aria-hidden', 'true');

  // ---- textures: the intro redrawn 1:1, plus the letter's mask and glow ----
  const base = document.createElement('canvas');
  base.width = Math.round(W * dpr);
  base.height = Math.round(H * dpr);
  const bx = base.getContext('2d');
  bx.setTransform(dpr, 0, 0, dpr, 0, 0);
  paintTint(bx, W, H, tint);
  for (const el of glyphs) drawGlyph(bx, el);

  const maskScale = Math.min(1, dpr);
  const mask = document.createElement('canvas');
  mask.width = Math.round(W * maskScale);
  mask.height = Math.round(H * maskScale);
  const mx = mask.getContext('2d');
  mx.fillStyle = '#000';
  mx.fillRect(0, 0, mask.width, mask.height);
  mx.setTransform(maskScale, 0, 0, maskScale, 0, 0);
  drawGlyph(mx, target, '#fff');

  const glow = document.createElement('canvas');
  glow.width = Math.round(W / 2);
  glow.height = Math.round(H / 2);
  const gx = glow.getContext('2d');
  gx.fillStyle = '#000';
  gx.fillRect(0, 0, glow.width, glow.height);
  gx.filter = 'blur(7px)';
  gx.drawImage(mask, 0, 0, glow.width, glow.height);

  const tex = (c) => {
    const t = new CanvasTexture(c);
    t.minFilter = LinearFilter;
    t.magFilter = LinearFilter;
    t.generateMipmaps = false;
    return t;
  };
  const baseTex = tex(base);
  const maskTex = tex(mask);
  const glowTex = tex(glow);

  // ---- scene: world units = CSS px, plane exactly fills the view at d0 ----
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, W / H, 0.5, 6000);
  const d0 = H / 2 / Math.tan((FOV * Math.PI) / 360);
  camera.position.set(0, 0, d0);

  const rim = new Vector3();
  {
    const hex = rimColor.replace('#', '');
    rim.set(parseInt(hex.slice(0, 2), 16) / 255, parseInt(hex.slice(2, 4), 16) / 255, parseInt(hex.slice(4, 6), 16) / 255);
  }
  const material = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uBase: { value: baseTex },
      uMask: { value: maskTex },
      uGlow: { value: glowTex },
      uOpen: { value: 0 },
      uRim: { value: 0 },
      uFade: { value: 1 },
      uDim: { value: 0 },
      uOver: { value: OVER },
      uRimColor: { value: rim },
    },
  });
  const geometry = new PlaneGeometry(W * OVER, H * OVER);
  const plane = new Mesh(geometry, material);
  scene.add(plane);

  // Symbols → sprites at depth, placed so they project exactly where they were.
  const textures = await Promise.all(symbols.map(symbolTexture));
  const sprites = symbols
    .map((el, i) => {
      const svg = el.querySelector('svg');
      const r = svg?.getBoundingClientRect();
      if (!r?.width || !textures[i]) return null;
      const z = d0 * (0.12 + ((i * 0.618) % 1) * 0.62);
      const k = (d0 - z) / d0;
      const opacity = Number(getComputedStyle(el).opacity) || 1;
      const s = new Sprite(
        new SpriteMaterial({ map: textures[i], transparent: true, depthTest: false, depthWrite: false, opacity })
      );
      s.material.rotation = (-(Number(el.dataset.rot) || 0) * Math.PI) / 180;
      s.position.set((r.left + r.width / 2 - W / 2) * k, (H / 2 - (r.top + r.height / 2)) * k, z);
      // Size from the icon's own box (its bounding rect grows when rotated).
      const size = (Number(svg.getAttribute('width')) || r.width) * k;
      s.scale.set(size, size, 1);
      s.userData.base = opacity;
      s.renderOrder = 1;
      s.userData.z = z;
      scene.add(s);
      return s;
    })
    .filter(Boolean);

  // ---- flight path: into the thickest point of the letter ----
  const p = deepestPoint(target);
  const tx = p.x - W / 2;
  const ty = H / 2 - p.y;
  const halfDiag = Math.hypot(W, H) / 2;
  const dEnd = Math.max(1, (d0 * p.radius) / (halfDiag * 1.25));

  const frame = (t) => {
    const e = easeInOutCubic(t);
    const dist = d0 * Math.pow(dEnd / d0, e); // log-space zoom: steady, filmic
    const c = easeOutCubic(clamp01(t * 1.5));
    camera.position.set(tx * c, ty * c, dist);
    camera.rotation.z = 0.07 * Math.sin(Math.PI * t) * (1 - t);
    material.uniforms.uOpen.value = smooth(0.02, 0.3, t);
    material.uniforms.uRim.value = smooth(0.02, 0.25, t) * (1 - smooth(0.55, 0.85, t)) * 1.4;
    material.uniforms.uFade.value = 1 - smooth(0.9, 1, t);
    material.uniforms.uDim.value = smooth(0.04, 0.32, t);
    for (const s of sprites) {
      const ahead = dist - s.userData.z; // distance in front of the camera
      s.material.opacity = s.userData.base * smooth(0, d0 * 0.14, ahead) * (1 - smooth(0.85, 1, t));
      s.visible = ahead > 1;
    }
    renderer.render(scene, camera);
  };

  // First frame matches the DOM pixel-for-pixel; then swap the DOM out.
  frame(0);
  document.body.appendChild(canvas);
  root.style.opacity = '0';

  try {
    await new Promise((resolve) => {
      const start = performance.now();
      let revealed = false;
      const tick = (now) => {
        const t = clamp01((now - start) / DURATION);
        if (!revealed && t > 0.12) {
          revealed = true;
          onReveal?.();
        }
        frame(t);
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  } finally {
    // Tear down everything: the render loop only ever lived for the transition.
    requestAnimationFrame(() => {
      canvas.remove();
      geometry.dispose();
      material.dispose();
      baseTex.dispose();
      maskTex.dispose();
      glowTex.dispose();
      for (const s of sprites) s.material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    });
  }
}
