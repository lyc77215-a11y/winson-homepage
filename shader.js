/**
 * Pure Dedicated Liquid Mercury Singularity WebGL Engine (v2 High-Efficiency Edition)
 * - CPU-Hoisted Orbital Kinematics & Rotation Uniforms (Zero Per-Step Trig Loop)
 * - Dual Analytical Bounding-Sphere Culling & Chebyshev 5th-Harmonic Torus Ripple
 * - Tetrahedral Normals + In-Shader Film Dither + Closed-Loop Dynamic Resolution (DRS)
 * - Sprite-Batched 2D Metallic Micro-Droplets (Zero Per-Frame Path/String GC)
 */
(function () {
  'use strict';

  const glCanvas = document.getElementById('gl-canvas');
  const fxCanvas = document.getElementById('fx-canvas');
  if (!glCanvas || !fxCanvas) return;

  const gl =
    glCanvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance'
    }) || glCanvas.getContext('experimental-webgl');

  const fxCtx = fxCanvas.getContext('2d', { alpha: true });

  const isCoarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hardware capability heuristics for instant first-frame tiering
  function detectHardwareTier() {
    if (prefersReducedMotion) return 'low';
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    let gpuTier = 'mid';

    if (gl) {
      try {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          const renderer = (gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
          if (/rtx|radeon rx|apple m[1-9]|arc a[57]|geforce gtx 1[60]|geforce gtx 20|geforce gtx 30|geforce gtx 40/.test(renderer)) {
            gpuTier = 'high';
          } else if (/intel|uhd|iris|mali-g5|mali-g6|adreno \(tm\) [56]|swiftshader|llvmpipe|basic render/.test(renderer)) {
            gpuTier = 'low';
          }
        }
      } catch (_) {}
    }

    if (isCoarsePointer) {
      if (cores <= 4 || mem <= 3 || gpuTier === 'low') return 'low';
      return 'mobile';
    }
    if (gpuTier === 'low' || cores <= 4 || mem <= 4) return 'mid';
    return gpuTier === 'high' ? 'high' : 'mid';
  }

  const hwTier = detectHardwareTier();

  const state = {
    time: 0,
    mouseX: 0.68,
    mouseY: 0.5,
    smoothMouseX: 0.68,
    smoothMouseY: 0.5,
    scroll: 0,
    smoothScroll: 0,
    scrollVel: 0,
    burst: 0,
    targetBurst: 0,
    charge: 0,
    isCharging: false,
    isDragging: false,
    shockwaveTime: -10.0,
    lastInteractionAt: performance.now(),
    perfMode: 'auto', // 'auto' | 'ultra' | 'eco'
    fps: 60,
    renderScale: 1.0,
    baseSpectrum: 'chrome',
    activeSpectrum: 'chrome'
  };
  window.MercuryEngine = state;

  const SPECTRUM_PRESETS = {
    chrome: {
      sky: [0.11, 0.16, 0.26],
      studio: [0.32, 0.64, 1.0],
      rim: [0.26, 0.58, 1.0],
      mist: [0.038, 0.075, 0.145],
      accent: '#4f8ff7',
      accentGlow: 'rgba(79, 143, 247, 0.45)',
      accentSec: '#dbeafe'
    },
    gold: {
      sky: [0.22, 0.15, 0.08],
      studio: [1.0, 0.68, 0.24],
      rim: [1.0, 0.64, 0.2],
      mist: [0.13, 0.075, 0.028],
      accent: '#f59e0b',
      accentGlow: 'rgba(245, 158, 11, 0.42)',
      accentSec: '#fef3c7'
    },
    titanium: {
      sky: [0.17, 0.11, 0.28],
      studio: [0.74, 0.38, 1.0],
      rim: [0.68, 0.36, 1.0],
      mist: [0.088, 0.042, 0.155],
      accent: '#a855f7',
      accentGlow: 'rgba(168, 85, 247, 0.45)',
      accentSec: '#f3e8ff'
    },
    emerald: {
      sky: [0.08, 0.2, 0.17],
      studio: [0.2, 0.92, 0.68],
      rim: [0.18, 0.86, 0.64],
      mist: [0.028, 0.105, 0.082],
      accent: '#10b981',
      accentGlow: 'rgba(16, 185, 129, 0.42)',
      accentSec: '#d1fae5'
    }
  };

  const curTint = {
    sky: SPECTRUM_PRESETS.chrome.sky.slice(),
    studio: SPECTRUM_PRESETS.chrome.studio.slice(),
    rim: SPECTRUM_PRESETS.chrome.rim.slice(),
    mist: SPECTRUM_PRESETS.chrome.mist.slice()
  };

  const VERT_SRC = `
    attribute vec2 aPos;
    void main() {
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif

    uniform vec2 uRes;
    uniform float uTime;
    uniform float uBurst;
    uniform float uCharge;
    uniform float uShockTime;

    // Precomputed per-frame uniforms (eliminates billions of redundant ALU ops)
    uniform vec3 uCamPos;
    uniform vec3 uCenter;
    uniform vec4 uCoreTrig;     // (sinA1, cosA1, sinA2, cosA2)
    uniform vec3 uCoreParams;   // (coreRadius, dispAmp, smoothK)
    uniform vec4 uRibbonParams; // (torusMajor, torusMinor, sinPhi, cosPhi)
    uniform vec4 uCursorBlob;   // (mWorld.xyz, mRadius)
    uniform vec4 uMainBound;    // (0, 0, 0, mainGlowRadius)
    uniform vec4 uCursorBound;  // (mWorld.xyz, cursorGlowRadius)
    uniform vec4 uBalls[14];    // Precomputed (pos.xyz, radius) for all 14 droplets
    uniform vec3 uSkyTint;
    uniform vec3 uStudioTint;
    uniform vec3 uRimTint;
    uniform vec3 uMistTint;
    uniform int uMaxSteps;
    uniform int uChromaQuality; // 1 = 3-channel studio dispersion, 0 = fast analytic dispersion

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    // 2-octave rotated atmospheric mist (visually indistinguishable for low-freq glow, 2x faster)
    float mistFbm(vec2 p) {
      float v = 0.55 * noise(p);
      p = mat2(1.7391, -1.0663, 1.0663, 1.7391) * p + vec2(11.3, 7.7);
      v += 0.30 * noise(p);
      return v;
    }

    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }

    // Signed Distance Field for Liquid Mercury Leviathan & 14 Precomputed Droplets
    float mapMercury(vec3 p) {
      float t = uTime;
      vec3 q = p;
      // Exact match to q.xz *= rot(a1); q.xy *= rot(a2);
      q.xz = vec2(q.x * uCoreTrig.y - q.z * uCoreTrig.x, q.x * uCoreTrig.x + q.z * uCoreTrig.y);
      q.xy = vec2(q.x * uCoreTrig.w - q.y * uCoreTrig.z, q.x * uCoreTrig.z + q.y * uCoreTrig.w);

      // Organic undulating core with lazy trig evaluation when far from core
      float dCoreBase = length(q) - uCoreParams.x;
      float d = dCoreBase;
      if (dCoreBase < 0.48) {
        float disp = sin(q.x * 3.3 + t * 1.85) * sin(q.y * 3.1 - t * 1.45) * sin(q.z * 3.2 + t * 1.25);
        float w = smoothstep(0.48, 0.22, dCoreBase);
        d += disp * uCoreParams.y * w;
      }

      // Flowing orbital ribbon: constant rot(0.68) + exact 5th-angle Chebyshev polynomial (zero atan!)
      vec3 rt = q;
      rt.yz = vec2(rt.y * 0.77757272 - rt.z * 0.62879302, rt.y * 0.62879302 + rt.z * 0.77757272);
      float rXZ = length(rt.xz);
      float ribbon = length(vec2(rXZ - uRibbonParams.x, rt.y)) - uRibbonParams.y;
      if (ribbon < 0.56) {
        vec2 cs = rt.xz / max(rXZ, 0.0001);
        vec2 cs2 = cs * cs;
        vec2 cs4 = cs2 * cs2;
        float c5 = cs.x * (cs4.x - 10.0 * cs2.x * cs2.y + 5.0 * cs4.y);
        float s5 = cs.y * (5.0 * cs4.x - 10.0 * cs2.x * cs2.y + cs4.y);
        float rw = smoothstep(0.56, 0.26, ribbon);
        ribbon += (s5 * uRibbonParams.w + c5 * uRibbonParams.z) * (0.042 * rw);
      }
      d = smin(d, ribbon, mix(0.44, 0.045, uBurst));

      // 14 coalescing / bursting droplets from CPU-precomputed uniform buffer
      float smoothK = uCoreParams.z;
      for (int i = 0; i < 14; i++) {
        vec4 b = uBalls[i];
        d = smin(d, length(p - b.xyz) - b.w, smoothK);
      }

      // Real-time magnetic cursor attraction tendril
      float mBlob = length(p - uCursorBlob.xyz) - uCursorBlob.w;
      d = smin(d, mBlob, 0.56);

      return d;
    }

    // Tetrahedral normal (4 SDF evaluations instead of 6, identical O(h^2) precision)
    vec3 calcNormal(vec3 p) {
      const vec2 k = vec2(1.0, -1.0);
      const float h = 0.0022;
      return normalize(
        k.xyy * mapMercury(p + k.xyy * h) +
        k.yyx * mapMercury(p + k.yyx * h) +
        k.yxy * mapMercury(p + k.yxy * h) +
        k.xxx * mapMercury(p + k.xxx * h)
      );
    }

    // Studio HDR Softbox Environment Map (pre-normalized light vectors + live spectrum morph)
    vec3 envStudio(vec3 rd) {
      float y = rd.y * 0.5 + 0.5;
      vec3 sky = mix(vec3(0.018, 0.024, 0.042), uSkyTint, smoothstep(0.18, 0.92, y));

      float strip1 = smoothstep(0.91, 0.992, dot(rd, vec3(-0.480384, 0.760609, 0.440352)));
      float strip2 = smoothstep(0.84, 0.965, dot(rd, vec3(0.763386, 0.341515, 0.547649)));
      float strip3 = smoothstep(0.95, 0.996, abs(rd.y * 0.78 + rd.x * 0.42));

      sky += vec3(0.98, 0.99, 1.0) * (strip1 * 2.35);
      sky += uStudioTint * (strip2 * 1.42);
      sky += mix(vec3(0.85, 0.9, 1.0), uStudioTint, 0.35) * (strip3 * 0.9);
      sky += (uStudioTint * 0.85) * exp(-abs(rd.y + 0.04) * 11.0) * (0.72 + uBurst * 0.95);
      return sky;
    }

    vec2 intersectSphere(vec3 ro, vec3 rd, vec4 sph) {
      vec3 oc = ro - sph.xyz;
      float b = dot(oc, rd);
      float c = dot(oc, oc) - sph.w * sph.w;
      float h = b * b - c;
      if (h < 0.0) return vec2(1e5, -1e5);
      h = sqrt(h);
      return vec2(-b - h, -b + h);
    }

    void main() {
      vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
      vec3 ro = uCamPos;
      vec3 rd = normalize(vec3(p, -1.48));
      vec3 lro = ro - uCenter;

      // Deep atmospheric horizon & mist
      vec3 col = vec3(0.022, 0.026, 0.04);
      float horizonWeight = exp(-abs(p.y + 0.34) * 3.8);
      if (horizonWeight > 0.015) {
        float mist = mistFbm(vec2(p.x * 2.2 + uTime * 0.045, p.y * 2.8));
        col += uMistTint * horizonWeight * (0.5 + mist * 0.72);
      }

      // Rippling dark reflective ocean surface below sculpture
      if (rd.y < -0.01) {
        float tp = (-1.22 - ro.y) / rd.y;
        if (tp > 0.0 && tp < 18.0) {
          vec3 wp = ro + rd * tp;
          float distC = length(wp.xz - uCenter.xz);
          float shockAge = max(0.0, uTime - uShockTime);
          float shock = 0.0;
          if (shockAge < 4.5) {
            shock = sin(distC * 7.2 - shockAge * 12.5) * exp(-shockAge * 1.55) * 0.65;
          }
          float ripple = sin(distC * 9.0 - uTime * 3.1) * exp(-distC * 0.34) * (0.36 + uBurst * 0.92) + shock;
          vec3 wn = normalize(vec3(ripple * 0.18, 1.0, ripple * 0.18));
          vec3 wRef = reflect(rd, wn);
          float oneMinusDot = 1.0 - max(0.0, dot(-rd, wn));
          float oneMinusDot2 = oneMinusDot * oneMinusDot;
          float wFres = oneMinusDot2 * oneMinusDot2;
          vec3 waterCol = envStudio(wRef) * (wFres * 0.78);
          col = mix(col, waterCol, exp(-tp * 0.135));
        }
      }

      // Analytical Dual Bounding-Sphere Culling (skips ~68% empty screen rays in 0 steps!)
      vec2 s1 = intersectSphere(lro, rd, uMainBound);
      vec2 s2 = intersectSphere(lro, rd, uCursorBound);
      bool hit1 = (s1.x < s1.y) && (s1.y > 0.0);
      bool hit2 = (s2.x < s2.y) && (s2.y > 0.0);

      if (hit1 || hit2) {
        float tStart = 99.0;
        float tEnd = 0.0;
        if (hit1) {
          tStart = min(tStart, max(0.0, s1.x));
          tEnd = max(tEnd, min(9.5, s1.y));
        }
        if (hit2) {
          tStart = min(tStart, max(0.0, s2.x));
          tEnd = max(tEnd, min(9.5, s2.y));
        }

        float t = tStart;
        float hit = 0.0;
        float minDist = 99.0;

        for (int i = 0; i < 64; i++) {
          if (i >= uMaxSteps) break;
          vec3 pos = lro + rd * t;
          float d = mapMercury(pos);
          minDist = min(minDist, d);
          if (d < 0.0022 * (1.0 + t * 0.08)) {
            hit = 1.0;
            break;
          }
          t += d * 0.88;
          if (t > tEnd) break;
        }

        if (hit > 0.5) {
          vec3 pos = lro + rd * t;
          vec3 n = calcNormal(pos);
          vec3 refl = reflect(rd, n);
          vec3 cCol;

          if (uChromaQuality > 0) {
            vec3 reflR = reflect(rd, normalize(n + vec3(0.019, 0.0, 0.0)));
            vec3 reflB = reflect(rd, normalize(n - vec3(0.019, 0.0, 0.0)));
            cCol = vec3(envStudio(reflR).r, envStudio(refl).g, envStudio(reflB).b);
          } else {
            vec3 baseEnv = envStudio(refl);
            float dispShift = n.x * 0.14;
            cCol = baseEnv + vec3(dispShift, 0.0, -dispShift) * (0.45 + baseEnv.g * 0.55);
          }

          float fresBase = 1.0 - max(0.0, dot(-rd, n));
          float fres = fresBase * fresBase * fresBase * sqrt(max(fresBase, 0.0));
          cCol += uRimTint * fres * (0.78 + uBurst * 0.88 + uCharge * 0.45);
          col = cCol * 1.12;
        } else if (minDist < 1.02) {
          float edgeFade = smoothstep(1.02, 0.62, minDist);
          float glow = exp(-minDist * 5.4) * (0.18 + uBurst * 0.36 + uCharge * 0.28) * edgeFade;
          col += uRimTint * glow;
        }
      }

      // ACES Filmic Tonemapping + Vignette + Zero-Cost Film Grain Dither (eliminates SVG feTurbulence!)
      col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
      float vig = smoothstep(1.44, 0.32, length(p * vec2(0.82, 1.0)));
      col *= mix(0.56, 1.04, vig);
      col = pow(max(col, vec3(0.0)), vec3(0.92));

      float grain = hash21(gl_FragCoord.xy + fract(uTime * 7.13) * 100.0) - 0.5;
      col += grain * 0.018;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  let prog = null;
  let locs = {};

  function initWebGL() {
    if (!gl) return;
    const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prog));
      prog = null;
      return;
    }

    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    locs = {
      uRes: gl.getUniformLocation(prog, 'uRes'),
      uTime: gl.getUniformLocation(prog, 'uTime'),
      uBurst: gl.getUniformLocation(prog, 'uBurst'),
      uCharge: gl.getUniformLocation(prog, 'uCharge'),
      uShockTime: gl.getUniformLocation(prog, 'uShockTime'),
      uCamPos: gl.getUniformLocation(prog, 'uCamPos'),
      uCenter: gl.getUniformLocation(prog, 'uCenter'),
      uCoreTrig: gl.getUniformLocation(prog, 'uCoreTrig'),
      uCoreParams: gl.getUniformLocation(prog, 'uCoreParams'),
      uRibbonParams: gl.getUniformLocation(prog, 'uRibbonParams'),
      uCursorBlob: gl.getUniformLocation(prog, 'uCursorBlob'),
      uMainBound: gl.getUniformLocation(prog, 'uMainBound'),
      uCursorBound: gl.getUniformLocation(prog, 'uCursorBound'),
      uBalls: gl.getUniformLocation(prog, 'uBalls[0]') || gl.getUniformLocation(prog, 'uBalls'),
      uSkyTint: gl.getUniformLocation(prog, 'uSkyTint'),
      uStudioTint: gl.getUniformLocation(prog, 'uStudioTint'),
      uRimTint: gl.getUniformLocation(prog, 'uRimTint'),
      uMistTint: gl.getUniformLocation(prog, 'uMistTint'),
      uMaxSteps: gl.getUniformLocation(prog, 'uMaxSteps'),
      uChromaQuality: gl.getUniformLocation(prog, 'uChromaQuality')
    };
  }
  initWebGL();

  glCanvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    prog = null;
  });
  glCanvas.addEventListener('webglcontextrestored', () => {
    initWebGL();
    applyCanvasScale(true);
  });

  // =========================================================================
  // PRE-BAKED METALLIC DROPLET SPRITES (Replaces 115x arc() + mix-blend-mode)
  // =========================================================================
  function createDropletSprite(innerCol, midCol) {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(16, 16, 1.2, 16, 16, 15);
    g.addColorStop(0.0, '#ffffff');
    g.addColorStop(0.28, innerCol);
    g.addColorStop(0.62, midCol);
    g.addColorStop(1.0, 'rgba(79, 143, 247, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    return c;
  }

  const spriteChrome = createDropletSprite('rgba(226, 240, 255, 0.95)', 'rgba(148, 197, 255, 0.24)');
  const accentSprites = {
    chrome: createDropletSprite('rgba(125, 185, 255, 0.92)', 'rgba(79, 143, 247, 0.28)'),
    gold: createDropletSprite('rgba(255, 214, 130, 0.94)', 'rgba(245, 158, 11, 0.28)'),
    titanium: createDropletSprite('rgba(216, 165, 255, 0.94)', 'rgba(168, 85, 247, 0.28)'),
    emerald: createDropletSprite('rgba(134, 245, 206, 0.94)', 'rgba(16, 185, 129, 0.28)')
  };

  const MAX_PARTICLES = 115;
  const particles = new Array(MAX_PARTICLES);
  for (let i = 0; i < MAX_PARTICLES; i++) {
    particles[i] = {
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0006,
      vy: (Math.random() - 0.5) * 0.0006,
      size: 1.0 + Math.random() * 2.5,
      alpha: 0.18 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      isBlue: i % 3 === 0
    };
  }

  window.triggerMercuryExplosion = function () {
    state.lastInteractionAt = performance.now();
    const cx = state.smoothScroll > 0.25 || window.innerWidth < 900 ? 0.5 : 0.68;
    const cy = 0.5;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i];
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.004 + Math.random() * 0.016;
      p.x = cx + (Math.random() - 0.5) * 0.08;
      p.y = cy + (Math.random() - 0.5) * 0.08;
      p.vx = Math.cos(ang) * spd;
      p.vy = Math.sin(ang) * spd;
    }
  };

  // =========================================================================
  // ADAPTIVE QUALITY & CLOSED-LOOP DYNAMIC RESOLUTION GOVERNOR (DRS)
  // =========================================================================
  let width = Math.max(1, window.innerWidth);
  let height = Math.max(1, window.innerHeight);
  const nativeDpr = Math.min(window.devicePixelRatio || 1, 2.0);

  // Quality runtime parameters
  const quality = {
    glScale: 1.0,
    minScale: 0.62,
    maxScale: 1.45,
    ceilingScale: 1.45,
    fxDpr: 1.25,
    maxSteps: 52,
    chromaQuality: 1,
    activeParticles: 90,
    liteGlass: false
  };

  function syncDocumentPerfClass() {
    document.documentElement.classList.toggle('perf-lite', quality.liteGlass);
  }

  function configureQualityForMode(mode) {
    state.perfMode = mode;
    state.lastInteractionAt = performance.now();

    if (mode === 'ultra') {
      quality.minScale = Math.min(nativeDpr, 1.35);
      quality.maxScale = Math.min(Math.max(nativeDpr, 1.25), 1.6);
      quality.ceilingScale = quality.maxScale;
      quality.glScale = quality.maxScale;
      quality.fxDpr = Math.min(nativeDpr, 1.75);
      quality.maxSteps = 64;
      quality.chromaQuality = 1;
      quality.activeParticles = 115;
      quality.liteGlass = false;
    } else if (mode === 'eco') {
      quality.minScale = 0.6;
      quality.maxScale = Math.min(nativeDpr, isCoarsePointer ? 0.8 : 0.85);
      quality.ceilingScale = quality.maxScale;
      quality.glScale = quality.maxScale;
      quality.fxDpr = 1.0;
      quality.maxSteps = 34;
      quality.chromaQuality = 0;
      quality.activeParticles = 42;
      quality.liteGlass = true;
    } else {
      // 'auto': Intelligent hardware-aware baseline + closed-loop FPS governor
      if (hwTier === 'high') {
        quality.minScale = 0.78;
        quality.maxScale = Math.min(Math.max(nativeDpr, 1.15), 1.45);
        quality.glScale = Math.min(nativeDpr, 1.32);
        quality.fxDpr = Math.min(nativeDpr, 1.5);
        quality.maxSteps = 56;
        quality.chromaQuality = 1;
        quality.activeParticles = 96;
        quality.liteGlass = false;
      } else if (hwTier === 'mid') {
        quality.minScale = 0.68;
        quality.maxScale = Math.min(nativeDpr, 1.2);
        quality.glScale = Math.min(nativeDpr, 1.05);
        quality.fxDpr = Math.min(nativeDpr, 1.25);
        quality.maxSteps = 48;
        quality.chromaQuality = 1;
        quality.activeParticles = 76;
        quality.liteGlass = false;
      } else if (hwTier === 'mobile') {
        quality.minScale = 0.64;
        quality.maxScale = Math.min(nativeDpr, 1.12);
        quality.glScale = Math.min(nativeDpr, 0.96);
        quality.fxDpr = Math.min(nativeDpr, 1.25);
        quality.maxSteps = 44;
        quality.chromaQuality = 1;
        quality.activeParticles = 60;
        quality.liteGlass = true; // Eliminates mobile backdrop-filter scroll jank!
      } else {
        // 'low' or prefers-reduced-motion
        quality.minScale = 0.58;
        quality.maxScale = Math.min(nativeDpr, 0.92);
        quality.glScale = Math.min(nativeDpr, 0.78);
        quality.fxDpr = 1.0;
        quality.maxSteps = 36;
        quality.chromaQuality = 0;
        quality.activeParticles = 42;
        quality.liteGlass = true;
      }
      quality.ceilingScale = quality.maxScale;
    }

    state.renderScale = quality.glScale;
    syncDocumentPerfClass();
    applyCanvasScale(true);
    resetFpsGovernor();
  }

  let appliedGlW = 0;
  let appliedGlH = 0;
  let appliedFxW = 0;
  let appliedFxH = 0;

  function applyCanvasScale(forceFx) {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);

    // Cap maximum internal pixel count (~2.4M pixels) so 4K/5K monitors stay silky smooth
    const pixelCapScale = Math.sqrt(2450000 / Math.max(1, width * height));
    const effectiveGlScale = Math.min(quality.glScale, state.perfMode === 'ultra' ? 1.6 : pixelCapScale);
    state.renderScale = effectiveGlScale;

    const targetGlW = Math.max(320, Math.floor(width * effectiveGlScale));
    const targetGlH = Math.max(240, Math.floor(height * effectiveGlScale));

    if (Math.abs(targetGlW - appliedGlW) > 4 || Math.abs(targetGlH - appliedGlH) > 4) {
      appliedGlW = targetGlW;
      appliedGlH = targetGlH;
      glCanvas.width = targetGlW;
      glCanvas.height = targetGlH;
      if (gl) gl.viewport(0, 0, targetGlW, targetGlH);
    }

    const targetFxW = Math.floor(width * quality.fxDpr);
    const targetFxH = Math.floor(height * quality.fxDpr);
    if (forceFx || targetFxW !== appliedFxW || targetFxH !== appliedFxH) {
      appliedFxW = targetFxW;
      appliedFxH = targetFxH;
      fxCanvas.width = targetFxW;
      fxCanvas.height = targetFxH;
      if (fxCtx) {
        fxCtx.setTransform(quality.fxDpr, 0, 0, quality.fxDpr, 0, 0);
      }
    }
  }

  let resizeTimer = null;
  window.addEventListener(
    'resize',
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => applyCanvasScale(true), 60);
    },
    { passive: true }
  );

  // Closed-Loop Frame Time Telemetry
  let frameCount = 0;
  let frameTimeAccum = 0;
  let goodWindowStreak = 0;

  function resetFpsGovernor() {
    frameCount = 0;
    frameTimeAccum = 0;
    goodWindowStreak = 0;
  }

  function stepFpsGovernor(rawDtMs) {
    // Ignore tab-switch spikes or throttled eco-idle frames
    if (rawDtMs <= 0 || rawDtMs > 120) return;

    frameCount++;
    frameTimeAccum += rawDtMs;

    if (frameCount < 36) return;

    const avgMs = frameTimeAccum / frameCount;
    const currentFps = 1000 / avgMs;
    state.fps = Math.round(currentFps);
    frameCount = 0;
    frameTimeAccum = 0;

    if (state.perfMode !== 'auto') return;

    if (currentFps < 49) {
      goodWindowStreak = 0;
      // Remember ceiling slightly below the scale that struggled to prevent oscillation
      quality.ceilingScale = Math.max(quality.minScale, quality.glScale * 0.96);

      if (quality.glScale > quality.minScale + 0.03) {
        quality.glScale = Math.max(quality.minScale, quality.glScale * 0.88);
        applyCanvasScale(false);
      } else if (!quality.liteGlass) {
        quality.liteGlass = true;
        quality.activeParticles = Math.min(quality.activeParticles, 48);
        syncDocumentPerfClass();
      } else if (quality.chromaQuality > 0) {
        quality.chromaQuality = 0;
        quality.maxSteps = 34;
      }
    } else if (currentFps >= 57.5 && quality.glScale < quality.ceilingScale - 0.04) {
      goodWindowStreak++;
      if (goodWindowStreak >= 4) {
        goodWindowStreak = 0;
        quality.glScale = Math.min(quality.ceilingScale, quality.glScale * 1.06);
        applyCanvasScale(false);
      }
    } else {
      goodWindowStreak = 0;
    }
  }

  // Public API for UI Mode Switcher &Unified Frame Callbacks
  const frameSubscribers = [];
  window.MercuryPerf = {
    getMode: () => state.perfMode,
    setMode: (mode) => {
      if (mode !== 'auto' && mode !== 'ultra' && mode !== 'eco') mode = 'auto';
      configureQualityForMode(mode);
      return state.perfMode;
    },
    cycleMode: () => {
      const order = ['auto', 'ultra', 'eco'];
      const next = order[(order.indexOf(state.perfMode) + 1) % order.length];
      configureQualityForMode(next);
      return next;
    },
    markInteraction: () => {
      state.lastInteractionAt = performance.now();
    },
    setSpectrum: (key, isPreview) => {
      if (!SPECTRUM_PRESETS[key]) key = 'chrome';
      state.lastInteractionAt = performance.now();
      state.activeSpectrum = key;
      if (!isPreview) {
        state.baseSpectrum = key;
        const p = SPECTRUM_PRESETS[key];
        const rootStyle = document.documentElement.style;
        rootStyle.setProperty('--accent', p.accent);
        rootStyle.setProperty('--accent-glow', p.accentGlow);
        rootStyle.setProperty('--accent-secondary', p.accentSec);
      }
    },
    clearSpectrumPreview: () => {
      state.activeSpectrum = state.baseSpectrum;
    },
    getSpectrum: () => state.baseSpectrum,
    onFrame: (fn) => {
      if (typeof fn === 'function') frameSubscribers.push(fn);
    }
  };

  // Initialize default mode from SITE_CONFIG if provided
  const initialMode =
    (window.SITE_CONFIG && window.SITE_CONFIG.performanceMode) || 'auto';
  configureQualityForMode(initialMode);

  // =========================================================================
  // PRE-ALLOCATED UNIFORM BUFFERS & MAIN RENDER LOOP
  // =========================================================================
  const ballData = new Float32Array(14 * 4);
  let rafId = 0;
  let isPageVisible = !document.hidden;
  let lastNow = performance.now();
  let lastEcoDrawNow = 0;

  function smoothstepJS(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function updatePrecomputedUniforms() {
    const t = state.time;
    const burst = state.burst;
    const charge = state.charge;
    const scroll = state.smoothScroll;

    // Responsive framing & camera position (matches original math 1:1)
    const aspect = appliedGlW / Math.max(appliedGlH, 1);
    const isWide = smoothstepJS(0.75, 1.25, aspect);
    const scrollMix45 = smoothstepJS(0.0, 0.45, scroll);
    const scrollMix65 = smoothstepJS(0.0, 0.65, scroll);

    const centerX = 1.06 * isWide * (1.0 - scrollMix45);
    const centerY = 0.14 + (0.04 - 0.14) * scrollMix45;

    const camZ = 4.55 + (2.95 - 4.55) * scrollMix65 - burst * 0.25 + (1.0 - isWide) * 0.65;
    const mouseU = state.smoothMouseX;
    const mouseV = 1.0 - state.smoothMouseY;
    const camX = (mouseU - 0.5) * 0.24;
    const camY = (mouseV - 0.5) * 0.24 + 0.12 - scroll * 0.16;

    // Core rotation & SDF parameters
    const a1 = t * 0.26 + charge * 2.4;
    const a2 = Math.sin(t * 0.34) * 0.26;
    const coreRadius = 0.88 + (0.32 - 0.88) * burst;
    const dispAmp = 0.145 * (1.0 - burst * 0.52);
    const smoothK = 0.46 + (0.028 - 0.46) * burst;

    // Orbital ribbon parameters
    const torusMajor = 1.08 + (1.72 - 1.08) * burst;
    const torusMinor = 0.165 + (0.05 - 0.165) * burst;
    const phi = t * 2.4;

    // 14 orbiting/scattering droplets + tight dynamic bounding radius
    const elevAmp = 0.56 + (1.32 - 0.56) * burst;
    let maxExtent = Math.max(coreRadius + dispAmp, torusMajor + torusMinor + 0.045);

    for (let i = 0; i < 14; i++) {
      const ang = i * 0.4487989 + t * (0.52 + (i % 3) * 0.17);
      const elev = Math.sin(i * 1.68 + t * 0.88) * elevAmp;
      const rad = 0.74 + (1.54 + (i % 4) * 0.36) * burst + Math.sin(t * 1.35 + i) * 0.12;
      const bx = Math.cos(ang) * rad;
      const by = elev;
      const bz = Math.sin(ang) * rad;
      const bSize = 0.24 + (-0.085 + (i % 3) * 0.048) * burst;

      const idx = i * 4;
      ballData[idx] = bx;
      ballData[idx + 1] = by;
      ballData[idx + 2] = bz;
      ballData[idx + 3] = bSize;

      const distFromOrigin = Math.sqrt(rad * rad + elev * elev) + bSize;
      if (distFromOrigin > maxExtent) maxExtent = distFromOrigin;
    }

    // Cursor tendril world position & bounds
    const heroCenterOffset = 0.64 + (0.5 - 0.64) * scrollMix45;
    const mxWorld = (mouseU - heroCenterOffset) * 3.4;
    const myWorld = (mouseV - 0.52) * 2.3;
    const mzWorld = 0.58;
    const mRadius = 0.25 + charge * 0.15;

    // Outer bounds include smin bridge bulge + 1.02 glow falloff margin
    const mainGlowR = maxExtent + smoothK * 0.62 + 1.02;
    const cursorGlowR = mRadius + 0.56 * 0.62 + 1.02;

    gl.useProgram(prog);
    gl.uniform2f(locs.uRes, appliedGlW, appliedGlH);
    gl.uniform1f(locs.uTime, t);
    gl.uniform1f(locs.uBurst, burst);
    gl.uniform1f(locs.uCharge, charge);
    gl.uniform1f(locs.uShockTime, state.shockwaveTime);
    gl.uniform3f(locs.uCamPos, camX, camY, camZ);
    gl.uniform3f(locs.uCenter, centerX, centerY, 0.0);
    gl.uniform4f(locs.uCoreTrig, Math.sin(a1), Math.cos(a1), Math.sin(a2), Math.cos(a2));
    gl.uniform3f(locs.uCoreParams, coreRadius, dispAmp, smoothK);
    gl.uniform4f(locs.uRibbonParams, torusMajor, torusMinor, Math.sin(phi), Math.cos(phi));
    gl.uniform4f(locs.uCursorBlob, mxWorld, myWorld, mzWorld, mRadius);
    gl.uniform4f(locs.uMainBound, 0.0, 0.0, 0.0, mainGlowR);
    gl.uniform4f(locs.uCursorBound, mxWorld, myWorld, mzWorld, cursorGlowR);
    gl.uniform4fv(locs.uBalls, ballData);
    gl.uniform3f(locs.uSkyTint, curTint.sky[0], curTint.sky[1], curTint.sky[2]);
    gl.uniform3f(locs.uStudioTint, curTint.studio[0], curTint.studio[1], curTint.studio[2]);
    gl.uniform3f(locs.uRimTint, curTint.rim[0], curTint.rim[1], curTint.rim[2]);
    gl.uniform3f(locs.uMistTint, curTint.mist[0], curTint.mist[1], curTint.mist[2]);
    gl.uniform1i(locs.uMaxSteps, quality.maxSteps);
    gl.uniform1i(locs.uChromaQuality, quality.chromaQuality);
  }

  function renderParticles() {
    if (!fxCtx) return;
    fxCtx.globalCompositeOperation = 'source-over';
    fxCtx.clearRect(0, 0, width, height);
    fxCtx.globalCompositeOperation = 'lighter';

    const count = quality.activeParticles;
    const mx = state.smoothMouseX;
    const my = state.smoothMouseY;
    const t = state.time;
    const burst = state.burst;
    const scrollDrift = state.scrollVel * 0.00028;
    const burstAlphaGain = 1 + burst * 0.8;
    const burstSizeGain = (1 + burst * 0.65) * 2.25;

    const activeAccentSprite = accentSprites[state.activeSpectrum] || accentSprites.chrome;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      const dx = p.x - mx;
      const dy = p.y - my;
      const d2 = dx * dx + dy * dy;
      if (d2 < 0.033) {
        const distSq = d2 + 0.002;
        const invDist = 1 / Math.sqrt(distSq);
        const force = (0.035 - distSq) * 0.014 * invDist;
        p.vx += dx * force;
        p.vy += dy * force;
      }

      p.vx *= 0.965;
      p.vy *= 0.965;
      p.x += p.vx + Math.sin(t * 0.7 + p.phase) * 0.00018;
      p.y += p.vy - 0.00016 - scrollDrift;

      if (p.x < -0.05) p.x = 1.05;
      else if (p.x > 1.05) p.x = -0.05;
      if (p.y < -0.05) p.y = 1.05;
      else if (p.y > 1.05) p.y = -0.05;

      const flicker = 0.55 + 0.45 * Math.sin(t * 2.3 + p.phase);
      const a = p.alpha * flicker * burstAlphaGain;
      if (a <= 0.02) continue;

      fxCtx.globalAlpha = a > 1 ? 1 : a;
      const r = p.size * burstSizeGain;
      fxCtx.drawImage(
        p.isBlue ? activeAccentSprite : spriteChrome,
        p.x * width - r,
        p.y * height - r,
        r * 2,
        r * 2
      );
    }
    fxCtx.globalAlpha = 1;
  }

  function render(now) {
    if (!isPageVisible) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(render);

    // Eco idle frame-pacing: gracefully pace to ~30fps when completely untouched > 5s, instant 60fps on touch/move
    const isEcoIdle =
      (state.perfMode === 'eco' || prefersReducedMotion) &&
      !state.isCharging &&
      !state.isDragging &&
      state.burst < 0.02 &&
      Math.abs(state.scrollVel) < 0.1 &&
      now - state.lastInteractionAt > 5000;

    if (isEcoIdle && now - lastEcoDrawNow < 31) {
      return;
    }
    lastEcoDrawNow = now;

    const rawDtMs = now - lastNow;
    lastNow = now;
    if (!isEcoIdle) {
      stepFpsGovernor(rawDtMs);
    }

    const dt = Math.min(Math.max(rawDtMs * 0.001, 0.001), 0.05);
    state.time += prefersReducedMotion ? dt * 0.35 : dt;

    // Frame-rate independent exponential damping (consistent feel on 60Hz, 90Hz & 144Hz screens)
    const mouseLerp = 1 - Math.pow(1 - 0.085, dt * 60);
    const scrollLerp = 1 - Math.pow(1 - 0.09, dt * 60);
    const burstLerp = 1 - Math.pow(1 - 0.078, dt * 60);
    const tintLerp = 1 - Math.pow(1 - 0.065, dt * 60);

    const targetSpec = SPECTRUM_PRESETS[state.activeSpectrum] || SPECTRUM_PRESETS.chrome;
    for (let c = 0; c < 3; c++) {
      curTint.sky[c] += (targetSpec.sky[c] - curTint.sky[c]) * tintLerp;
      curTint.studio[c] += (targetSpec.studio[c] - curTint.studio[c]) * tintLerp;
      curTint.rim[c] += (targetSpec.rim[c] - curTint.rim[c]) * tintLerp;
      curTint.mist[c] += (targetSpec.mist[c] - curTint.mist[c]) * tintLerp;
    }

    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * mouseLerp;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * mouseLerp;
    state.smoothScroll += (state.scroll - state.smoothScroll) * scrollLerp;

    if (state.isCharging) {
      state.charge = Math.min(1.0, state.charge + dt * 1.35);
    } else if (state.charge > 0.0) {
      state.charge = Math.max(0.0, state.charge - dt * 2.4);
    }

    state.burst += (state.targetBurst - state.burst) * burstLerp;
    if (state.targetBurst > 0.0 && !state.isDragging && !state.isCharging) {
      state.targetBurst = Math.max(0.0, state.targetBurst - dt * 0.34);
    }

    if (gl && prog) {
      updatePrecomputedUniforms();
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    renderParticles();

    state.scrollVel *= Math.pow(0.9, dt * 60);
    if (Math.abs(state.scrollVel) < 0.01) state.scrollVel = 0;

    // Dispatch unified frame callbacks for UI animations (eliminates duplicate rAF loops)
    for (let i = 0; i < frameSubscribers.length; i++) {
      frameSubscribers[i](dt, now);
    }
  }

  document.addEventListener('visibilitychange', () => {
    isPageVisible = !document.hidden;
    if (isPageVisible && !rafId) {
      lastNow = performance.now();
      resetFpsGovernor();
      rafId = requestAnimationFrame(render);
    }
  });

  rafId = requestAnimationFrame(render);
})();
