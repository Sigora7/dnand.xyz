/*!
 * Vortex Background — animated line-integral-convolution vortices.
 *
 * A dependency-free WebGL background. Six drifting vortices, an open fan and a
 * shared flow field are turned into painterly fibres, then finished with the
 * leaf / tangerine / cobalt palette, a breathing colour cycle, liquid warp,
 * chromatic fringes and pulsing core markers.
 *
 * Usage:
 *   <div class="vortex-bg" data-vortex-bg aria-hidden="true"></div>
 *   <script src="vortex-background.js"></script>
 *
 * Programmatic:
 *   const instance = VortexBackground.mount(element, { theme: "auto" })
 *   instance.destroy()
 *
 * Copyright (c) 2026. Released under the MIT licence.
 */
(function (global) {
  "use strict";

  if (global.VortexBackground && global.VortexBackground.mount) return;

  var doc = typeof document !== "undefined" ? document : null;
  var VERSION = "1.0.0";
  // -------------------------------------------------------------------------
  // Palette — the shared leaf / tangerine / cobalt colour set.
  // -------------------------------------------------------------------------

  var PALETTE_META = {
    dark: {
      tone: {
        contrast: 2.65,
        lineMix: 0.83,
        warmMix: 1.0,
        edgeFade: 0.28,
        heatMix: 0.80,
        coreMix: 0.70,
        grain: 0.034,
      },
      scrim: "#03050b",
    },
    light: {
      tone: {
        contrast: 3.0,
        lineMix: 0.89,
        warmMix: 1.0,
        edgeFade: 0.34,
        heatMix: 0.72,
        coreMix: 0.66,
        grain: 0.024,
      },
      scrim: "#f8f1e1",
    },
  };


  var PALETTE_DATA = {
    dark: {
      bg: "#0a0f1c",
      streak: "#8fb7ff",
      cream: "#f8e9b6",
      lime: "#ffd262",
      leafLight: "#b5caf2",
      leaf: "#82a3df",
      green: "#4c6db0",
      leafDark: "#263c68",
      teal: "#5b9bd5",
      cyan: "#80c9ff",
      cobalt: "#2f5cff",
      sky: "#6fa8f2",
      indigo: "#1a2861",
      orange: "#ff5c14",
      tangerine: "#ff8a32",
      amber: "#ffb43b",
      rust: "#a34425",
      umber: "#57291f",
      plum: "#52286d",
      magenta: "#e45cb5",
      violet: "#b36bff",
    },
    light: {
      bg: "#f2e7cf",
      streak: "#3d5f9f",
      cream: "#fff5dd",
      lime: "#c99a3a",
      leafLight: "#b6c6e4",
      leaf: "#819bd0",
      green: "#45629c",
      leafDark: "#2c4169",
      teal: "#3f82b0",
      cyan: "#4c95c2",
      cobalt: "#284c98",
      sky: "#527cbf",
      indigo: "#1c2c62",
      orange: "#d9571c",
      tangerine: "#e5782e",
      amber: "#c68a2c",
      rust: "#8b3b23",
      umber: "#572a20",
      plum: "#4f3a78",
      magenta: "#983f77",
      violet: "#65459b",
    },
  };

  var COLOR_KEYS = Object.keys(PALETTE_DATA.dark);
  var TONE_KEYS = ["contrast", "lineMix", "warmMix", "edgeFade", "heatMix", "coreMix", "grain"];

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function smoothstep(edge0, edge1, x) {
    var t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function mix(a, b, t) {
    return a + (b - a) * t;
  }
  function hexToRgb(hex) {
    var value = parseInt(hex.slice(1), 16);
    return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
  }
  function rgbString(rgb) {
    return (
      "rgb(" +
      Math.round(clamp(rgb[0], 0, 1) * 255) +
      " " +
      Math.round(clamp(rgb[1], 0, 1) * 255) +
      " " +
      Math.round(clamp(rgb[2], 0, 1) * 255) +
      ")"
    );
  }

  function snapshotPalette(name) {
    var src = PALETTE_DATA[name] || PALETTE_DATA.dark;
    var meta = PALETTE_META[name] || PALETTE_META.dark;
    var colors = {};
    var css = {};
    for (var i = 0; i < COLOR_KEYS.length; i++) {
      var key = COLOR_KEYS[i];
      colors[key] = hexToRgb(src[key]);
      css[key] = src[key];
    }
    return {
      name: name,
      colors: colors,
      css: css,
      tone: Object.assign({}, meta.tone),
      scrimCss: meta.scrim,
    };
  }

  var PALETTES = {
    dark: snapshotPalette("dark"),
    light: snapshotPalette("light"),
  };

  function mixSnapshots(a, b, t) {
    var out = {
      name: t < 0.5 ? a.name : b.name,
      colors: {},
      tone: {},
      css: {},
      scrimCss: t < 0.5 ? a.scrimCss : b.scrimCss,
    };
    for (var i = 0; i < COLOR_KEYS.length; i++) {
      var key = COLOR_KEYS[i];
      var c = [
        mix(a.colors[key][0], b.colors[key][0], t),
        mix(a.colors[key][1], b.colors[key][1], t),
        mix(a.colors[key][2], b.colors[key][2], t),
      ];
      out.colors[key] = c;
      out.css[key] = rgbString(c);
    }
    for (var j = 0; j < TONE_KEYS.length; j++) {
      var toneKey = TONE_KEYS[j];
      out.tone[toneKey] = mix(a.tone[toneKey], b.tone[toneKey], t);
    }
    return out;
  }

  // -------------------------------------------------------------------------
  // Quality presets
  // -------------------------------------------------------------------------

  var QUALITY = {
    high: {
      pixels: 1000000,
      fps: 30,
      flowSize: 352,
      span: 14,
      dprCap: 1.5,
      noiseSize: 512,
    },
    balanced: {
      pixels: 680000,
      fps: 26,
      flowSize: 304,
      span: 12,
      dprCap: 1.35,
      noiseSize: 512,
    },
    low: {
      pixels: 360000,
      fps: 22,
      flowSize: 256,
      span: 9,
      dprCap: 1.2,
      noiseSize: 512,
    },
  };

  function pickQualityMode(requested) {
    if (requested === "high" || requested === "balanced" || requested === "low") return requested;
    if (typeof navigator === "undefined") return "balanced";
    var coarse = false;
    try {
      coarse = global.matchMedia && global.matchMedia("(pointer: coarse)").matches;
    } catch (err) {
      coarse = false;
    }
    var cores = navigator.hardwareConcurrency || 4;
    var memory = navigator.deviceMemory || 4;
    if (coarse) return "low";
    if (cores <= 4 || memory <= 4) return "balanced";
    return "high";
  }

  // -------------------------------------------------------------------------
  // Shaders — the flow pass and vortex definitions are shared with Flow Background
  // -------------------------------------------------------------------------

  var VERTEX_SHADER = [
    "attribute vec2 aPos;",
    "varying vec2 vUv;",
    "void main() {",
    "  vUv = aPos * 0.5 + 0.5;",
    "  gl_Position = vec4(aPos, 0.0, 1.0);",
    "}",
  ].join("\n");

  var FLOW_FRAGMENT_SHADER = [
    "precision highp float;",
    "varying vec2 vUv;",
    "uniform float uAspect;",
    "uniform float uTime;",
    "uniform vec2 uVortex[6];",
    "uniform float uSwirl[6];",
    "uniform float uCore[6];",
    "uniform vec2 uFan;",
    "uniform float uFanStrength;",
    "",
    "vec2 hash2(vec2 p) {",
    "  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));",
    "  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);",
    "}",
    "float gnoise(vec2 p) {",
    "  vec2 i = floor(p);",
    "  vec2 f = fract(p);",
    "  vec2 u = f * f * (3.0 - 2.0 * f);",
    "  float a = dot(hash2(i), f);",
    "  float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));",
    "  float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));",
    "  float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));",
    "  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);",
    "}",
    "float fbm(vec2 p) {",
    "  float v = 0.0;",
    "  float a = 0.5;",
    "  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);",
    "  for (int i = 0; i < 3; i++) {",
    "    v += a * gnoise(p);",
    "    p = m * p + 7.3;",
    "    a *= 0.5;",
    "  }",
    "  return v;",
    "}",
    "vec2 curl(vec2 p) {",
    "  float e = 0.035;",
    "  float n0 = fbm(p);",
    "  return vec2(fbm(p + vec2(0.0, e)) - n0, n0 - fbm(p + vec2(e, 0.0))) / e;",
    "}",
    "",
    "vec2 field(vec2 p) {",
    "  float t = uTime;",
    "  vec2 f = vec2(0.24, 0.025 * sin(p.x * 1.1 + t * 0.08));",
    "  f.y += 0.035 * sin(p.x * 0.8 - t * 0.11);",
    "  vec2 fd = p - uFan;",
    "  float fr2 = dot(fd, fd);",
    "  f += fd * (0.110 / (fr2 + 0.0030)) * uFanStrength;",
    "  f += vec2(-fd.y, fd.x) * (0.100 / (fr2 + 0.050)) * uFanStrength;",
    "  for (int i = 0; i < 6; i++) {",
    "    vec2 d = p - uVortex[i];",
    "    float r2 = dot(d, d);",
    "    float inv = 1.0 / (r2 + uCore[i]);",
    "    f += uSwirl[i] * vec2(-d.y, d.x) * inv;",
    "    f += uSwirl[i] * 0.12 * d * inv * (-1.0 + 0.5 * float(i));",
    "  }",
    "  f += curl(p * 1.05 + vec2(t * 0.022, -t * 0.014)) * 0.05;",
    "  return f;",
    "}",
    "",
    "void main() {",
    "  vec2 p = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0);",
    "  vec2 v = field(p);",
    "  vec2 dir = normalize(v + vec2(1.0e-6, 0.0));",
    "  float heat = 0.0;",
    "  for (int i = 0; i < 6; i++) {",
    "    vec2 d = p - uVortex[i];",
    "    float r = dot(d, d);",
    "    float rr = uCore[i] * 2.3;",
    "    heat += exp(-r / rr) * (0.30 + 0.25 * abs(uSwirl[i]) / 0.09);",
    "  }",
    "  vec2 fd = p - uFan;",
    "  heat += exp(-dot(fd, fd) / 0.0018) * 0.30 * uFanStrength;",
    "  vec2 axis = uVortex[0] - uFan;",
    "  float along = clamp(dot(p - uFan, axis) / dot(axis, axis), 0.0, 1.0);",
    "  float warmZone = smoothstep(0.06, 0.60, along) * uFanStrength;",
    "  gl_FragColor = vec4(dir * 0.5 + 0.5, clamp(heat, 0.0, 1.0), warmZone);",
    "}",
  ].join("\n");

  var LIC_FRAGMENT_SHADER = [
    "precision highp float;",
    "varying vec2 vUv;",
    "uniform sampler2D uFlow;",
    "uniform sampler2D uNoise;",
    "uniform float uAspect;",
    "uniform float uTime;",
    "uniform float uIntensity;",
    "uniform vec3 uBg;",
    "uniform vec3 uStreak;",
    "uniform vec3 uEmber;",
    "uniform vec3 uHot;",
    "uniform vec3 uGold;",
    "uniform vec3 uBlue;",
    "uniform vec3 uCyan;",
    "uniform vec3 uViolet;",
    "uniform vec4 uTone;",
    "uniform vec4 uTone2;",
    "uniform vec2 uGoldPt[7];",
    "uniform vec2 uBluePt[4];",
    "",
    "const int SPAN = __SPAN__;",
    "const float STEP = __STEP__;",
    "const float SEED_SCALE = 0.60;",
    "",
    "vec2 dirAt(vec2 p) {",
    "  vec2 uv = p / vec2(uAspect, 1.0) * 0.5 + 0.5;",
    "  vec2 v = texture2D(uFlow, uv).xy * 2.0 - 1.0;",
    "  return normalize(v + vec2(1.0e-5, 0.0));",
    "}",
    "",
    "void main() {",
    "  vec2 basePos = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0);",
    "  float t = uTime;",
    "  float psy = uIntensity;",
    "",
    "  // Liquid warp: the whole field sways and breathes a little.",
    "  vec2 p0 = basePos;",
    "  p0 += vec2(",
    "    sin(basePos.y * 2.6 + t * 0.42) + 0.5 * sin(basePos.y * 4.6 - basePos.x * 1.7 + t * 0.31),",
    "    cos(basePos.x * 3.0 - t * 0.36) + 0.5 * cos(basePos.x * 5.0 + basePos.y * 1.5 - t * 0.27)",
    "  ) * (0.007 + 0.008 * psy);",
    "  float rr = length(basePos + vec2(1.0e-5));",
    "  p0 += normalize(basePos + vec2(1.0e-5)) * 0.007 * sin(rr * 3.1 - t * 0.42) * psy;",
    "",
    "  vec2 seedOffset = vec2(-t * 0.014, t * 0.0028);",
    "  float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;",
    "  vec2 dir0 = dirAt(p0);",
    "  vec2 pf = p0 + dir0 * jitter * STEP;",
    "  vec2 pb = p0 - dir0 * jitter * STEP;",
    "  vec2 df = dir0;",
    "  vec2 db = dir0;",
    "",
    "  vec4 n0 = texture2D(uNoise, p0 * SEED_SCALE + seedOffset);",
    "  float accR = n0.r * 0.82 + n0.a * 0.18;",
    "  float accG = n0.g * 0.84 + n0.a * 0.16;",
    "  float wsum = 1.0;",
    "",
    "  for (int i = 0; i < SPAN; i++) {",
    "    float w = 1.0 - 0.55 * (float(i + 1) / float(SPAN + 1));",
    "    pf += df * STEP;",
    "    pb -= db * STEP;",
    "    df = dirAt(pf);",
    "    db = dirAt(pb);",
    "    vec4 nf = texture2D(uNoise, pf * SEED_SCALE + seedOffset);",
    "    vec4 nb = texture2D(uNoise, pb * SEED_SCALE + seedOffset);",
    "    accR += (nf.r * 0.82 + nf.a * 0.18 + nb.r * 0.82 + nb.a * 0.18) * w;",
    "    accG += (nf.g * 0.84 + nf.a * 0.16 + nb.g * 0.84 + nb.a * 0.16) * w;",
    "    wsum += 2.0 * w;",
    "  }",
    "",
    "  float base = accR / wsum;",
    "  float warmRaw = accG / wsum;",
    "  vec4 center = texture2D(uFlow, vUv);",
    "  float heat = center.z;",
    "  float warmZone = center.w;",
    "  float fan = 1.0 - warmZone;",
    "",
    "  float streak = clamp((base - 0.5) * uTone.x + 0.5, 0.0, 1.0);",
    "  streak = smoothstep(0.10, 0.92, streak);",
    "",
    "  float waveA = 0.5 + 0.5 * sin(p0.x * 1.55 + p0.y * 1.05 + t * 0.19 + p0.x * p0.y * 0.55);",
    "  float waveB = 0.5 + 0.5 * sin(p0.x * 0.82 - p0.y * 1.7 - t * 0.23 + 2.1);",
    "  float waveC = 0.5 + 0.5 * sin(p0.y * 2.0 + p0.x * 0.55 + t * 0.14 + 0.8);",
    "",
    "  // Green fibres with cyan flecks; the open fan drifts toward cobalt.",
    "  vec3 fibre = mix(uStreak, uCyan, smoothstep(0.48, 1.0, waveA) * (0.20 + 0.45 * fan) * (0.5 + 0.5 * psy));",
    "  fibre = mix(fibre, uCyan, smoothstep(0.62, 1.0, waveB) * 0.30 * fan * (0.4 + 0.6 * psy));",
    "  vec3 col = mix(uBg, fibre, streak * uTone.y);",
    "  col = mix(col, uBlue, smoothstep(0.32, 0.94, streak) * fan * (0.30 + 0.40 * waveC) * min(psy + 0.28, 1.4));",
    "",
    "  // The vortex cluster keeps its ember filaments, now tangerine and rust.",
    "  float warm = clamp((warmRaw - 0.5) * 3.0 + 0.5, 0.0, 1.0);",
    "  warm = smoothstep(0.37, 0.74, warm) * warmZone;",
    "  warm *= 0.58 + 0.42 * smoothstep(0.2, 0.8, streak);",
    "  vec3 emberCol = mix(uEmber, mix(uEmber, uBg, 0.42), smoothstep(0.3, 0.9, waveB) * 0.6);",
    "  col = mix(col, emberCol, clamp(warm * uTone.z * 1.02 + smoothstep(0.12, 0.80, heat) * uTone2.x, 0.0, 0.96));",
    "  col = mix(col, uHot, smoothstep(0.42, 0.96, heat) * uTone2.y);",
    "",
    "  // Lime glints on hot phases.",
    "  col = mix(col, uGold, smoothstep(0.72, 1.0, streak) * (0.30 + 0.35 * waveC) * warmZone * 0.5 * psy);",
    "",
    "  // Iridescent fringes: cyan to violet on the brightest fibres.",
    "  float irid = texture2D(uNoise, basePos * 0.41 + vec2(t * 0.011, -t * 0.008)).b;",
    "  float hi = smoothstep(0.58, 0.95, streak) * (0.3 + 0.7 * smoothstep(0.46, 0.7, irid));",
    "  vec3 fringe = mix(uCyan, uViolet, smoothstep(0.25, 0.8, waveA + 0.18 * sin(t * 0.21)));",
    "  col += fringe * hi * (0.20 * psy);",
    "",
    "  // Push the whole field a little further into colour.",
    "  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));",
    "  col = clamp(mix(vec3(luma), col, 1.22 + 0.10 * psy), 0.0, 1.0);",
    "",
    "  // Slow breath of brightness across the page.",
    "  col *= 0.93 + 0.09 * sin(basePos.x * 2.1 - basePos.y * 1.45 + t * 0.5);",
    "",
    "  float glint = 0.0;",
    "  float halo = 0.0;",
    "  for (int i = 0; i < 7; i++) {",
    "    vec2 d = basePos - uGoldPt[i];",
    "    float r2 = dot(d, d);",
    "    float pulse = 0.8 + 0.2 * sin(t * 1.25 + float(i) * 1.7);",
    "    glint += smoothstep(0.0105, 0.0040, sqrt(r2)) * pulse;",
    "    halo += exp(-r2 / 0.00040) * pulse;",
    "  }",
    "  for (int i = 0; i < 4; i++) {",
    "    vec2 d = basePos - uBluePt[i];",
    "    col = mix(col, uCyan, smoothstep(0.0062, 0.0022, length(d)) * 0.82);",
    "  }",
    "  col = mix(col, uGold, clamp(glint * 0.95 + halo * 0.16, 0.0, 1.0));",
    "",
    "  vec2 q = vUv * 2.0 - 1.0;",
    "  float vig = pow(clamp(1.0 - dot(q * vec2(0.82, 0.88), q * vec2(0.82, 0.88)), 0.0, 1.0), 0.40);",
    "  col = mix(uBg, col, mix(1.0 - uTone.w, 1.0, vig));",
    "  float grain = texture2D(uNoise, gl_FragCoord.xy * 0.013 + 3.0).b;",
    "  col += (grain - 0.5) * uTone2.z;",
    "",
    "  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);",
    "}",
  ].join("\n");

  // -------------------------------------------------------------------------
  // Noise texture (shared, generated once)
  // -------------------------------------------------------------------------

  var noiseCache = { size: 0, pixels: null };

  function mulberry32(seed) {
    var state = seed >>> 0;
    return function () {
      state = (state + 0x6d2b79f5) | 0;
      var t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function tileableValueLayer(size, cells, rand) {
    var grid = new Float32Array(cells * cells);
    for (var g = 0; g < grid.length; g++) grid[g] = rand();
    var out = new Float32Array(size * size);
    function smooth(t) {
      return t * t * (3 - 2 * t);
    }
    for (var y = 0; y < size; y++) {
      var fy = (y / size) * cells;
      var iy0 = Math.floor(fy);
      var ty = smooth(fy - iy0);
      var iy1 = (iy0 + 1) % cells;
      iy0 %= cells;
      for (var x = 0; x < size; x++) {
        var fx = (x / size) * cells;
        var ix0 = Math.floor(fx);
        var tx = smooth(fx - ix0);
        var ix1 = (ix0 + 1) % cells;
        ix0 %= cells;
        out[y * size + x] = mix(
          mix(grid[iy0 * cells + ix0], grid[iy0 * cells + ix1], tx),
          mix(grid[iy1 * cells + ix0], grid[iy1 * cells + ix1], tx),
          ty,
        );
      }
    }
    return out;
  }

  function getNoisePixels(size) {
    if (noiseCache.pixels && noiseCache.size === size) return noiseCache.pixels;
    var rand = mulberry32(0x5eedf10);
    var count = size * size;
    var pixels = new Uint8Array(count * 4);
    for (var i = 0; i < count; i++) {
      pixels[i * 4] = Math.floor(rand() * 256);
      pixels[i * 4 + 1] = Math.floor(rand() * 256);
      pixels[i * 4 + 2] = Math.floor(rand() * 256);
    }
    var octaveDefs = [
      { cells: Math.max(3, Math.round(size / 128)), weight: 0.42 },
      { cells: Math.max(5, Math.round(size / 56)), weight: 0.32 },
      { cells: Math.max(9, Math.round(size / 27)), weight: 0.26 },
    ];
    var smoothField = new Float32Array(count);
    var weightSum = 0;
    for (var o = 0; o < octaveDefs.length; o++) {
      var def = octaveDefs[o];
      var layer = tileableValueLayer(size, def.cells, rand);
      weightSum += def.weight;
      for (var p = 0; p < count; p++) smoothField[p] += layer[p] * def.weight;
    }
    var mean = 0;
    for (var m = 0; m < count; m++) {
      smoothField[m] /= weightSum;
      mean += smoothField[m];
    }
    mean /= count;
    var variance = 0;
    for (var v = 0; v < count; v++) {
      var diff = smoothField[v] - mean;
      variance += diff * diff;
    }
    var std = Math.sqrt(variance / count) || 1;
    for (var a = 0; a < count; a++) {
      var z = (smoothField[a] - mean) / std;
      var alpha = clamp(0.5 + z * 0.25, 0, 1);
      pixels[a * 4 + 3] = Math.round(alpha * 255);
    }
    noiseCache = { size: size, pixels: pixels };
    return pixels;
  }

  // -------------------------------------------------------------------------
  // Geometry — the same vortex cluster and fan as Flow Background
  // -------------------------------------------------------------------------

  var VORTEX_DEFS = [
    { x: -0.21, y: 0.26, swirl: 0.110, core: 0.0060, speed: 0.21, phase: 0.2 },
    { x: -0.33, y: -0.10, swirl: -0.100, core: 0.0055, speed: 0.17, phase: 1.7 },
    { x: 0.02, y: 0.10, swirl: 0.095, core: 0.0050, speed: 0.19, phase: 3.0 },
    { x: -0.18, y: -0.30, swirl: -0.092, core: 0.0070, speed: 0.13, phase: 4.1 },
    { x: 0.08, y: -0.16, swirl: 0.085, core: 0.0055, speed: 0.15, phase: 5.2 },
    { x: -0.45, y: 0.12, swirl: 0.080, core: 0.0050, speed: 0.16, phase: 2.5 },
  ];

  function anchorsFor(aspect) {
    var k = smoothstep(0.68, 1.25, aspect);
    return {
      cluster: [mix(-0.12, -0.66, k), mix(0.42, 0.02, k)],
      fan: [mix(0.10, 0.57, k), mix(-0.30, 0.0, k)],
    };
  }

  // Twelve forms, read left-to-right in two rows: six rosette vortices
  // followed by six opposed saddle fans. Each form is built from the same
  // six-vortex flow primitive and cross-fades into the next.
  var PATTERN_PERIOD = 11;

  function patternFor(aspect, mode, time) {
    var points = [];
    var swirls = [];
    var cores = [];
    var rosette = mode < 6;
    var n = (mode % 6) + 1;
    var count = rosette ? n : Math.min(6, 2 * n);
    var radius = rosette ? (n === 1 ? 0 : 0.52) : 0.43 + 0.035 * Math.min(n, 3);
    radius *= Math.min(1, aspect * 1.02);
    var cx = 0;
    var cy = 0.02;
    var i;
    for (i = 0; i < 6; i++) {
      if (i < count) {
        var x;
        var y;
        var swirl;
        if (rosette && n === 1) {
          x = cx + Math.cos(time * 0.11) * 0.018;
          y = cy + Math.sin(time * 0.13) * 0.014;
          swirl = 0.13;
        } else {
          var angle =
            (i * Math.PI * 2) / count +
            (rosette ? 0.16 : -0.24) +
            time * 0.05;
          x = cx + Math.cos(angle) * radius + Math.cos(time * 0.14 + i * 1.4) * 0.012;
          y = cy + Math.sin(angle) * radius + Math.sin(time * 0.12 + i * 1.7) * 0.012;
          swirl = rosette ? 0.105 : (i % 2 === 0 ? 0.126 : -0.126);
        }
        swirl *= 0.94 + 0.08 * Math.sin(time * 0.17 + i * 1.7);
        points.push(x, y);
        swirls.push(swirl);
        cores.push(0.0062);
      } else {
        points.push(8 + i * 0.4, 8);
        swirls.push(0);
        cores.push(0.006);
      }
    }
    return {
      points: points,
      swirls: swirls,
      cores: cores,
      fan: [cx + Math.cos(time * 0.1) * 0.015, cy + Math.sin(time * 0.12) * 0.012],
      fanStrength: rosette ? 0 : 0.55,
    };
  }

  // -------------------------------------------------------------------------
  // Instance
  // -------------------------------------------------------------------------

  var mountedHosts = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  var activeInstances = new Set();

  function createFlowTarget(gl, width, height) {
    var texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    var status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (status !== gl.FRAMEBUFFER_COMPLETE) {
      gl.deleteFramebuffer(framebuffer);
      gl.deleteTexture(texture);
      return null;
    }
    return { texture: texture, framebuffer: framebuffer };
  }

  function compileShader(gl, type, source) {
    var shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      var log = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error("VortexBackground shader error: " + log);
    }
    return shader;
  }

  function buildProgram(gl, vertexShader, fragmentSource) {
    var fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
    var program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.bindAttribLocation(program, 0, "aPos");
    gl.linkProgram(program);
    gl.deleteShader(fragmentShader);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      var log = gl.getProgramInfoLog(program);
      gl.deleteProgram(program);
      throw new Error("VortexBackground link error: " + log);
    }
    return program;
  }

  function readOptions(host) {
    var ds = host.dataset || {};
    var theme = ds.vortexTheme || "auto";
    if (theme !== "light" && theme !== "dark") theme = "auto";
    var quality = ds.vortexQuality || "auto";
    var speed = parseFloat(ds.vortexSpeed);
    var intensity = parseFloat(ds.vortexIntensity);
    return {
      theme: theme,
      quality: quality,
      speed: isFinite(speed) ? clamp(speed, 0.25, 3) : 1,
      intensity: isFinite(intensity) ? clamp(intensity, 0.3, 1.6) : 1,
    };
  }

  function readPageTheme() {
    if (!doc) return "dark";
    var root = doc.documentElement;
    var body = doc.body;
    var saved =
      (root && root.getAttribute("saved-theme")) ||
      (root && root.getAttribute("data-theme")) ||
      (body && body.getAttribute("data-theme")) ||
      (body && body.getAttribute("saved-theme"));
    if (saved === "dark" || saved === "light") return saved;
    if (root && root.classList) {
      if (root.classList.contains("dark") || root.classList.contains("theme-dark")) return "dark";
      if (root.classList.contains("light") || root.classList.contains("theme-light")) return "light";
    }
    if (body && body.classList) {
      if (body.classList.contains("dark") || body.classList.contains("theme-dark")) return "dark";
      if (body.classList.contains("light") || body.classList.contains("theme-light")) return "light";
    }
    try {
      return global.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch (err) {
      return "dark";
    }
  }

  function mount(target, options) {
    if (!doc || !target) return null;
    if (mountedHosts && mountedHosts.has(target)) return mountedHosts.get(target);

    var host = target;
    var opts = Object.assign(readOptions(host), options || {});
    opts.theme = opts.theme === "light" || opts.theme === "dark" ? opts.theme : "auto";
    opts.speed = isFinite(opts.speed) ? clamp(opts.speed, 0.25, 3) : 1;
    opts.intensity = isFinite(opts.intensity) ? clamp(opts.intensity, 0.3, 1.6) : 1;

    var qualityMode = pickQualityMode(opts.quality);
    var quality = QUALITY[qualityMode];

    var classWasPresent = host.classList.contains("vortex-bg");
    host.classList.add("vortex-bg");
    host.setAttribute("data-vortex-bg-mounted", "true");
    if (!host.hasAttribute("aria-hidden")) host.setAttribute("aria-hidden", "true");

    var canvas = host.querySelector(":scope > .vortex-bg__canvas");
    var createdCanvas = false;
    if (!canvas) {
      canvas = doc.createElement("canvas");
      canvas.className = "vortex-bg__canvas";
      canvas.setAttribute("aria-hidden", "true");
      host.appendChild(canvas);
      createdCanvas = true;
    }
    canvas.__vortexBgManaged = true;

    var root = doc.documentElement;
    var rootStyle = root.style;
    var hostStyle = host.style;
    root.classList.add("vortex-bg-page");

    var state = {
      host: host,
      canvas: canvas,
      destroyed: false,
      gl: null,
      programs: null,
      flowTarget: null,
      noiseTexture: null,
      quad: null,
      uniforms: null,
      width: 0,
      height: 0,
      flowWidth: 0,
      flowHeight: 0,
      aspect: 1,
      quality: qualityMode,
      qualityConfig: quality,
      options: opts,
      requestedTheme: opts.theme,
      resolvedTheme: "dark",
      current: null,
      themeFrom: null,
      themeTarget: null,
      themeStart: 0,
      animTime: 0.0,
      speed: opts.speed,
      intensity: opts.intensity,
      lastStamp: 0,
      lastDraw: 0,
      raf: 0,
      reducedMotion: false,
      contextLost: false,
      resizeTimer: 0,
    };

    state.resolvedTheme = opts.theme === "auto" ? readPageTheme() : opts.theme;
    state.current = PALETTES[state.resolvedTheme];
    state.themeTarget = state.current;
    applyCssVariables(state.current);

    try {
      state.reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (err) {
      state.reducedMotion = false;
    }

    function initGL() {
      var gl = null;
      try {
        gl =
          canvas.getContext("webgl", {
            alpha: false,
            antialias: false,
            depth: false,
            stencil: false,
            premultipliedAlpha: false,
            preserveDrawingBuffer: false,
            powerPreference: "high-performance",
          }) || canvas.getContext("experimental-webgl");
      } catch (err) {
        gl = null;
      }
      if (!gl) return false;

      var vertexShader;
      var flowProgram;
      var licProgram;
      var licSource = LIC_FRAGMENT_SHADER.replace(/__SPAN__/g, String(quality.span)).replace(
        /__STEP__/g,
        (0.205 / quality.span).toFixed(6),
      );
      try {
        vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
        flowProgram = buildProgram(gl, vertexShader, FLOW_FRAGMENT_SHADER);
        licProgram = buildProgram(gl, vertexShader, licSource);
      } catch (err) {
        if (vertexShader) gl.deleteShader(vertexShader);
        if (flowProgram) gl.deleteProgram(flowProgram);
        if (licProgram) gl.deleteProgram(licProgram);
        if (global.console && console.warn) console.warn(err);
        return false;
      }

      var quad = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

      var noiseTexture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, noiseTexture);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        quality.noiseSize,
        quality.noiseSize,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        getNoisePixels(quality.noiseSize),
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);

      state.gl = gl;
      state.programs = { flow: flowProgram, lic: licProgram };
      state.quad = quad;
      state.noiseTexture = noiseTexture;
      state.uniforms = {
        flow: {
          aspect: gl.getUniformLocation(flowProgram, "uAspect"),
          time: gl.getUniformLocation(flowProgram, "uTime"),
          vortex: gl.getUniformLocation(flowProgram, "uVortex[0]"),
          swirl: gl.getUniformLocation(flowProgram, "uSwirl[0]"),
          core: gl.getUniformLocation(flowProgram, "uCore[0]"),
          fan: gl.getUniformLocation(flowProgram, "uFan"),
          fanStrength: gl.getUniformLocation(flowProgram, "uFanStrength"),
        },
        lic: {
          flow: gl.getUniformLocation(licProgram, "uFlow"),
          noise: gl.getUniformLocation(licProgram, "uNoise"),
          aspect: gl.getUniformLocation(licProgram, "uAspect"),
          time: gl.getUniformLocation(licProgram, "uTime"),
          intensity: gl.getUniformLocation(licProgram, "uIntensity"),
          bg: gl.getUniformLocation(licProgram, "uBg"),
          streak: gl.getUniformLocation(licProgram, "uStreak"),
          ember: gl.getUniformLocation(licProgram, "uEmber"),
          hot: gl.getUniformLocation(licProgram, "uHot"),
          gold: gl.getUniformLocation(licProgram, "uGold"),
          blue: gl.getUniformLocation(licProgram, "uBlue"),
          cyan: gl.getUniformLocation(licProgram, "uCyan"),
          violet: gl.getUniformLocation(licProgram, "uViolet"),
          tone: gl.getUniformLocation(licProgram, "uTone"),
          tone2: gl.getUniformLocation(licProgram, "uTone2"),
          goldPt: gl.getUniformLocation(licProgram, "uGoldPt[0]"),
          bluePt: gl.getUniformLocation(licProgram, "uBluePt[0]"),
        },
      };
      state.flowTarget = null;
      state.flowWidth = 0;
      state.flowHeight = 0;
      return true;
    }

    function uploadNoise() {
      var gl = state.gl;
      if (!gl || !state.noiseTexture) return;
      gl.bindTexture(gl.TEXTURE_2D, state.noiseTexture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        quality.noiseSize,
        quality.noiseSize,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        getNoisePixels(quality.noiseSize),
      );
    }

    function makeFlowTargetIfNeeded() {
      var gl = state.gl;
      if (!gl) return false;
      var targetW = quality.flowSize;
      var targetH = Math.max(2, Math.round(targetW / Math.max(0.2, state.aspect)));
      if (state.aspect < 1) {
        targetH = quality.flowSize;
        targetW = Math.max(2, Math.round(targetH * Math.max(0.2, state.aspect)));
      }
      if (state.flowWidth === targetW && state.flowHeight === targetH && state.flowTarget) return true;
      if (state.flowTarget) {
        gl.deleteFramebuffer(state.flowTarget.framebuffer);
        gl.deleteTexture(state.flowTarget.texture);
        state.flowTarget = null;
      }
      var target = createFlowTarget(gl, targetW, targetH);
      if (!target) return false;
      state.flowTarget = target;
      state.flowWidth = targetW;
      state.flowHeight = targetH;
      return true;
    }

    function resize() {
      if (!state.gl || state.destroyed) return;
      var rect = canvas.getBoundingClientRect();
      var cssW = Math.max(1, rect.width || host.clientWidth || global.innerWidth || 1);
      var cssH = Math.max(1, rect.height || host.clientHeight || global.innerHeight || 1);
      var aspect = cssW / cssH;
      var dpr = Math.min(global.devicePixelRatio || 1, quality.dprCap);
      var width = Math.max(2, Math.round(cssW * dpr));
      var height = Math.max(2, Math.round(cssH * dpr));
      if (width * height > quality.pixels) {
        var k = Math.sqrt(quality.pixels / (width * height));
        width = Math.max(2, Math.round(width * k));
        height = Math.max(2, Math.round(height * k));
      }
      if (width === state.width && height === state.height && state.flowTarget) {
        return;
      }
      state.aspect = aspect;
      if (width !== state.width || height !== state.height) {
        state.width = width;
        state.height = height;
        canvas.width = width;
        canvas.height = height;
      }
      if (!makeFlowTargetIfNeeded()) return;
      drawFrame(state.animTime);
    }

    function scheduleResize() {
      if (state.resizeTimer) clearTimeout(state.resizeTimer);
      state.resizeTimer = setTimeout(function () {
        state.resizeTimer = 0;
        resize();
      }, 120);
    }

    function applyCssVariables(snapshot) {
      var bg = snapshot.css.bg;
      var scrim = snapshot.scrimCss;
      if (hostStyle) {
        hostStyle.setProperty("--vortex-bg-base", bg);
        hostStyle.setProperty("--vortex-bg-scrim", scrim);
      }
      if (rootStyle) {
        rootStyle.setProperty("--vortex-bg-base", bg);
        rootStyle.setProperty("--vortex-bg-scrim", scrim);
      }
      host.setAttribute("data-vortex-theme-resolved", snapshot.name);
    }

    function paletteAtNow(now) {
      if (!state.themeFrom) return state.themeTarget;
      var progress = clamp((now - state.themeStart) / 620, 0, 1);
      if (progress >= 1) return state.themeTarget;
      var eased = progress * progress * (3 - 2 * progress);
      return mixSnapshots(state.themeFrom, state.themeTarget, eased);
    }

    function updateTheme(theme, instant) {
      if (state.requestedTheme !== "auto" && theme !== state.requestedTheme) return;
      var next = theme === "dark" || theme === "light" ? theme : readPageTheme();
      if (next === state.resolvedTheme) return;
      state.resolvedTheme = next;
      var target = PALETTES[next];
      var now = performance.now();
      if (instant || state.reducedMotion || doc.hidden) {
        state.current = target;
        state.themeTarget = target;
        state.themeFrom = null;
      } else {
        state.themeFrom = paletteAtNow(now);
        state.themeTarget = target;
        state.themeStart = now;
      }
      applyCssVariables(target);
      if (!state.destroyed) {
        if (shouldAnimate()) ensureLoop();
        else drawFrame(state.animTime);
      }
    }

    function shouldAnimate() {
      return !state.destroyed && !state.contextLost && !state.reducedMotion && !doc.hidden;
    }

    function drawFrame(time) {
      var gl = state.gl;
      if (!gl || state.contextLost || !state.programs || !state.flowTarget) return;
      var programFlow = state.programs.flow;
      var programLic = state.programs.lic;
      var uniforms = state.uniforms;
      var aspect = state.aspect;
      var t = time;
      var i;

      var vortexPoints = [];
      var swirls = [];
      var cores = [];
      var modeFloat = t / PATTERN_PERIOD;
      var mode = Math.floor(modeFloat) % 12;
      var nextMode = (mode + 1) % 12;
      if (state.host.dataset.vortexMode !== String(mode)) {
        state.host.dataset.vortexMode = String(mode);
      }
      var phase = modeFloat - Math.floor(modeFloat);
      var blend = smoothstep(0.84, 1, phase);
      var currentPattern = patternFor(aspect, mode, t);
      var nextPattern = patternFor(aspect, nextMode, t);
      for (i = 0; i < 6; i++) {
        vortexPoints.push(
          mix(currentPattern.points[i * 2], nextPattern.points[i * 2], blend),
          mix(currentPattern.points[i * 2 + 1], nextPattern.points[i * 2 + 1], blend),
        );
        swirls.push(
          mix(currentPattern.swirls[i], nextPattern.swirls[i], blend),
        );
        cores.push(mix(currentPattern.cores[i], nextPattern.cores[i], blend));
      }
      var fanPos = [
        mix(currentPattern.fan[0], nextPattern.fan[0], blend),
        mix(currentPattern.fan[1], nextPattern.fan[1], blend),
      ];
      var fanStrength = mix(currentPattern.fanStrength, nextPattern.fanStrength, blend);

      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER, state.quad);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      gl.bindFramebuffer(gl.FRAMEBUFFER, state.flowTarget.framebuffer);
      gl.viewport(0, 0, state.flowWidth, state.flowHeight);
      gl.useProgram(programFlow);
      gl.uniform1f(uniforms.flow.aspect, aspect);
      gl.uniform1f(uniforms.flow.time, t);
      gl.uniform2fv(uniforms.flow.vortex, new Float32Array(vortexPoints));
      gl.uniform1fv(uniforms.flow.swirl, new Float32Array(swirls));
      gl.uniform1fv(uniforms.flow.core, new Float32Array(cores));
      gl.uniform2f(uniforms.flow.fan, fanPos[0], fanPos[1]);
      gl.uniform1f(uniforms.flow.fanStrength, fanStrength);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, state.width, state.height);
      gl.useProgram(programLic);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, state.flowTarget.texture);
      gl.uniform1i(uniforms.lic.flow, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, state.noiseTexture);
      gl.uniform1i(uniforms.lic.noise, 1);
      gl.uniform1f(uniforms.lic.aspect, aspect);
      gl.uniform1f(uniforms.lic.time, t);
      gl.uniform1f(uniforms.lic.intensity, state.intensity);

      var palette = paletteAtNow(performance.now());
      gl.uniform3fv(uniforms.lic.bg, palette.colors.bg);
      gl.uniform3fv(uniforms.lic.streak, palette.colors.streak);
      gl.uniform3fv(uniforms.lic.ember, palette.colors.orange);
      gl.uniform3fv(uniforms.lic.hot, palette.colors.amber);
      gl.uniform3fv(uniforms.lic.gold, palette.colors.lime);
      gl.uniform3fv(uniforms.lic.blue, palette.colors.cobalt);
      gl.uniform3fv(uniforms.lic.cyan, palette.colors.cyan);
      gl.uniform3fv(uniforms.lic.violet, palette.colors.violet);
      gl.uniform4f(
        uniforms.lic.tone,
        palette.tone.contrast,
        palette.tone.lineMix,
        palette.tone.warmMix,
        palette.tone.edgeFade,
      );
      gl.uniform4f(
        uniforms.lic.tone2,
        palette.tone.heatMix,
        palette.tone.coreMix,
        palette.tone.grain,
        0,
      );

      var goldPts = [];
      for (i = 0; i < 6; i++) goldPts.push(vortexPoints[i * 2], vortexPoints[i * 2 + 1]);
      goldPts.push(fanPos[0], fanPos[1]);
      gl.uniform2fv(uniforms.lic.goldPt, new Float32Array(goldPts));

      var bluePts = [];
      var pairs = [
        [0, 1],
        [1, 5],
        [3, 4],
        [4, 2],
      ];
      for (i = 0; i < pairs.length; i++) {
        var a = pairs[i][0];
        var b = pairs[i][1];
        bluePts.push(
          (vortexPoints[a * 2] + vortexPoints[b * 2]) * 0.5 + (i % 2 === 0 ? 0.026 : -0.018),
          (vortexPoints[a * 2 + 1] + vortexPoints[b * 2 + 1]) * 0.5 +
            (i % 2 === 0 ? -0.018 : 0.022),
        );
      }
      gl.uniform2fv(uniforms.lic.bluePt, new Float32Array(bluePts));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!host.classList.contains("vortex-bg--ready")) host.classList.add("vortex-bg--ready");
    }

    function setIntensity(value) {
      var n = Number(value);
      if (!isFinite(n)) return state.intensity;
      state.intensity = clamp(n, 0.3, 1.6);
      if (!state.destroyed) {
        if (shouldAnimate()) ensureLoop();
        else drawFrame(state.animTime);
      }
      return state.intensity;
    }
    state.setIntensity = setIntensity;

    function tick(stamp) {
      state.raf = 0;
      if (!shouldAnimate()) return;
      if (!state.lastStamp) state.lastStamp = stamp;
      var dt = (stamp - state.lastStamp) / 1000;
      state.lastStamp = stamp;
      dt = clamp(dt, 0, 0.1);
      state.animTime += dt * state.speed;

      var frameInterval = 1000 / quality.fps;
      var themeProgress = state.themeFrom ? clamp((performance.now() - state.themeStart) / 620, 0, 1) : 1;
      if (themeProgress >= 1 && state.themeFrom) {
        state.current = state.themeTarget;
        state.themeFrom = null;
      }
      if (themeProgress < 1 || stamp - state.lastDraw >= frameInterval - 0.5) {
        state.lastDraw = stamp;
        drawFrame(state.animTime);
      }
      state.raf = requestAnimationFrame(tick);
    }

    function ensureLoop() {
      if (state.raf && shouldAnimate()) return;
      if (!shouldAnimate()) return;
      state.lastStamp = 0;
      state.lastDraw = 0;
      state.raf = requestAnimationFrame(tick);
    }

    function stopLoop() {
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
      state.lastStamp = 0;
    }

    function refreshAnimationState() {
      if (shouldAnimate()) {
        ensureLoop();
      } else {
        stopLoop();
        drawFrame(state.animTime);
      }
    }

    // Called by scan() after a front-end route change. Quartz's router can keep
    // the host node while resetting its canvas width/height attributes (or
    // replacing the canvas), so the canvas is checked and re-asserted.
    function revalidate() {
      if (state.destroyed || state.contextLost) return;
      var c = state.canvas;
      if (!c || c.parentNode !== host || !c.isConnected) return;
      if (c.width !== state.width || c.height !== state.height) {
        state.width = 0;
        state.height = 0;
        resize();
      }
      if (state.requestedTheme === "auto") updateTheme(readPageTheme(), state.reducedMotion);
      applyCssVariables(state.themeTarget || state.current);
      if (!host.classList.contains("vortex-bg--ready")) host.classList.add("vortex-bg--ready");
      if (shouldAnimate()) {
        if (!state.raf) ensureLoop();
      } else {
        drawFrame(state.animTime);
      }
    }
    state.revalidate = revalidate;

    // ---- Event wiring -----------------------------------------------------

    function onThemeEvent() {
      if (state.requestedTheme === "auto") updateTheme(readPageTheme(), state.reducedMotion);
    }
    function onVisibility() {
      refreshAnimationState();
    }
    function onReducedMotionChange(event) {
      state.reducedMotion = event.matches;
      if (state.reducedMotion) {
        state.themeFrom = null;
        state.current = state.themeTarget;
      }
      refreshAnimationState();
    }
    function onContextLost(event) {
      event.preventDefault();
      state.contextLost = true;
      stopLoop();
      host.classList.add("vortex-bg--lost");
      if (state.resizeTimer) {
        clearTimeout(state.resizeTimer);
        state.resizeTimer = 0;
      }
    }
    function onContextRestored() {
      if (state.destroyed) return;
      state.contextLost = false;
      host.classList.remove("vortex-bg--lost");
      if (!initGL()) {
        host.classList.add("vortex-bg--fallback");
        return;
      }
      state.flowTarget = null;
      state.flowWidth = 0;
      state.flowHeight = 0;
      uploadNoise();
      resize();
      refreshAnimationState();
    }

    canvas.addEventListener("webglcontextlost", onContextLost, false);
    canvas.addEventListener("webglcontextrestored", onContextRestored, false);
    doc.addEventListener("themechange", onThemeEvent);
    doc.addEventListener("visibilitychange", onVisibility);

    var motionQuery = null;
    try {
      motionQuery = global.matchMedia("(prefers-reduced-motion: reduce)");
      if (motionQuery.addEventListener) motionQuery.addEventListener("change", onReducedMotionChange);
      else if (motionQuery.addListener) motionQuery.addListener(onReducedMotionChange);
    } catch (err) {
      motionQuery = null;
    }

    var mutationObserver = null;
    if (typeof MutationObserver !== "undefined") {
      mutationObserver = new MutationObserver(function () {
        if (state.requestedTheme === "auto") updateTheme(readPageTheme(), state.reducedMotion);
      });
      mutationObserver.observe(root, { attributes: true, attributeFilter: ["saved-theme", "data-theme", "class"] });
      if (doc.body) {
        mutationObserver.observe(doc.body, {
          attributes: true,
          attributeFilter: ["saved-theme", "data-theme", "class"],
        });
      }
    }

    var onWindowResize = function () {
      scheduleResize();
    };
    global.addEventListener("resize", onWindowResize, { passive: true });

    var resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(function () {
        scheduleResize();
      });
      resizeObserver.observe(host);
    }

    function destroy() {
      if (state.destroyed) return;
      state.destroyed = true;
      stopLoop();
      if (state.resizeTimer) clearTimeout(state.resizeTimer);
      if (resizeObserver) resizeObserver.disconnect();
      if (mutationObserver) mutationObserver.disconnect();
      global.removeEventListener("resize", onWindowResize);
      doc.removeEventListener("themechange", onThemeEvent);
      doc.removeEventListener("visibilitychange", onVisibility);
      if (motionQuery) {
        if (motionQuery.removeEventListener) motionQuery.removeEventListener("change", onReducedMotionChange);
        else if (motionQuery.removeListener) motionQuery.removeListener(onReducedMotionChange);
      }
      canvas.removeEventListener("webglcontextlost", onContextLost, false);
      canvas.removeEventListener("webglcontextrestored", onContextRestored, false);

      if (state.gl) {
        var gl = state.gl;
        if (state.flowTarget) {
          gl.deleteFramebuffer(state.flowTarget.framebuffer);
          gl.deleteTexture(state.flowTarget.texture);
        }
        if (state.noiseTexture) gl.deleteTexture(state.noiseTexture);
        if (state.quad) gl.deleteBuffer(state.quad);
        if (state.programs) {
          gl.deleteProgram(state.programs.flow);
          gl.deleteProgram(state.programs.lic);
        }
        var lose = gl.getExtension("WEBGL_lose_context");
        if (lose) {
          try {
            lose.loseContext();
          } catch (err) {
            /* ignore */
          }
        }
        state.gl = null;
      }

      delete canvas.__vortexBgManaged;
      host.removeAttribute("data-vortex-bg-mounted");
      host.classList.remove("vortex-bg--ready", "vortex-bg--lost", "vortex-bg--fallback");
      host.removeAttribute("data-vortex-theme-resolved");
      if (hostStyle) {
        hostStyle.removeProperty("--vortex-bg-base");
        hostStyle.removeProperty("--vortex-bg-scrim");
      }
      if (createdCanvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      if (!classWasPresent) host.classList.remove("vortex-bg");
      if (mountedHosts) mountedHosts.delete(host);
      activeInstances.delete(state);
      if (activeInstances.size === 0) {
        root.classList.remove("vortex-bg-page");
        if (rootStyle) {
          rootStyle.removeProperty("--vortex-bg-base");
          rootStyle.removeProperty("--vortex-bg-scrim");
        }
      }
    }
    state.destroy = destroy;

    // ---- Initialise -------------------------------------------------------

    if (!initGL()) {
      host.classList.add("vortex-bg--fallback");
      host.setAttribute("data-vortex-theme-resolved", state.resolvedTheme);
      applyCssVariables(state.current);
      if (mountedHosts) mountedHosts.set(host, state);
      activeInstances.add(state);
      return state;
    }

    uploadNoise();
    resize();
    applyCssVariables(state.current);
    refreshAnimationState();

    if (mountedHosts) mountedHosts.set(host, state);
    activeInstances.add(state);
    return state;
  }

  // -------------------------------------------------------------------------
  // Auto-initialisation and SPA handling
  // -------------------------------------------------------------------------

  var booted = false;

  function scan(root) {
    if (!doc) return;
    var scope = root && root.querySelectorAll ? root : doc;
    var nodes = [];
    if (scope.matches && scope.matches("[data-vortex-bg]")) nodes.push(scope);
    var found = scope.querySelectorAll ? scope.querySelectorAll("[data-vortex-bg]") : [];
    for (var i = 0; i < found.length; i++) nodes.push(found[i]);
    for (var j = 0; j < nodes.length; j++) {
      var node = nodes[j];
      var existing = mountedHosts.get(node);
      if (existing) {
        var intact =
          existing.host === node &&
          !existing.destroyed &&
          existing.canvas &&
          existing.canvas.parentNode === node &&
          existing.canvas.isConnected &&
          existing.canvas.__vortexBgManaged === true;
        if (intact && typeof existing.revalidate === "function") {
          existing.revalidate();
          continue;
        }
        existing.destroy();
      }
      mount(node);
    }
    Array.from(activeInstances).forEach(function (instance) {
      if (!instance.host.isConnected) instance.destroy();
    });
  }

  function boot() {
    if (booted || !doc) return;
    booted = true;
    // Let the document paint before compiling shaders and initialising WebGL.
    // The CSS wash remains visible while the canvas fades in.
    if (typeof global.requestIdleCallback === "function") {
      global.requestIdleCallback(function () {
        scan(doc);
      }, { timeout: 900 });
    } else {
      global.setTimeout(function () {
        scan(doc);
      }, 180);
    }
    doc.addEventListener("nav", function () {
      scan(doc);
    });
    doc.addEventListener("render", function () {
      scan(doc);
    });
  }

  if (doc) {
    if (doc.readyState === "loading") {
      doc.addEventListener("DOMContentLoaded", boot, { once: true });
    } else {
      boot();
    }
  }

  var api = {
    version: VERSION,
    mount: mount,
    scan: scan,
    palettes: PALETTES,
    quality: QUALITY,
  };

  global.VortexBackground = api;
})(typeof window !== "undefined" ? window : globalThis);
