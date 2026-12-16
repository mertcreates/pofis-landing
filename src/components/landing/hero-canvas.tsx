"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { landingContent } from "@/landing-content";

const ART_SRC = "/landing/hero-world.webp";
const DEPTH_SRC = "/landing/hero-depth.webp";
const BOAT_SRC = "/landing/hero-boat.webp";

const BOAT_ASPECT_H = 384 / 512;
const BOAT_WATERLINE_Y = 0.8229;

const TAU = Math.PI * 2;
const SPEED = 1.1;

const wave = (t: number, period: number, phase = 0) => Math.sin((t / period + phase) * TAU);
const breathe = (t: number, period: number, phase = 0) => {
  const u = (t / period + phase) % 1;
  return u < 0.38 ? Math.sin((u / 0.38) * Math.PI * 0.5) : Math.cos(((u - 0.38) / 0.62) * Math.PI * 0.5) ** 2;
};
const pulse = (t: number, period: number, width: number, phase = 0) => {
  const u = (t + phase * period) % period;
  return u < width ? Math.sin((u / width) * Math.PI) ** 2 : 0;
};

interface RigZone {
  zone: [number, number, number, number];
  pivot: [number, number];
  turn?: (t: number) => number;
  swell?: (t: number) => number;
}

// Calibrated to 2000x1333 coordinates of the 3-Pofi Bulut Terası scene (strictly clear of faces/eyes/badges)
const RIG_ZONES: RigZone[] = [
  // Hero Pofi (right terrace): calm lower-body breathing below neck badge
  { zone: [1445, 875, 115, 78], pivot: [1445, 930], swell: (t) => 0.009 * breathe(t, 5.2) },
  // Hero Pofi forehead curl gentle bounce
  { zone: [1452, 466, 48, 36], pivot: [1445, 498], turn: (t) => 2.1 * wave(t, 5.2, 0.15) },
  // Hero Pofi ear tips occasional playful twitch
  { zone: [1322, 486, 46, 46], pivot: [1352, 535], turn: (t) => 2.6 * pulse(t, 7.6, 0.55, 0.25) },
  { zone: [1574, 490, 46, 46], pivot: [1542, 540], turn: (t) => -2.4 * pulse(t, 7.6, 0.55, 0.29) },
  // Hero Pofi fluffy lavender tail lively wag
  { zone: [1635, 845, 72, 86], pivot: [1585, 895], turn: (t) => 3.2 * wave(t, 4.4) + 3.6 * pulse(t, 8.8, 1.3, 0.45) },
  // Potted plant leaves gentle breeze sway
  { zone: [1758, 805, 72, 62], pivot: [1758, 862], turn: (t) => 2.2 * wave(t, 6.0, 0.3) },
  // Terrace wildflowers gentle breeze ripple
  { zone: [860, 960, 120, 85], pivot: [940, 1000], turn: (t) => 1.2 * wave(t, 5.6, 0.1) },
  { zone: [1865, 960, 110, 85], pivot: [1800, 1000], turn: (t) => -1.2 * wave(t, 6.4, 0.5) },
  // Soup Mini Pofi (cloud shelf): forehead curl bounce
  { zone: [424, 750, 24, 20], pivot: [422, 768], turn: (t) => 2.2 * wave(t, 4.6, 0.35) },
  // Soup Mini Pofi raised spoon & paw gentle happy bob
  { zone: [492, 886, 22, 24], pivot: [472, 902], turn: (t) => 3.4 * wave(t, 2.4, 0.1) * (0.45 + 0.55 * pulse(t, 6.5, 3.6, 0.2)) },
  // Soup Mini Pofi tucked left lavender tail wag
  { zone: [324, 916, 24, 34], pivot: [342, 938], turn: (t) => 3.8 * wave(t, 3.6, 0.5) + 2.6 * pulse(t, 7.2, 1.4, 0.65) },
];

// [x, y, radius, blinkPeriod, phaseOffset]
const EYE_SPECS: [number, number, number, number, number][] = [
  [1375, 624, 27, 6.2, 0.0],
  [1512, 624, 27, 6.2, 0.0],
  [407, 829, 13, 5.3, 0.42],
  [478, 826, 13, 5.3, 0.42],
];

const VERTEX_SHADER = `
attribute vec2 p;
varying vec2 v;
void main() {
  v = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 v;
uniform sampler2D art;
uniform sampler2D depth;
uniform sampler2D boat;
uniform vec4 zones[${RIG_ZONES.length}];
uniform vec4 moves[${RIG_ZONES.length}];
uniform vec4 eyes[${EYE_SPECS.length}];
uniform vec4 boatPose;
uniform vec2 cover;
uniform vec2 focus;
uniform vec2 look;
uniform float scroll;
uniform float time;
uniform float night;

float hash(vec2 q) {
  return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453);
}

vec2 rig(vec2 uv) {
  vec2 size = vec2(2000.0, 1333.0);
  vec2 p = uv * size;
  vec2 to = p;

  for (int i = 0; i < ${RIG_ZONES.length}; i++) {
    vec2 q = (p - zones[i].xy) / zones[i].zw;
    float r = dot(q, q);
    if (r < 1.0) {
      vec2 at = p - moves[i].xy;
      float c = cos(moves[i].z);
      float s = sin(moves[i].z);
      at = vec2(c * at.x + s * at.y, c * at.y - s * at.x);
      at /= vec2(1.0 + moves[i].w * 0.35, 1.0 + moves[i].w);
      to += smoothstep(1.0, 0.25, r) * (at + moves[i].xy - p);
    }
  }

  for (int i = 0; i < ${EYE_SPECS.length}; i++) {
    vec2 q = to - eyes[i].xy;
    float y = abs(q.y);
    if (y < eyes[i].z) {
      float openH = eyes[i].z * 0.23;
      float from = y < eyes[i].w
        ? y * openH / eyes[i].w
        : openH + (y - eyes[i].w) * (eyes[i].z - openH) / (eyes[i].z - eyes[i].w);
      to.y += sign(q.y) * (from - y) * (1.0 - smoothstep(0.45, 1.0, abs(q.x) / eyes[i].z));
    }
  }

  return to / size;
}

float steamWisp(vec2 p, vec2 origin, float height, float width, float t) {
  vec2 d = p - origin;
  float rise = -d.y / height;
  if (rise < 0.0 || rise > 1.0) return 0.0;
  float sway = sin(rise * 5.2 - t * 1.9 + origin.x * 0.01) * (width * 0.65 + rise * width);
  float dist = abs(d.x - sway);
  float env = smoothstep(0.0, 0.22, rise) * (1.0 - smoothstep(0.5, 1.0, rise));
  return smoothstep(width + rise * (width * 0.75), 0.0, dist) * env;
}

void main() {
  vec2 uv = vec2(v.x, 1.0 - v.y);
  uv = (uv - 0.5) / 1.035 + 0.5;
  uv = uv * cover + (1.0 - cover) * focus;

  float d = texture2D(depth, uv).r;
  float near = d - 0.35;
  vec2 shift = look * near * 0.0085;
  shift.y += scroll * near * 0.030;
  shift.y += sin(time * 0.55) * smoothstep(0.35, 0.85, d) * 0.0022;
  shift.x += sin(time * 0.19) * (1.0 - d) * 0.0040;

  vec2 worldUv = clamp(uv - shift, 0.001, 0.999);
  vec2 sampleUv = clamp(rig(worldUv), 0.001, 0.999);
  vec3 c = texture2D(art, sampleUv).rgb;

  // Parallax-locked world pixel coordinates (2000x1333)
  vec2 p = worldUv * vec2(2000.0, 1333.0);
  float worldDepth = texture2D(depth, worldUv).r;
  float fgClear = 1.0 - smoothstep(0.66, 0.78, worldDepth);

  // Mid-left sky-pool gentle shimmer & sailing Sailor Pofi boat
  vec2 poolDelta = (p - vec2(495.0, 744.0)) / vec2(325.0, 56.0);
  float poolMask = (1.0 - smoothstep(0.62, 1.0, length(poolDelta))) * (1.0 - smoothstep(0.62, 0.74, worldDepth));

  if (poolMask > 0.002) {
    float rippleWave = sin(p.y * 0.34 - time * 2.1 + sin(p.x * 0.035 + time * 0.65) * 2.2);
    float waterShimmer = smoothstep(0.66, 1.0, rippleWave) * poolMask * 0.055;
    c = mix(c, vec3(0.96, 0.99, 1.0), waterShimmer);

    // Expanding concentric wake ripples beneath the hull
    vec2 wakeD = (p - vec2(boatPose.x, boatPose.y + 2.0)) / vec2(boatPose.z * 0.58, boatPose.z * 0.13);
    float wakeR = length(wakeD);
    float w1 = fract(time * 0.32);
    float w2 = fract(time * 0.32 + 0.5);
    float ring1 = smoothstep(0.18, 0.0, abs(wakeR - (0.52 + w1 * 0.86))) * (1.0 - smoothstep(0.55, 1.0, w1));
    float ring2 = smoothstep(0.18, 0.0, abs(wakeR - (0.52 + w2 * 0.86))) * (1.0 - smoothstep(0.55, 1.0, w2));
    float wake = (ring1 + ring2) * step(0.42, wakeR) * poolMask;
    c = mix(c, vec3(0.97, 0.99, 1.0), clamp(wake * 0.28, 0.0, 0.32));
  }

  // Boat local coordinates pivoted around waterline center
  vec2 bd = p - boatPose.xy;
  float ct = cos(boatPose.w);
  float st = sin(boatPose.w);
  vec2 localBoat = vec2(bd.x * ct + bd.y * st, -bd.x * st + bd.y * ct);
  float boatH = boatPose.z * ${BOAT_ASPECT_H.toFixed(4)};

  // Soft waterline contact cushion
  vec2 contactD = vec2(bd.x / (boatPose.z * 0.38), (bd.y - 2.0) / 5.0);
  float contactMask = (1.0 - smoothstep(0.4, 1.0, length(contactD))) * poolMask;
  c = mix(c, c * vec3(0.76, 0.84, 0.94), contactMask * 0.42);

  // Rippled mirror reflection below hull
  float reflH = boatH * 0.54;
  if (bd.y > -2.0 && bd.y < reflH && poolMask > 0.02) {
    float dyNorm = clamp(bd.y / reflH, 0.0, 1.0);
    float waveX = sin(bd.y * 0.42 - time * 3.0) * (0.012 + 0.026 * dyNorm);
    vec2 reflUv = vec2(localBoat.x / boatPose.z + 0.5 + waveX, ${BOAT_WATERLINE_Y.toFixed(4)} - (bd.y / boatH) * 1.15);
    if (reflUv.x > 0.004 && reflUv.x < 0.996 && reflUv.y > 0.004 && reflUv.y < 0.835) {
      vec4 reflSample = texture2D(boat, reflUv);
      float fade = (1.0 - smoothstep(0.0, 1.0, dyNorm)) * poolMask;
      vec3 reflTint = mix(reflSample.rgb, vec3(0.50, 0.72, 0.90), 0.36);
      c = mix(c, reflTint, reflSample.a * fade * 0.34 * fgClear);
    }
  }

  // Crisp sailing Sailor Pofi origami paper boat sprite
  vec2 boatUv = vec2(localBoat.x / boatPose.z + 0.5, localBoat.y / boatH + ${BOAT_WATERLINE_Y.toFixed(4)});
  if (boatUv.x > 0.002 && boatUv.x < 0.998 && boatUv.y > 0.002 && boatUv.y < 0.998) {
    vec4 boatSample = texture2D(boat, boatUv);
    c = mix(c, boatSample.rgb, boatSample.a * fgClear);
  }

  // Soft teacup & soup bowl rising steam wisps
  float steam = steamWisp(p, vec2(1168.0, 842.0), 135.0, 13.0, time) * 0.25;
  steam += steamWisp(p, vec2(1180.0, 838.0), 115.0, 11.0, time + 1.5) * 0.17;
  steam += steamWisp(p, vec2(502.0, 932.0), 78.0, 8.5, time + 0.8) * 0.24;
  steam += steamWisp(p, vec2(508.0, 928.0), 66.0, 7.5, time + 2.3) * 0.16;
  c = mix(c, vec3(1.0, 0.99, 0.98), clamp(steam, 0.0, 0.34));

  // Cozy sky glints strictly in distant open sky
  vec2 cell = floor(uv * vec2(44.0, 29.0));
  float star = hash(cell);
  vec2 inCell = fract(uv * vec2(44.0, 29.0)) - 0.5;
  float glint = step(0.925, star) * smoothstep(0.14, 0.0, length(inCell))
    * (0.45 + 0.55 * sin(time * (1.2 + star * 2.0) + star * 40.0));
  float skyMask = 1.0 - smoothstep(0.14, 0.32, d);
  c += vec3(1.0, 0.97, 0.90) * glint * skyMask * (0.35 + night * 0.48);

  // Floating gentle sunlit motes across upper atmosphere
  vec2 driftUv = uv + vec2(time * 0.006, -time * 0.004);
  vec2 mCell = floor(driftUv * vec2(18.0, 12.0));
  float mSeed = hash(mCell + 7.3);
  vec2 mLocal = fract(driftUv * vec2(18.0, 12.0)) - 0.5;
  float mote = step(0.89, mSeed) * smoothstep(0.14, 0.0, length(mLocal))
    * (0.35 + 0.65 * sin(time * 1.4 + mSeed * 24.0));
  c = mix(c, vec3(0.99, 0.97, 1.0), mote * (1.0 - smoothstep(0.25, 0.65, d)) * 0.15);

  // Unified moonlit twilight grade for dark theme
  if (night > 0.01) {
    vec3 twilight = c * vec3(0.70, 0.76, 0.92) + vec3(0.015, 0.025, 0.06) * (1.0 - d);
    c = mix(c, twilight, night * 0.88);
  }

  gl_FragColor = vec4(c, 1.0);
}
`;

function createTexture(gl: WebGLRenderingContext, unit: number, img: HTMLImageElement, format: number = gl.RGB) {
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, format, format, gl.UNSIGNED_BYTE, img);
  return tex;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function readIsDark(): boolean {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === "dark") return true;
  if (explicit === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setReducedMotion(true);
    }

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const loc = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = {
      cover: loc("cover"),
      focus: loc("focus"),
      look: loc("look"),
      scroll: loc("scroll"),
      time: loc("time"),
      moves: loc("moves"),
      eyes: loc("eyes"),
      boatPose: loc("boatPose"),
      night: loc("night"),
    };

    gl.uniform1i(loc("art"), 0);
    gl.uniform1i(loc("depth"), 1);
    gl.uniform1i(loc("boat"), 2);
    gl.uniform4fv(loc("zones"), RIG_ZONES.flatMap((z) => z.zone));

    const movesData = new Float32Array(RIG_ZONES.length * 4);
    const eyesData = new Float32Array(EYE_SPECS.length * 4);

    let rafId = 0;
    let running = false;
    let ready = false;
    let disposed = false;
    let isIntersecting = true;
    const textures: (WebGLTexture | null)[] = [];
    let startMs = performance.now();
    let pauseStartedMs = 0;
    let nightVal = readIsDark() ? 1 : 0;
    let targetNight = nightVal;
    const lookState = { x: 0, y: 0, tx: 0, ty: 0 };

    const updateViewport = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      const aspectRatio = w / h / 1.5;
      gl.uniform2f(uniforms.cover, aspectRatio > 1 ? 1 : aspectRatio, aspectRatio > 1 ? 1 / aspectRatio : 1);

      const fallbackImg = canvas.previousElementSibling;
      const [fx, fy] = fallbackImg
        ? getComputedStyle(fallbackImg).objectPosition.split(" ").map((s) => parseFloat(s) / 100)
        : [0.5, 0.6];
      gl.uniform2f(uniforms.focus, Number.isFinite(fx) ? fx : 0.5, Number.isFinite(fy) ? fy : 0.6);
    };

    const drawFrame = (now: number, staticTime = false, snapNight = false) => {
      if (staticTime) {
        lookState.x = 0;
        lookState.y = 0;
        nightVal = targetNight;
      } else {
        lookState.x += (lookState.tx - lookState.x) * 0.06;
        lookState.y += (lookState.ty - lookState.y) * 0.06;
        nightVal = snapNight ? targetNight : nightVal + (targetNight - nightVal) * 0.08;
      }

      const rect = canvas.getBoundingClientRect();
      const scrollRatio = !staticTime && rect.height > 0 ? Math.max(0, -rect.top / rect.height) : 0;
      const t = staticTime ? 0 : ((now - startMs) / 1000) * SPEED;

      gl.uniform2f(uniforms.look, lookState.x, lookState.y);
      gl.uniform1f(uniforms.scroll, scrollRatio);
      gl.uniform1f(uniforms.time, t);
      gl.uniform1f(uniforms.night, nightVal);

      RIG_ZONES.forEach((zone, idx) => {
        const offset = idx * 4;
        movesData[offset] = zone.pivot[0];
        movesData[offset + 1] = zone.pivot[1];
        movesData[offset + 2] = staticTime ? 0 : ((zone.turn?.(t) ?? 0) * Math.PI) / 180;
        movesData[offset + 3] = staticTime ? 0 : (zone.swell?.(t) ?? 0);
      });

      EYE_SPECS.forEach(([ex, ey, radius, period, phase], idx) => {
        const offset = idx * 4;
        const openH = radius * 0.23;
        const blink = staticTime ? 0 : pulse(t, period, 0.24, phase);
        eyesData[offset] = ex;
        eyesData[offset + 1] = ey;
        eyesData[offset + 2] = radius;
        eyesData[offset + 3] = openH * (1 - 0.85 * blink);
      });

      // Sailor Pofi origami boat lazy breeze cruise across open sunlit center-right stretch of sky-pool
      const boatDepthPhase = Math.sin(t * 0.44 + 0.4);
      const boatX = 612 + Math.sin(t * 0.22) * 66 + Math.sin(t * 0.09) * 10;
      const boatY = 744 + boatDepthPhase * 9 + Math.sin(t * 1.55) * 2.8;
      const boatScale = 172 * (1 + 0.055 * boatDepthPhase);
      const boatTilt = staticTime ? 0 : Math.sin(t * 1.25) * 0.048 + Math.cos(t * 0.22) * 0.03;

      gl.uniform4f(uniforms.boatPose, boatX, boatY, boatScale, boatTilt);
      gl.uniform4fv(uniforms.moves, movesData);
      gl.uniform4fv(uniforms.eyes, eyesData);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const tick = (now: number) => {
      drawFrame(now);
      if (running) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const syncRunning = () => {
      if (!ready || prefersReduced) return;
      const shouldRun = isIntersecting && !document.hidden && !pausedRef.current;
      if (shouldRun === running) return;
      running = shouldRun;
      if (running) {
        if (pauseStartedMs) {
          startMs += performance.now() - pauseStartedMs;
          pauseStartedMs = 0;
        }
        rafId = requestAnimationFrame(tick);
      } else {
        pauseStartedMs = performance.now();
        cancelAnimationFrame(rafId);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      isIntersecting = entry.isIntersecting;
      syncRunning();
    });
    io.observe(canvas);

    const onVisibility = () => syncRunning();
    const onPointerMove = (e: PointerEvent) => {
      if (!prefersReduced && e.pointerType === "mouse") {
        lookState.tx = e.clientX / window.innerWidth - 0.5;
        lookState.ty = e.clientY / window.innerHeight - 0.5;
      }
    };

    const onThemeChange = () => {
      if (disposed) return;
      targetNight = readIsDark() ? 1 : 0;
      if (!running && ready) drawFrame(pauseStartedMs || performance.now(), prefersReduced, true);
    };
    const themeObserver = new MutationObserver(onThemeChange);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const darkMedia = window.matchMedia("(prefers-color-scheme: dark)");
    darkMedia.addEventListener("change", onThemeChange);

    const onManualToggle = () => {
      pausedRef.current = !pausedRef.current;
      syncRunning();
    };
    canvas.addEventListener("pofis:toggle-canvas", onManualToggle);

    document.addEventListener("visibilitychange", onVisibility);
    if (!prefersReduced) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }
    const onResize = () => {
      updateViewport();
      if (prefersReduced && ready) drawFrame(startMs, true);
    };
    window.addEventListener("resize", onResize);

    Promise.all([loadImage(ART_SRC), loadImage(DEPTH_SRC), loadImage(BOAT_SRC)])
      .then(([artImg, depthImg, boatImg]) => {
        if (disposed) return;
        textures.push(
          createTexture(gl, 0, artImg, gl.RGB),
          createTexture(gl, 1, depthImg, gl.RGB),
          createTexture(gl, 2, boatImg, gl.RGBA),
        );
        updateViewport();
        startMs = performance.now();
        ready = true;
        canvas.dataset.on = "true";
        drawFrame(startMs, prefersReduced);
        syncRunning();
      })
      .catch(() => {
        // Fallback img remains visible smoothly
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      themeObserver.disconnect();
      darkMedia.removeEventListener("change", onThemeChange);
      canvas.removeEventListener("pofis:toggle-canvas", onManualToggle);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      for (const tex of textures) {
        if (tex) gl.deleteTexture(tex);
      }
      gl.deleteBuffer(quad);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, []);

  function togglePlayback() {
    setPaused((prev) => !prev);
    canvasRef.current?.dispatchEvent(new Event("pofis:toggle-canvas"));
  }

  return (
    <div className="hero-canvas">
      <img
        className="hero-canvas-art"
        src={ART_SRC}
        width={2000}
        height={1333}
        alt={landingContent.heroCanvas.alt}
        fetchPriority="high"
      />
      <canvas ref={canvasRef} className="hero-canvas-motion" aria-hidden="true" />
      <span className="hero-canvas-end" data-canvas-end="true" aria-hidden="true" />
      <a className="hero-meet-pill" href="#tanis">
        <span>{landingContent.heroCanvas.meetLabel}</span>
        <span aria-hidden="true">↓</span>
      </a>
      {!reducedMotion && (
        <button
          type="button"
          className="hero-motion-toggle"
          onClick={togglePlayback}
          aria-pressed={paused}
          aria-label={paused ? landingContent.heroCanvas.playLabel : landingContent.heroCanvas.pauseLabel}
          title={paused ? landingContent.heroCanvas.playLabel : landingContent.heroCanvas.pauseLabel}
        >
          {paused ? <Play size={14} strokeWidth={2} aria-hidden="true" /> : <Pause size={14} strokeWidth={2} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
