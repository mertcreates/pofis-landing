"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { landingContent } from "@/landing-content";

const ART_SRC = "/landing/hero-world.webp";
const ART_SRC_MOBILE = "/landing/hero-world-1400.webp";
const ART_NIGHT_SRC = "/landing/hero-world-night.webp";
const ART_NIGHT_SRC_MOBILE = "/landing/hero-world-night-1400.webp";
const DEPTH_SRC = "/landing/hero-depth.webp";
const BOAT_SRC = "/landing/hero-boat.webp";
const GULL_SRC = "/landing/hero-gull.webp";
const BLINK_PATCH_SRC = "/landing/hero-blink-patch.webp";
const BLINK_PATCH_NIGHT_SRC = "/landing/hero-blink-patch-night.webp";

const ART_W = 2400;
const ART_H = 1029;
const ART_ASPECT = ART_W / ART_H;

const BOAT_ASPECT_H = 320 / 640;
const BOAT_WATERLINE_Y = 0.9019;
const GULL_ASPECT_H = 256 / 512;

const TAU = Math.PI * 2;
const SPEED = 1.0;

const wave = (t: number, period: number, phase = 0) => Math.sin((t / period + phase) * TAU);
const breathe = (t: number, period: number, phase = 0) => {
  const u = (t / period + phase) % 1;
  return u < 0.38 ? Math.sin((u / 0.38) * Math.PI * 0.5) : Math.cos(((u - 0.38) / 0.62) * Math.PI * 0.5) ** 2;
};
const pulse = (t: number, period: number, width: number, phase = 0) => {
  const u = (t + phase * period) % period;
  return u < width ? Math.sin((u / width) * Math.PI) ** 2 : 0;
};
const easeCubic = (v: number) => {
  const x = Math.max(0, Math.min(1, v));
  return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
};
// Natural 300ms blink envelope (100ms close, 45ms hold, 155ms open)
const blinkEnvelope = (elapsed: number) => {
  if (elapsed < 0 || elapsed >= 0.3) return 0;
  if (elapsed < 0.1) return easeCubic(elapsed / 0.1);
  if (elapsed < 0.145) return 1;
  return 1 - easeCubic((elapsed - 0.145) / 0.155);
};
const randRange = (min: number, max: number) => min + Math.random() * (max - min);

interface RigZone {
  zone: [number, number, number, number];
  pivot: [number, number];
  turn?: (t: number) => number;
  swell?: (t: number) => number;
}

interface FerryTrip {
  dir: 1 | -1;
  x: number;
  y: number;
  width: number;
  speed: number;
  waitUntil: number;
}

interface GullFlight {
  dir: 1 | -1;
  x: number;
  baseY: number;
  slopeY: number;
  width: number;
  speed: number;
  phase: number;
  flapCycle: number;
  waitUntil: number;
}

// Calibrated to 2400x1029 (21:9) coordinates — strictly Pofi organic motion (zero distortion on straight office lines)
const RIG_ZONES: RigZone[] = [
  // Hero Pofi calm lower-body breathing below badge
  { zone: [1470, 730, 155, 72], pivot: [1470, 785], swell: (t) => 0.01 * breathe(t, 5.2) },
  // Hero Pofi forehead curl gentle bounce
  { zone: [1470, 265, 72, 65], pivot: [1465, 322], turn: (t) => 2.1 * wave(t, 5.4, 0.15) },
  // Hero Pofi ear tips occasional playful twitch
  { zone: [1325, 295, 65, 68], pivot: [1365, 360], turn: (t) => 2.4 * pulse(t, 8.2, 0.55, 0.25) },
  { zone: [1610, 308, 65, 68], pivot: [1570, 370], turn: (t) => -2.2 * pulse(t, 8.2, 0.55, 0.29) },
  // Hero Pofi fluffy lavender tail gentle wag
  { zone: [1265, 680, 82, 102], pivot: [1335, 722], turn: (t) => 2.8 * wave(t, 4.8) + 3.2 * pulse(t, 9.2, 1.4, 0.45) },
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
uniform sampler2D artNight;
uniform sampler2D depth;
uniform sampler2D boat;
uniform sampler2D gull;
uniform sampler2D blinkPatch;
uniform sampler2D blinkPatchNight;
uniform vec4 zones[${RIG_ZONES.length}];
uniform vec4 moves[${RIG_ZONES.length}];
uniform vec4 boatPose;
uniform vec4 gull1Pose;
uniform vec4 gull2Pose;
uniform vec2 cover;
uniform vec2 focus;
uniform vec2 look;
uniform float time;
uniform float blink;
uniform float night;

float hash(vec2 q) {
  return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453);
}

vec3 sampleScene(vec2 uv) {
  vec3 dayCol = texture2D(art, uv).rgb;
  if (night <= 0.002) return dayCol;
  vec3 nightCol = texture2D(artNight, uv).rgb;
  if (night >= 0.998) return nightCol;
  return mix(dayCol, nightCol, night);
}

vec2 rig(vec2 uv) {
  vec2 size = vec2(${ART_W.toFixed(1)}, ${ART_H.toFixed(1)});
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

  return to / size;
}

// Smooth PofiIdle-style eyelid close against clean day/night matte-gouache fur patch + curved closed-eye arc
vec3 applyEyeBlink(vec3 col, vec2 p, vec2 center, float b) {
  vec2 rel = p - center;
  float maskDist = length(rel / vec2(38.0, 46.0));
  if (maskDist >= 1.0) return col;

  float patchMask = 1.0 - smoothstep(0.76, 1.0, maskDist);
  vec2 patchUv = clamp((p - vec2(1320.0, 375.0)) / vec2(285.0, 120.0), 0.002, 0.998);
  vec3 furDay = texture2D(blinkPatch, patchUv).rgb;
  vec3 furCol = night <= 0.002 ? furDay : mix(furDay, texture2D(blinkPatchNight, patchUv).rgb, night);
  vec3 outCol = mix(col, furCol, patchMask);

  float openness = max(0.025, 1.0 - b);
  float fullyClosed = clamp((b - 0.86) / 0.14, 0.0, 1.0);

  vec2 unsquashed = vec2(rel.x, rel.y / openness);
  float lidDist = length(unsquashed / vec2(28.0, 34.0));
  if (lidDist < 1.0 && fullyClosed < 0.999) {
    float lidMask = (1.0 - smoothstep(0.90, 1.0, lidDist)) * (1.0 - fullyClosed);
    vec2 eyeUv = clamp((center + unsquashed) / vec2(${ART_W.toFixed(1)}, ${ART_H.toFixed(1)}), 0.001, 0.999);
    outCol = mix(outCol, sampleScene(eyeUv), lidMask);
  }

  if (fullyClosed > 0.001) {
    float halfW = 20.5;
    float cx = clamp(rel.x, -halfW, halfW);
    float nx = cx / halfW;
    float cy = 4.0 - 8.8 * (1.0 - nx * nx);
    float dist;
    if (abs(rel.x) <= halfW) {
      float slope = (17.6 * cx) / (halfW * halfW);
      dist = abs(rel.y - cy) / sqrt(1.0 + slope * slope);
    } else {
      dist = length(rel - vec2(cx, cy));
    }
    float arcAlpha = (1.0 - smoothstep(2.3, 3.3, dist)) * fullyClosed;
    outCol = mix(outCol, vec3(0.290, 0.212, 0.243), arcAlpha);
  }

  return outCol;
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

// Signed pose.z sets horizontal flight direction (+ = right, - = left; 0 = resting off-screen)
vec4 sampleGull(vec2 p, vec4 pose) {
  float w = abs(pose.z);
  if (w < 1.0) return vec4(0.0);
  float dir = pose.z < 0.0 ? -1.0 : 1.0;
  vec2 d = p - pose.xy;
  float h = w * ${GULL_ASPECT_H.toFixed(4)};
  float tilt = -pose.w * 0.35 * dir;
  float ct = cos(tilt);
  float st = sin(tilt);
  vec2 rd = vec2(d.x * ct + d.y * st, -d.x * st + d.y * ct);
  float u = (rd.x * dir) / w + 0.5;
  if (u <= 0.005 || u >= 0.995) return vec4(0.0);
  float span = abs(u - 0.5) * 2.0;
  float wingBend = smoothstep(0.24, 0.96, span);
  float flapOffset = pose.w * wingBend * wingBend;
  float vCoord = (rd.y / h) + 0.48 + flapOffset;
  if (vCoord <= 0.005 || vCoord >= 0.995) return vec4(0.0);
  return texture2D(gull, vec2(u, vCoord));
}

void main() {
  vec2 uv = vec2(v.x, 1.0 - v.y);
  uv = uv * cover + (1.0 - cover) * focus;

  // Clean zero-warp cinemagraph coordinates (laser-straight office architecture; .g = pixel-exact occlusion mask)
  vec2 worldUv = clamp(uv, 0.001, 0.999);
  vec2 p = worldUv * vec2(${ART_W.toFixed(1)}, ${ART_H.toFixed(1)});
  float worldDepth = texture2D(depth, worldUv).g;

  // Bosphorus water zone (depth ~0.38, strictly behind window frame/desk/plant/laptop/Pofi)
  float waterMask = smoothstep(0.29, 0.34, worldDepth) * (1.0 - smoothstep(0.43, 0.50, worldDepth));
  waterMask *= smoothstep(366.0, 380.0, p.y) * (1.0 - smoothstep(568.0, 592.0, p.y));

  float waveA = sin(p.y * 0.28 - time * 1.35 + sin(p.x * 0.015 + time * 0.32) * 1.9);
  float waveB = sin(p.y * 0.15 + p.x * 0.010 - time * 0.78);

  vec2 sampleUv = clamp(rig(worldUv), 0.001, 0.999);
  if (waterMask > 0.005) {
    float rippleX = (waveA * 0.00048 + waveB * 0.00028) * waterMask;
    float rippleY = (waveB * 0.00022) * waterMask;
    sampleUv = clamp(sampleUv + vec2(rippleX, rippleY), 0.001, 0.999);
  }
  vec3 c = sampleScene(sampleUv);

  // Natural PofiIdle-style eyelid blink (zero distortion when open, lamplit-matched at night)
  if (blink > 0.001 && p.x > 1320.0 && p.x < 1605.0 && p.y > 375.0 && p.y < 495.0) {
    c = applyEyeBlink(c, p, vec2(1390.5, 431.0), blink);
    c = applyEyeBlink(c, p, vec2(1541.0, 439.0), blink);
  }

  // Gentle Bosphorus sunlit yakamoz (day) & golden sunset shimmer (night)
  if (waterMask > 0.005) {
    float glintWave = smoothstep(0.66, 1.0, waveA * 0.65 + waveB * 0.35);
    float sunBand = 0.55 + 0.45 * (1.0 - smoothstep(220.0, 1280.0, p.x));
    vec3 shimmerCol = mix(vec3(1.0, 0.985, 0.92), vec3(1.0, 0.78, 0.48), night);
    c = mix(c, shimmerCol, glintWave * waterMask * sunBand * mix(0.11, 0.13, night));

    vec2 wCell = floor(vec2(p.x * 0.075, p.y * 0.19));
    float wSeed = hash(wCell);
    float wSpark = step(0.935, wSeed) * (0.45 + 0.55 * sin(time * (1.8 + wSeed * 2.2) + wSeed * 37.0));
    c = mix(c, shimmerCol, wSpark * waterMask * sunBand * mix(0.14, 0.16, night));
  }

  // Calmly gliding Bosphorus seagulls — warmly twilight-tinted in dark mode
  float gullClear = 1.0 - smoothstep(0.55, 0.63, worldDepth);
  if (gullClear > 0.01 && p.y < 360.0) {
    vec4 g2 = sampleGull(p, gull2Pose);
    if (g2.a > 0.004) {
      vec3 g2Day = mix(g2.rgb, vec3(0.84, 0.90, 0.98), 0.22);
      vec3 g2Night = g2.rgb * vec3(0.62, 0.55, 0.76) + vec3(0.08, 0.05, 0.09);
      c = mix(c, mix(g2Day, g2Night, night), g2.a * 0.88 * gullClear);
    }
    vec4 g1 = sampleGull(p, gull1Pose);
    if (g1.a > 0.004) {
      vec3 g1Day = mix(g1.rgb, vec3(0.90, 0.94, 0.99), 0.08);
      vec3 g1Night = g1.rgb * vec3(0.72, 0.62, 0.80) + vec3(0.07, 0.04, 0.06);
      c = mix(c, mix(g1Day, g1Night, night), g1.a * gullClear);
    }
  }

  // Classic Bosphorus ferry gliding calmly across the wide panoramic strait (twilight-graded at night)
  float ferryW = abs(boatPose.z);
  if (ferryW > 1.0) {
    float ferryDir = boatPose.z < 0.0 ? -1.0 : 1.0;
    float ferryClear = 1.0 - smoothstep(0.45, 0.55, worldDepth);
    vec2 bd = p - boatPose.xy;
    float ct = cos(boatPose.w);
    float st = sin(boatPose.w);
    vec2 localBoat = vec2(bd.x * ct + bd.y * st, -bd.x * st + bd.y * ct);
    float boatH = ferryW * ${BOAT_ASPECT_H.toFixed(4)};

    if (waterMask > 0.005) {
      float wakeX = (-bd.x * ferryDir - ferryW * 0.28) / (ferryW * 1.15);
      if (wakeX > 0.0 && wakeX < 1.0) {
        float spread = 3.5 + wakeX * 12.0;
        float wakeY = abs(bd.y - 1.8 + sin(wakeX * 9.0 - time * 2.2) * 1.4) / spread;
        float wakeRibbon = (1.0 - smoothstep(0.2, 1.0, wakeY)) * (1.0 - smoothstep(0.2, 1.0, wakeX)) * smoothstep(0.0, 0.12, wakeX);
        vec3 wakeCol = mix(vec3(0.96, 0.985, 1.0), vec3(0.96, 0.78, 0.62), night);
        c = mix(c, wakeCol, wakeRibbon * mix(0.34, 0.24, night) * waterMask * ferryClear);
      }

      vec2 contactD = vec2(bd.x / (ferryW * 0.45), (bd.y - 1.4) / 3.8);
      float contactMask = (1.0 - smoothstep(0.35, 1.0, length(contactD))) * waterMask;
      c = mix(c, c * vec3(0.72, 0.80, 0.88), contactMask * 0.42 * ferryClear);

      float reflH = boatH * 0.42;
      if (bd.y > -1.0 && bd.y < reflH) {
        float dyNorm = clamp(bd.y / reflH, 0.0, 1.0);
        float reflWave = sin(bd.y * 0.52 - time * 2.6) * (0.010 + 0.022 * dyNorm);
        vec2 reflUv = vec2((localBoat.x * ferryDir) / ferryW + 0.5 + reflWave, ${BOAT_WATERLINE_Y.toFixed(4)} - (bd.y / boatH) * 1.05);
        if (reflUv.x > 0.005 && reflUv.x < 0.995 && reflUv.y > 0.005 && reflUv.y < 0.90) {
          vec4 reflSample = texture2D(boat, reflUv);
          float fade = (1.0 - smoothstep(0.0, 1.0, dyNorm)) * waterMask;
          vec3 reflWater = mix(vec3(0.40, 0.68, 0.84), vec3(0.26, 0.22, 0.44), night);
          vec3 reflTint = mix(reflSample.rgb, reflWater, 0.44);
          c = mix(c, reflTint, reflSample.a * fade * 0.30 * ferryClear);
        }
      }
    }

    vec2 boatUv = vec2((localBoat.x * ferryDir) / ferryW + 0.5, localBoat.y / boatH + ${BOAT_WATERLINE_Y.toFixed(4)});
    if (boatUv.x > 0.004 && boatUv.x < 0.996 && boatUv.y > 0.004 && boatUv.y < 0.996 && ferryClear > 0.01) {
      vec4 boatSample = texture2D(boat, boatUv);
      vec3 ferryDay = mix(boatSample.rgb, vec3(0.95, 0.93, 0.88), 0.08);
      vec3 ferryNight = boatSample.rgb * vec3(0.72, 0.64, 0.78) + vec3(0.11, 0.06, 0.04);
      c = mix(c, mix(ferryDay, ferryNight, night), boatSample.a * ferryClear);
    }

    vec2 funnelPos = boatPose.xy + vec2(ferryW * 0.04 * ferryDir, -boatH * 0.68);
    float ferrySmoke = steamWisp(p, funnelPos, 40.0, 6.0, time * 0.85) * 0.16 * ferryClear;
    c = mix(c, mix(vec3(0.98, 0.97, 0.95), vec3(0.82, 0.72, 0.82), night), ferrySmoke);
  }

  // Rising soft living steam wisps curling upward from the hot Turkish tea glass (1048, 620)
  float steam = steamWisp(p, vec2(1045.0, 620.0), 124.0, 9.5, time * 0.92) * 0.34;
  steam += steamWisp(p, vec2(1053.0, 616.0), 104.0, 8.0, time * 0.86 + 1.8) * 0.25;
  steam += steamWisp(p, vec2(1049.0, 618.0), 86.0, 6.5, time * 1.05 + 3.4) * 0.18;
  vec3 steamCol = mix(vec3(1.0, 0.99, 0.96), vec3(1.0, 0.90, 0.74), night);
  c = mix(c, steamCol, clamp(steam, 0.0, mix(0.44, 0.32, night)));

  // Subtle sunlit morning motes (day) & warm lamplit dust motes (night)
  vec2 driftUv = uv + vec2(time * 0.005, -time * 0.003);
  vec2 mCell = floor(driftUv * vec2(24.0, 12.0));
  float mSeed = hash(mCell + 7.3);
  vec2 mLocal = fract(driftUv * vec2(24.0, 12.0)) - 0.5;
  float mote = step(0.90, mSeed) * smoothstep(0.14, 0.0, length(mLocal))
    * (0.35 + 0.65 * sin(time * 1.2 + mSeed * 24.0));
  c = mix(c, mix(vec3(1.0, 0.97, 0.90), vec3(1.0, 0.86, 0.62), night), mote * 0.14);

  // Delicate twinkling stars in the upper twilight sky when dark theme is active
  if (night > 0.05) {
    float openSky = 1.0 - smoothstep(0.14, 0.21, worldDepth);
    vec2 cell = floor(uv * vec2(54.0, 24.0));
    float star = hash(cell);
    vec2 inCell = fract(uv * vec2(54.0, 24.0)) - 0.5;
    float glint = step(0.94, star) * smoothstep(0.14, 0.0, length(inCell))
      * (0.45 + 0.55 * sin(time * (1.2 + star * 2.0) + star * 40.0));
    c += vec3(1.0, 0.94, 0.82) * glint * openSky * night * 0.45;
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

function isSoftwareWebGL(gl: WebGLRenderingContext): boolean {
  const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
  if (!debugInfo) return false;
  const renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? "");
  return /swiftshader|llvmpipe|software|microsoft basic render/i.test(renderer);
}

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [loadNightImg, setLoadNightImg] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    const syncNightImg = () => {
      if (readIsDark()) setLoadNightImg(true);
    };
    syncNightImg();
    const observer = new MutationObserver(syncNightImg);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", syncNightImg);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", syncNightImg);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setReducedMotion(true);
      return;
    }

    let cancelled = false;
    let cleanupWebGL: (() => void) | null = null;
    let idleHandle: number | null = null;
    let timerHandle: ReturnType<typeof setTimeout> | null = null;

    const startWebGL = () => {
      if (cancelled) return;

      const gl = canvas.getContext("webgl", {
        antialias: false,
        alpha: false,
        failIfMajorPerformanceCaveat: true,
        powerPreference: "low-power",
      });
      if (!gl || isSoftwareWebGL(gl)) return;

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
        time: loc("time"),
        blink: loc("blink"),
        moves: loc("moves"),
        boatPose: loc("boatPose"),
        gull1Pose: loc("gull1Pose"),
        gull2Pose: loc("gull2Pose"),
        night: loc("night"),
      };

      gl.uniform1i(loc("art"), 0);
      gl.uniform1i(loc("depth"), 1);
      gl.uniform1i(loc("boat"), 2);
      gl.uniform1i(loc("gull"), 3);
      gl.uniform1i(loc("blinkPatch"), 4);
      gl.uniform1i(loc("artNight"), 5);
      gl.uniform1i(loc("blinkPatchNight"), 6);
      gl.uniform4fv(loc("zones"), RIG_ZONES.flatMap((z) => z.zone));

      const movesData = new Float32Array(RIG_ZONES.length * 4);

      let rafId = 0;
      let running = false;
      let ready = false;
      let disposed = false;
      let isIntersecting = true;
      let lastDrawMs = 0;
      const isCompactViewport = () => window.innerWidth <= 768;
      const textures: (WebGLTexture | null)[] = [];
      let startMs = performance.now();
      let pauseStartedMs = 0;
      let prevT = 0;
      const initialDark = readIsDark();
      let nightVal = initialDark ? 1 : 0;
      let targetNight = nightVal;
      let dayLoaded = !initialDark;
      let nightLoaded = initialDark;
      let dayLoading = false;
      let nightLoading = false;
      const lookState = { x: 0, y: 0, tx: 0, ty: 0 };

      // Organic non-uniform blink schedule (3.2s–7.8s apart, with occasional natural double-blink)
      const blinkState = {
        nextAt: randRange(2.6, 5.0),
        pendingDouble: false,
      };
      const sampleOrganicBlink = (t: number) => {
        const elapsed = t - blinkState.nextAt;
        if (elapsed < 0) return 0;
        if (elapsed < 0.3) return blinkEnvelope(elapsed);
        if (blinkState.pendingDouble) {
          blinkState.pendingDouble = false;
          blinkState.nextAt = t + randRange(3.4, 7.8);
        } else if (Math.random() < 0.18) {
          blinkState.pendingDouble = true;
          blinkState.nextAt = t + randRange(0.18, 0.32);
        } else {
          blinkState.nextAt = t + randRange(3.2, 7.8);
        }
        return 0;
      };

      // Two-way Bosphorus ferry with natural off-screen pauses across the wide 21:9 strait
      const ferry: FerryTrip = {
        dir: 1,
        x: 840,
        y: 444,
        width: 158,
        speed: 22,
        waitUntil: 0,
      };

      const advanceFerry = (t: number, dt: number, staticTime: boolean): [number, number, number, number] => {
        if (staticTime) return [840, 444, 158, 0];
        if (t < ferry.waitUntil) return [-999, 444, 0, 0];
        ferry.x += ferry.dir * ferry.speed * dt;
        const done = (ferry.dir === 1 && ferry.x > 1440) || (ferry.dir === -1 && ferry.x < -120);
        if (done) {
          ferry.waitUntil = t + randRange(6.5, 14.0);
          ferry.dir = Math.random() < 0.55 ? (ferry.dir === 1 ? -1 : 1) : ferry.dir;
          ferry.x = ferry.dir === 1 ? -110 : 1420;
          ferry.y = randRange(430, 452);
          ferry.width = 142 + ((ferry.y - 430) / 22) * 22;
          ferry.speed = randRange(18, 25);
          return [-999, ferry.y, 0, 0];
        }
        const bobY = ferry.y + Math.sin(t * 1.15) * 1.2;
        const tilt = Math.sin(t * 0.95) * 0.014;
        return [ferry.x, bobY, ferry.width * ferry.dir, tilt];
      };

      // Two organic soaring seagulls across the full 21:9 sky
      const makeGull = (initialX: number, initialDir: 1 | -1, baseY: number, width: number, speed: number): GullFlight => ({
        dir: initialDir,
        x: initialX,
        baseY,
        slopeY: randRange(-0.022, 0.022),
        width,
        speed,
        phase: Math.random() * 10,
        flapCycle: randRange(7.5, 11.5),
        waitUntil: 0,
      });

      const gulls: [GullFlight, GullFlight] = [
        makeGull(820, 1, 175, 92, 42),
        makeGull(1420, -1, 134, 62, 30),
      ];

      const advanceGull = (g: GullFlight, t: number, dt: number, staticTime: boolean): [number, number, number, number] => {
        if (staticTime) return [g.x, g.baseY, g.width * g.dir, 0.015];
        if (t < g.waitUntil) return [-999, g.baseY, 0, 0];
        g.x += g.dir * g.speed * dt;
        const done = (g.dir === 1 && g.x > 2520) || (g.dir === -1 && g.x < -120);
        if (done) {
          g.waitUntil = t + randRange(4.5, 12.5);
          g.dir = Math.random() < 0.5 ? 1 : -1;
          g.x = g.dir === 1 ? -110 : 2510;
          g.baseY = randRange(118, 224);
          g.slopeY = randRange(-0.024, 0.024);
          g.width = randRange(58, 96);
          g.speed = 26 + ((g.width - 58) / 38) * 18;
          g.flapCycle = randRange(7.0, 11.5);
          g.phase = Math.random() * 10;
          return [-999, g.baseY, 0, 0];
        }
        const flapBurst = pulse(t + g.phase, g.flapCycle, 2.7, 0.2);
        const flap = Math.sin(t * 3.1 + g.phase) * 0.088 * flapBurst + Math.sin(t * 0.75 + g.phase) * 0.014;
        const thermalY = g.baseY + (g.x - 1200) * g.slopeY + Math.sin(t * 0.42 + g.phase) * 9 - flap * 22;
        return [g.x, thermalY, g.width * g.dir, flap];
      };

      const updateViewport = () => {
        const maxDpr = isCompactViewport() ? 1.25 : 1.75;
        const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);

        const aspectRatio = w / h / ART_ASPECT;
        gl.uniform2f(uniforms.cover, aspectRatio > 1 ? 1 : aspectRatio, aspectRatio > 1 ? 1 / aspectRatio : 1);

        const fallbackImg = canvas.parentElement?.querySelector(".hero-canvas-art");
        const [fx, fy] = fallbackImg
          ? getComputedStyle(fallbackImg).objectPosition.split(" ").map((s) => parseFloat(s) / 100)
          : [0.5, 0.42];
        gl.uniform2f(uniforms.focus, Number.isFinite(fx) ? fx : 0.5, Number.isFinite(fy) ? fy : 0.42);
      };

      const drawFrame = (now: number, staticTime = false, snapNight = false) => {
        const effectiveTarget = targetNight > 0.5
          ? (nightLoaded ? 1 : 0)
          : (dayLoaded ? 0 : 1);

        if (staticTime) {
          lookState.x = 0;
          lookState.y = 0;
          nightVal = effectiveTarget;
        } else {
          lookState.x += (lookState.tx - lookState.x) * 0.06;
          lookState.y += (lookState.ty - lookState.y) * 0.06;
          nightVal = snapNight ? effectiveTarget : nightVal + (effectiveTarget - nightVal) * 0.08;
        }

        const t = staticTime ? 0 : ((now - startMs) / 1000) * SPEED;
        const dt = staticTime ? 0 : Math.min(0.08, Math.max(0, t - prevT));
        prevT = t;

        gl.uniform2f(uniforms.look, lookState.x, lookState.y);
        gl.uniform1f(uniforms.time, t);
        gl.uniform1f(uniforms.blink, staticTime ? 0 : sampleOrganicBlink(t));
        gl.uniform1f(uniforms.night, nightVal);

        RIG_ZONES.forEach((zone, idx) => {
          const offset = idx * 4;
          movesData[offset] = zone.pivot[0];
          movesData[offset + 1] = zone.pivot[1];
          movesData[offset + 2] = staticTime ? 0 : ((zone.turn?.(t) ?? 0) * Math.PI) / 180;
          movesData[offset + 3] = staticTime ? 0 : (zone.swell?.(t) ?? 0);
        });

        const [bx, by, bw, bt] = advanceFerry(t, dt, staticTime);
        const [g1x, g1y, g1w, g1f] = advanceGull(gulls[0], t, dt, staticTime);
        const [g2x, g2y, g2w, g2f] = advanceGull(gulls[1], t, dt, staticTime);

        gl.uniform4f(uniforms.boatPose, bx, by, bw, bt);
        gl.uniform4f(uniforms.gull1Pose, g1x, g1y, g1w, g1f);
        gl.uniform4f(uniforms.gull2Pose, g2x, g2y, g2w, g2f);
        gl.uniform4fv(uniforms.moves, movesData);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };

      const tick = (now: number) => {
        const minInterval = isCompactViewport() ? 32 : 0;
        if (!minInterval || now - lastDrawMs >= minInterval) {
          lastDrawMs = now;
          drawFrame(now);
        }
        if (running) {
          rafId = requestAnimationFrame(tick);
        }
      };

      const syncRunning = () => {
        if (!ready) return;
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

      const ensureOppositeThemeTextures = (wantDark: boolean) => {
        const useMobileArt = isCompactViewport();
        if (wantDark && !nightLoaded && !nightLoading) {
          nightLoading = true;
          Promise.all([
            loadImage(useMobileArt ? ART_NIGHT_SRC_MOBILE : ART_NIGHT_SRC),
            loadImage(BLINK_PATCH_NIGHT_SRC),
          ])
            .then(([artNightImg, blinkNightImg]) => {
              if (disposed) return;
              textures.push(
                createTexture(gl, 5, artNightImg, gl.RGB),
                createTexture(gl, 6, blinkNightImg, gl.RGB),
              );
              nightLoaded = true;
              if (!running && ready) drawFrame(pauseStartedMs || performance.now(), false, true);
            })
            .catch(() => {
              nightLoading = false;
            });
        } else if (!wantDark && !dayLoaded && !dayLoading) {
          dayLoading = true;
          Promise.all([
            loadImage(useMobileArt ? ART_SRC_MOBILE : ART_SRC),
            loadImage(BLINK_PATCH_SRC),
          ])
            .then(([artImg, blinkImg]) => {
              if (disposed) return;
              textures.push(
                createTexture(gl, 0, artImg, gl.RGB),
                createTexture(gl, 4, blinkImg, gl.RGB),
              );
              dayLoaded = true;
              if (!running && ready) drawFrame(pauseStartedMs || performance.now(), false, true);
            })
            .catch(() => {
              dayLoading = false;
            });
        }
      };

      const io = new IntersectionObserver(([entry]) => {
        isIntersecting = entry.isIntersecting;
        syncRunning();
      });
      io.observe(canvas);

      const onVisibility = () => syncRunning();
      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType === "mouse") {
          lookState.tx = e.clientX / window.innerWidth - 0.5;
          lookState.ty = e.clientY / window.innerHeight - 0.5;
        }
      };

      const onThemeChange = () => {
        if (disposed) return;
        const wantDark = readIsDark();
        targetNight = wantDark ? 1 : 0;
        ensureOppositeThemeTextures(wantDark);
        if (!running && ready) drawFrame(pauseStartedMs || performance.now(), false, true);
      };
      const themeObserver = new MutationObserver(onThemeChange);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      const darkMedia = window.matchMedia("(prefers-color-scheme: dark)");
      darkMedia.addEventListener("change", onThemeChange);

      const onManualToggle = () => {
        syncRunning();
      };
      canvas.addEventListener("pofis:toggle-canvas", onManualToggle);

      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      const onResize = () => {
        updateViewport();
        if (!running && ready) drawFrame(pauseStartedMs || startMs, false);
      };
      window.addEventListener("resize", onResize);

      const useMobileArt = isCompactViewport();
      const initialArtSrc = initialDark
        ? (useMobileArt ? ART_NIGHT_SRC_MOBILE : ART_NIGHT_SRC)
        : (useMobileArt ? ART_SRC_MOBILE : ART_SRC);
      const initialBlinkSrc = initialDark ? BLINK_PATCH_NIGHT_SRC : BLINK_PATCH_SRC;

      Promise.all([
        loadImage(initialArtSrc),
        loadImage(DEPTH_SRC),
        loadImage(BOAT_SRC),
        loadImage(GULL_SRC),
        loadImage(initialBlinkSrc),
      ])
        .then(([activeArtImg, depthImg, boatImg, gullImg, activeBlinkImg]) => {
          if (disposed) return;
          const artUnit = initialDark ? 5 : 0;
          const blinkUnit = initialDark ? 6 : 4;
          const standbyArtUnit = initialDark ? 0 : 5;
          const standbyBlinkUnit = initialDark ? 4 : 6;
          textures.push(
            createTexture(gl, artUnit, activeArtImg, gl.RGB),
            createTexture(gl, standbyArtUnit, activeArtImg, gl.RGB),
            createTexture(gl, 1, depthImg, gl.RGB),
            createTexture(gl, 2, boatImg, gl.RGBA),
            createTexture(gl, 3, gullImg, gl.RGBA),
            createTexture(gl, blinkUnit, activeBlinkImg, gl.RGB),
            createTexture(gl, standbyBlinkUnit, activeBlinkImg, gl.RGB),
          );
          updateViewport();
          startMs = performance.now();
          prevT = 0;
          ready = true;
          canvas.dataset.on = "true";
          setWebglReady(true);
          if ((readIsDark() ? 1 : 0) !== (initialDark ? 1 : 0)) {
            onThemeChange();
          }
          drawFrame(startMs, false);
          syncRunning();
        })
        .catch(() => {
          // Fallback img remains visible smoothly
        });

      cleanupWebGL = () => {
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
    };

    const scheduleWebGL = () => {
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (win.requestIdleCallback) {
        idleHandle = win.requestIdleCallback(() => startWebGL(), { timeout: 1600 });
      } else {
        timerHandle = setTimeout(() => startWebGL(), 300);
      }
    };

    const onWindowLoad = () => scheduleWebGL();
    if (document.readyState === "complete") {
      scheduleWebGL();
    } else {
      window.addEventListener("load", onWindowLoad, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", onWindowLoad);
      const win = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleHandle !== null && win.cancelIdleCallback) win.cancelIdleCallback(idleHandle);
      if (timerHandle !== null) clearTimeout(timerHandle);
      cleanupWebGL?.();
    };
  }, []);

  function togglePlayback() {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
    canvasRef.current?.dispatchEvent(new Event("pofis:toggle-canvas"));
  }

  return (
    <div className="hero-canvas">
      <img
        className="hero-canvas-art hero-canvas-art--day"
        src={ART_SRC}
        srcSet={`${ART_SRC_MOBILE} 1400w, ${ART_SRC} 2400w`}
        sizes="(max-width: 700px) 700px, 100vw"
        width={ART_W}
        height={ART_H}
        alt={landingContent.heroCanvas.alt}
        fetchPriority="high"
        decoding="sync"
      />
      {loadNightImg && (
        <img
          className="hero-canvas-art hero-canvas-art--night"
          src={ART_NIGHT_SRC}
          srcSet={`${ART_NIGHT_SRC_MOBILE} 1400w, ${ART_NIGHT_SRC} 2400w`}
          sizes="(max-width: 700px) 700px, 100vw"
          width={ART_W}
          height={ART_H}
          decoding="async"
          alt=""
          aria-hidden="true"
        />
      )}
      <canvas ref={canvasRef} className="hero-canvas-motion" aria-hidden="true" />
      <span className="hero-canvas-end" data-canvas-end="true" aria-hidden="true" />
      <a className="hero-meet-pill" href="#tanis">
        <span>{landingContent.heroCanvas.meetLabel}</span>
        <span aria-hidden="true">↓</span>
      </a>
      {!reducedMotion && webglReady && (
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
