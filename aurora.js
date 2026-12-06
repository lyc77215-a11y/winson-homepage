/**
 * Radiant Horizon Eclipse & Silk Aurora Shader Engine (v7)
 * Adds prefers-reduced-motion single-frame rendering & graceful CSS fallback.
 */
(function () {
  'use strict';

  const canvas = document.getElementById('aurora-canvas');
  if (!canvas) return;

  const gl =
    canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance'
    }) || canvas.getContext('experimental-webgl');

  if (!gl) {
    canvas.style.display = 'none';
    return;
  }

  const VERT = `
    attribute vec2 aPos;
    void main() {
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif

    uniform vec2 uRes;
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uScroll;

    float hash21(vec2 p) {
      p = fract(p * vec2(234.34, 435.345));
      p += dot(p, p + 34.23);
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

    void main() {
      vec2 uv = gl_FragCoord.xy / uRes;
      vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);

      vec2 mShift = (uMouse - 0.5) * 0.12;
      float scrollLift = uScroll * 0.55;

      vec3 col = vec3(0.008, 0.011, 0.024);

      // 1. FLOWING VOLUMETRIC SILK AURORA CURTAINS
      vec2 ap = p - vec2(mShift.x * 0.6, 0.18 - scrollLift * 0.45);
      float wave1 = sin(ap.x * 2.1 + uTime * 0.38 + sin(ap.y * 2.5 - uTime * 0.24) * 0.8);
      float wave2 = sin(ap.x * 3.4 - uTime * 0.31 + cos(ap.x * 1.7 + uTime * 0.2) * 0.9);
      float n = noise(vec2(ap.x * 2.4 + uTime * 0.12, ap.y * 1.8 - uTime * 0.08));

      float ribbon1 = exp(-abs(ap.y - wave1 * 0.22 + 0.05) * 4.2) * smoothstep(1.35, 0.05, abs(ap.x));
      float ribbon2 = exp(-abs(ap.y - wave2 * 0.18 - 0.08) * 5.0) * smoothstep(1.25, 0.0, abs(ap.x));

      vec3 sapphire = vec3(0.14, 0.44, 0.98);
      vec3 cyanSilk = vec3(0.22, 0.78, 0.98);
      vec3 irisViolet = vec3(0.46, 0.34, 0.96);

      vec3 aurora = sapphire * ribbon1 * (0.42 + n * 0.35);
      aurora += mix(cyanSilk, irisViolet, uv.x) * ribbon2 * 0.36;

      vec2 mp = (uMouse - 0.5) * vec2(uRes.x / min(uRes.x, uRes.y), uRes.y / min(uRes.x, uRes.y));
      float mGlow = exp(-length(p - mp) * 2.6) * 0.16;
      aurora += vec3(0.28, 0.62, 1.0) * mGlow;

      col += aurora * (1.0 - smoothstep(0.15, 0.75, uScroll) * 0.55);

      // 2. RADIANT PLANETARY ECLIPSE HORIZON ARC
      float planetRadius = 3.25;
      vec2 planetCenter = vec2(mShift.x * 0.25, -planetRadius - 0.34 + scrollLift * 0.85);
      float dist = length(p - planetCenter) - planetRadius;

      float atmoWide = exp(-max(0.0, dist) * 4.2) * smoothstep(1.45, 0.1, abs(p.x));
      float atmoMid  = exp(-max(0.0, dist) * 14.0) * smoothstep(1.2, 0.0, abs(p.x));
      float rimCore  = exp(-abs(dist) * 68.0) * smoothstep(1.08, 0.0, abs(p.x));
      float rimInner = exp(-abs(dist) * 24.0) * smoothstep(1.18, 0.05, abs(p.x));

      float fadeScroll = 1.0 - smoothstep(0.08, 0.58, uScroll) * 0.72;
      col += vec3(0.10, 0.38, 0.92) * atmoWide * 0.62 * fadeScroll;
      col += vec3(0.25, 0.72, 1.00) * atmoMid  * 0.68 * fadeScroll;
      col += vec3(0.55, 0.86, 1.00) * rimInner * 0.75 * fadeScroll;
      col += vec3(0.96, 0.99, 1.00) * rimCore  * 1.35 * fadeScroll;

      if (dist < 0.0) {
        float innerRim = exp(dist * 16.0) * smoothstep(1.1, 0.0, abs(p.x)) * fadeScroll;
        vec3 bodyCol = vec3(0.006, 0.008, 0.016) + vec3(0.05, 0.16, 0.38) * innerRim * 0.45;
        col = mix(col, bodyCol, smoothstep(0.0, -0.012, dist));
      }

      // 3. SUBTLE TWINKLING STARFIELD
      if (dist > 0.01) {
        vec2 sg = p * 34.0;
        vec2 sid = floor(sg);
        vec2 sf = fract(sg) - 0.5;
        float sh = hash21(sid);
        if (sh > 0.945) {
          float tw = 0.5 + 0.5 * sin(uTime * 2.2 + sh * 50.0);
          float star = smoothstep(0.11, 0.01, length(sf)) * tw * smoothstep(0.0, 0.35, dist);
          col += vec3(0.8, 0.9, 1.0) * star * 0.55;
        }
      }

      col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
      col = pow(max(col, vec3(0.0)), vec3(0.94));
      float dither = (hash21(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.012;
      gl_FragColor = vec4(col + dither, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) {
    canvas.style.display = 'none';
    return;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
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

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uMouse = gl.getUniformLocation(prog, 'uMouse');
  const uScroll = gl.getUniformLocation(prog, 'uScroll');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let targetMx = 0.5;
  let targetMy = 0.62;
  let mx = 0.5;
  let my = 0.62;
  let targetScroll = 0;
  let smoothScroll = 0;

  function drawFrame(t) {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, t);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uScroll, smoothScroll);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(320, Math.floor(window.innerWidth * dpr));
    canvas.height = Math.max(240, Math.floor(window.innerHeight * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (prefersReducedMotion) drawFrame(1.8);
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  if (prefersReducedMotion) {
    drawFrame(1.8);
    return;
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      targetMx = e.clientX / Math.max(1, window.innerWidth);
      targetMy = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    },
    { passive: true }
  );

  window.addEventListener(
    'scroll',
    () => {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = Math.min(1, Math.max(0, window.scrollY / maxS));
    },
    { passive: true }
  );

  const start = performance.now();
  function render(now) {
    requestAnimationFrame(render);
    if (document.hidden) return;

    const t = (now - start) * 0.001;
    mx += (targetMx - mx) * 0.06;
    my += (targetMy - my) * 0.06;
    smoothScroll += (targetScroll - smoothScroll) * 0.08;
    drawFrame(t);
  }
  requestAnimationFrame(render);
})();
