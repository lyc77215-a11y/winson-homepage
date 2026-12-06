/**
 * Pure Dedicated Liquid Mercury Singularity WebGL Engine
 * Real-time SDF Raymarching + Chromatic Studio Chrome + 2D Metallic Micro-Droplets
 */
(function () {
  'use strict';

  const glCanvas = document.getElementById('gl-canvas');
  const fxCanvas = document.getElementById('fx-canvas');
  if (!glCanvas || !fxCanvas) return;

  const gl = glCanvas.getContext('webgl', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance'
  });
  const fxCtx = fxCanvas.getContext('2d');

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
    shockwaveTime: -10.0
  };
  window.MercuryEngine = state;

  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;
    varying vec2 vUv;

    uniform vec2 uRes;
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uScroll;
    uniform float uBurst;
    uniform float uCharge;
    uniform float uShockTime;

    mat2 rot(float a) {
      float s = sin(a), c = cos(a);
      return mat2(c, -s, s, c);
    }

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

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = rot(0.55) * p * 2.04 + vec2(11.3, 7.7);
        a *= 0.5;
      }
      return v;
    }

    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / max(k, 0.001), 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }

    float sdTorus(vec3 p, vec2 t) {
      vec2 q = vec2(length(p.xz) - t.x, p.y);
      return length(q) - t.y;
    }

    // Signed Distance Field for Liquid Mercury Leviathan & 14 Orbiting/Scattering Droplets
    float mapMercury(vec3 p) {
      float t = uTime;
      vec3 q = p;
      q.xz *= rot(t * 0.26 + uCharge * 2.4);
      q.xy *= rot(sin(t * 0.34) * 0.26);

      // Organic liquid metal undulating core
      float disp = sin(q.x * 3.3 + t * 1.85) * sin(q.y * 3.1 - t * 1.45) * sin(q.z * 3.2 + t * 1.25);
      float coreRadius = mix(0.88, 0.32, uBurst);
      float d = length(q) - coreRadius + disp * (0.145 * (1.0 - uBurst * 0.52));

      // Flowing liquid-mercury orbital ribbon
      vec3 rt = q;
      rt.yz *= rot(0.68);
      float ribbon = sdTorus(rt, vec2(mix(1.08, 1.72, uBurst), mix(0.165, 0.05, uBurst)));
      ribbon += sin(atan(rt.z, rt.x) * 5.0 + t * 2.4) * 0.042;
      d = smin(d, ribbon, mix(0.44, 0.045, uBurst));

      // 14 Mercury spheres that coalesce organically & burst into distinct mirror droplets
      float smoothK = mix(0.46, 0.028, uBurst);
      for (int i = 0; i < 14; i++) {
        float fi = float(i);
        float ang = fi * 0.4487989 + t * (0.52 + mod(fi, 3.0) * 0.17);
        float elev = sin(fi * 1.68 + t * 0.88) * mix(0.56, 1.32, uBurst);
        float rad = mix(0.74, 2.28 + mod(fi, 4.0) * 0.36, uBurst) + sin(t * 1.35 + fi) * 0.12;
        vec3 bPos = vec3(cos(ang) * rad, elev, sin(ang) * rad);
        float bSize = mix(0.24, 0.155 + mod(fi, 3.0) * 0.048, uBurst);
        d = smin(d, length(p - bPos) - bSize, smoothK);
      }

      // Real-time magnetic cursor attraction tendril
      float heroCenterOffset = mix(0.64, 0.5, smoothstep(0.0, 0.45, uScroll));
      vec3 mWorld = vec3((uMouse.x - heroCenterOffset) * 3.4, (uMouse.y - 0.52) * 2.3, 0.58);
      float mBlob = length(p - mWorld) - (0.25 + uCharge * 0.15);
      d = smin(d, mBlob, 0.56);

      return d;
    }

    vec3 calcNormal(vec3 p) {
      vec2 e = vec2(0.0022, 0.0);
      return normalize(vec3(
        mapMercury(p + e.xyy) - mapMercury(p - e.xyy),
        mapMercury(p + e.yxy) - mapMercury(p - e.yxy),
        mapMercury(p + e.yyx) - mapMercury(p - e.yyx)
      ));
    }

    // Studio HDR Softbox Environment Map for Liquid Chrome
    vec3 envStudio(vec3 rd) {
      float y = rd.y * 0.5 + 0.5;
      vec3 sky = mix(vec3(0.018, 0.026, 0.048), vec3(0.11, 0.16, 0.26), smoothstep(0.18, 0.92, y));

      float strip1 = smoothstep(0.91, 0.992, dot(rd, normalize(vec3(-0.48, 0.76, 0.44))));
      float strip2 = smoothstep(0.84, 0.965, dot(rd, normalize(vec3(0.76, 0.34, 0.55))));
      float strip3 = smoothstep(0.95, 0.996, abs(rd.y * 0.78 + rd.x * 0.42));

      sky += vec3(0.97, 0.99, 1.0) * strip1 * 2.35;
      sky += vec3(0.32, 0.64, 1.0) * strip2 * 1.4;
      sky += vec3(0.82, 0.9, 1.0) * strip3 * 0.9;
      sky += vec3(0.24, 0.48, 0.9) * exp(-abs(rd.y + 0.04) * 11.0) * (0.72 + uBurst * 0.95);
      return sky;
    }

    void main() {
      vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);

      // Responsive framing: desktop shifts right in Hero; narrow mobile centers cleanly
      float isWide = smoothstep(0.75, 1.25, uRes.x / max(uRes.y, 1.0));
      float heroOffsetX = 1.06 * isWide;
      vec3 center = vec3(
        mix(heroOffsetX, 0.0, smoothstep(0.0, 0.45, uScroll)),
        mix(0.14, 0.04, smoothstep(0.0, 0.45, uScroll)),
        0.0
      );

      float camZ = mix(4.55, 2.95, smoothstep(0.0, 0.65, uScroll)) - uBurst * 0.25 + (1.0 - isWide) * 0.65;
      vec2 camDrift = (uMouse - 0.5) * 0.24;
      vec3 ro = vec3(camDrift.x, camDrift.y + 0.12 + uScroll * -0.16, camZ);
      vec3 rd = normalize(vec3(p, -1.48));
      vec3 lro = ro - center;

      // Deep atmospheric horizon & mist
      vec3 col = vec3(0.022, 0.028, 0.044);
      float mist = fbm(vec2(p.x * 2.2 + uTime * 0.045, p.y * 2.8));
      col += vec3(0.038, 0.075, 0.145) * exp(-abs(p.y + 0.34) * 3.8) * (0.5 + mist * 0.72);

      // Rippling dark reflective ocean surface below sculpture
      if (rd.y < -0.01) {
        float tp = (-1.22 - ro.y) / rd.y;
        if (tp > 0.0 && tp < 18.0) {
          vec3 wp = ro + rd * tp;
          float distC = length(wp.xz - center.xz);
          float shock = sin(distC * 7.2 - (uTime - uShockTime) * 12.5) * exp(-max(0.0, uTime - uShockTime) * 1.55);
          float ripple = sin(distC * 9.0 - uTime * 3.1) * exp(-distC * 0.34) * (0.36 + uBurst * 0.92) + shock * 0.65;
          vec3 wn = normalize(vec3(ripple * 0.18, 1.0, ripple * 0.18));
          vec3 wRef = reflect(rd, wn);
          float wFres = pow(1.0 - max(0.0, dot(-rd, wn)), 4.0);
          vec3 waterCol = envStudio(wRef) * wFres * 0.78;
          col = mix(col, waterCol, exp(-tp * 0.135));
        }
      }

      // Raymarch Liquid Mercury SDF
      float t = 0.0;
      float hit = 0.0;
      float minDist = 99.0;
      for (int i = 0; i < 68; i++) {
        vec3 pos = lro + rd * t;
        float d = mapMercury(pos);
        minDist = min(minDist, d);
        if (d < 0.0022) {
          hit = 1.0;
          break;
        }
        if (t > 9.5) break;
        t += d * 0.8;
      }

      if (hit > 0.5) {
        vec3 pos = lro + rd * t;
        vec3 n = calcNormal(pos);
        vec3 refl = reflect(rd, n);
        vec3 reflR = reflect(rd, normalize(n + vec3(0.019, 0.0, 0.0)));
        vec3 reflB = reflect(rd, normalize(n - vec3(0.019, 0.0, 0.0)));

        vec3 cCol;
        cCol.r = envStudio(reflR).r;
        cCol.g = envStudio(refl).g;
        cCol.b = envStudio(reflB).b;

        float fres = pow(1.0 - max(0.0, dot(-rd, n)), 3.2);
        cCol += vec3(0.28, 0.6, 1.0) * fres * (0.78 + uBurst * 0.88 + uCharge * 0.45);
        col = cCol * 1.12;
      } else {
        float glow = exp(-minDist * 5.4) * (0.18 + uBurst * 0.36 + uCharge * 0.28);
        col += vec3(0.24, 0.54, 0.98) * glow;
      }

      // ACES Filmic Tonemapping + Vignette
      col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
      float vig = smoothstep(1.44, 0.32, length(p * vec2(0.82, 1.0)));
      col *= mix(0.56, 1.04, vig);
      col = pow(max(col, vec3(0.0)), vec3(0.92));

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  let prog = null;
  let locs = {};

  if (gl) {
    const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (vs && fs) {
      prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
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
          uMouse: gl.getUniformLocation(prog, 'uMouse'),
          uScroll: gl.getUniformLocation(prog, 'uScroll'),
          uBurst: gl.getUniformLocation(prog, 'uBurst'),
          uCharge: gl.getUniformLocation(prog, 'uCharge'),
          uShockTime: gl.getUniformLocation(prog, 'uShockTime')
        };
      }
    }
  }

  // 2D Interactive Metallic Micro-Droplet Particles
  const PARTICLE_COUNT = 115;
  const particles = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0006,
      vy: (Math.random() - 0.5) * 0.0006,
      size: 1.0 + Math.random() * 2.5,
      alpha: 0.18 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2
    });
  }

  window.triggerMercuryExplosion = function () {
    const cx = state.smoothScroll > 0.25 || window.innerWidth < 900 ? 0.5 : 0.68;
    const cy = 0.5;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.004 + Math.random() * 0.016;
      p.x = cx + (Math.random() - 0.5) * 0.08;
      p.y = cy + (Math.random() - 0.5) * 0.08;
      p.vx = Math.cos(ang) * spd;
      p.vy = Math.sin(ang) * spd;
    }
  };

  let width = 1;
  let height = 1;
  let glDpr = 1;
  let fxDpr = 1;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    glDpr = Math.min(window.devicePixelRatio || 1, 1.65);
    fxDpr = Math.min(window.devicePixelRatio || 1, 2.0);

    glCanvas.width = Math.floor(width * glDpr);
    glCanvas.height = Math.floor(height * glDpr);
    if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);

    fxCanvas.width = Math.floor(width * fxDpr);
    fxCanvas.height = Math.floor(height * fxDpr);
    fxCtx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  let lastNow = performance.now();

  function render(now) {
    const dt = Math.min((now - lastNow) * 0.001, 0.05);
    lastNow = now;
    state.time += dt;

    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * 0.085;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * 0.085;
    state.smoothScroll += (state.scroll - state.smoothScroll) * 0.09;

    if (state.isCharging) {
      state.charge = Math.min(1.0, state.charge + dt * 1.35);
    } else {
      state.charge = Math.max(0.0, state.charge - dt * 2.4);
    }

    state.burst += (state.targetBurst - state.burst) * 0.078;
    if (state.targetBurst > 0.0 && !state.isDragging && !state.isCharging) {
      state.targetBurst = Math.max(0.0, state.targetBurst - dt * 0.34);
    }

    if (gl && prog) {
      gl.useProgram(prog);
      gl.uniform2f(locs.uRes, glCanvas.width, glCanvas.height);
      gl.uniform1f(locs.uTime, state.time);
      gl.uniform2f(locs.uMouse, state.smoothMouseX, 1.0 - state.smoothMouseY);
      gl.uniform1f(locs.uScroll, state.smoothScroll);
      gl.uniform1f(locs.uBurst, state.burst);
      gl.uniform1f(locs.uCharge, state.charge);
      gl.uniform1f(locs.uShockTime, state.shockwaveTime);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    fxCtx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const dx = p.x - state.smoothMouseX;
      const dy = p.y - state.smoothMouseY;
      const distSq = dx * dx + dy * dy + 0.002;
      if (distSq < 0.035) {
        const force = (0.035 - distSq) * 0.014;
        p.vx += (dx / Math.sqrt(distSq)) * force;
        p.vy += (dy / Math.sqrt(distSq)) * force;
      }
      p.vx *= 0.965;
      p.vy *= 0.965;
      p.x += p.vx + Math.sin(state.time * 0.7 + p.phase) * 0.00018;
      p.y += p.vy - 0.00016 - state.scrollVel * 0.00028;

      if (p.x < -0.05) p.x = 1.05;
      if (p.x > 1.05) p.x = -0.05;
      if (p.y < -0.05) p.y = 1.05;
      if (p.y > 1.05) p.y = -0.05;

      const px = p.x * width;
      const py = p.y * height;
      const flicker = 0.55 + 0.45 * Math.sin(state.time * 2.3 + p.phase);
      const a = Math.min(1, p.alpha * flicker * (1 + state.burst * 0.8));
      fxCtx.beginPath();
      fxCtx.fillStyle =
        (i % 3 === 0 ? 'rgba(96, 165, 250,' : 'rgba(205, 228, 255,') + a.toFixed(3) + ')';
      fxCtx.arc(px, py, p.size * (1 + state.burst * 0.65), 0, Math.PI * 2);
      fxCtx.fill();
    }

    state.scrollVel *= 0.9;
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
