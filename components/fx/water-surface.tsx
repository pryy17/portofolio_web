"use client"

import { useEffect, useRef, type RefObject } from "react"
import { isLite, prefersReducedMotion } from "@/lib/motion"

interface WaterSurfaceProps {
  /** Section element used to capture pointer movement without blocking UI controls. */
  targetRef: RefObject<HTMLElement | null>
  className?: string
}

const VERTEX_SHADER = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`

const FRAGMENT_SHADER = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
  #else
    precision mediump float;
  #endif

  varying vec2 vUv;
  uniform sampler2D uWater;
  uniform vec2 uTexel;
  uniform vec2 uCssSize;
  uniform vec2 uSimScale;
  uniform float uTime;

  // Smooth value noise for organic stone bed & water micro-capillary drift
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(17.3, 9.2);
      a *= 0.5;
    }
    return v;
  }

  // Soft sunlit caustic web pattern (dual rotated wave interference)
  float causticPattern(vec2 p, float t) {
    vec2 p1 = p * 1.15 + vec2(t * 0.11, -t * 0.08);
    vec2 p2 = mat2(0.76, -0.65, 0.65, 0.76) * p * 1.38 + vec2(-t * 0.09, t * 0.12);

    float w1 = sin(p1.x * 3.1 + sin(p1.y * 2.6 + t * 0.55) * 1.25);
    float w2 = sin(p2.y * 3.3 + cos(p2.x * 2.8 - t * 0.48) * 1.25);
    float ridge1 = 1.0 - abs(w1);
    float ridge2 = 1.0 - abs(w2);

    float net = pow(max(0.0001, clamp(ridge1 * ridge2, 0.0, 1.0)), 2.2);
    float softGlow = pow(max(0.0001, clamp((ridge1 + ridge2) * 0.5, 0.0, 1.0)), 3.0) * 0.38;
    return net + softGlow;
  }

  // Multi-directional ambient surface breeze & capillary micro-waves
  vec2 ambientWaveGrad(vec2 p, float t) {
    vec2 g = vec2(0.0);

    vec2 d1 = vec2(0.84, 0.54);
    float ph1 = dot(p, d1) * 5.2 + t * 0.78;
    g += d1 * cos(ph1) * 0.14;

    vec2 d2 = vec2(-0.62, 0.78);
    float ph2 = dot(p, d2) * 7.8 - t * 0.92;
    g += d2 * cos(ph2) * 0.10;

    vec2 d3 = vec2(0.32, -0.95);
    float ph3 = dot(p, d3) * 12.4 + t * 1.25;
    g += d3 * cos(ph3) * 0.065;

    vec2 d4 = vec2(-0.92, -0.39);
    float ph4 = dot(p, d4) * 17.5 - t * 1.48;
    g += d4 * cos(ph4) * 0.04;

    return g;
  }

  // Sample submerged sunlit bright ocean blue water depth & seabed shimmer
  vec3 samplePoolBed(vec2 p) {
    float n1 = fbm(p * 1.35);
    float n2 = fbm(p * 3.4 + vec2(4.2, -3.1));
    float vein = smoothstep(0.40, 0.62, fbm(p * vec2(1.1, 2.0) + n1 * 0.8));

    // Vibrant bright ocean blue (biru laut cerah) sunlit tropical sea palette
    vec3 brightTurquoise = vec3(0.22, 0.82, 0.96);  // sunlit shallow turquoise-cyan
    vec3 vividOceanBlue  = vec3(0.06, 0.62, 0.91);  // radiant bright ocean cerulean
    vec3 deepAzure       = vec3(0.02, 0.42, 0.78);  // clear marine blue depth

    // Gentle sunlit ocean gradient in isotropic world space (cropped cleanly on mobile, never squished)
    vec2 sunCenter = (p - vec2(-0.12, 0.24)) * vec2(0.48, 0.52);
    float sunGlow = clamp(1.0 - dot(sunCenter, sunCenter) * 0.58, 0.0, 1.0);

    vec3 base = mix(deepAzure, vividOceanBlue, 0.48 + sunGlow * 0.46);
    base = mix(base, brightTurquoise, (n1 * 0.42 + vein * 0.28) * (0.55 + sunGlow * 0.45));
    base += (n2 - 0.5) * 0.032;

    return base;
  }

  void main() {
    // Flip Y and apply exact cover-crop UV scale so simulation cells stay strictly 1:1 square
    vec2 simUv = (vec2(vUv.x, 1.0 - vUv.y) - 0.5) * uSimScale + 0.5;
    // Anchor world scale to a desktop-like reference height so narrow mobile screens
    // crop cleanly into the water surface instead of squishing or zooming it.
    float refPx = clamp(min(uCssSize.x, uCssSize.y), 760.0, 1020.0);
    vec2 p = ((vUv - 0.5) * uCssSize) / refPx * 2.2;

    // 5-tap smooth sample of the live 2D wave simulation for silk-smooth normals
    vec4 c0 = texture2D(uWater, simUv);
    vec4 cL = texture2D(uWater, simUv - vec2(uTexel.x, 0.0));
    vec4 cR = texture2D(uWater, simUv + vec2(uTexel.x, 0.0));
    vec4 cU = texture2D(uWater, simUv - vec2(0.0, uTexel.y));
    vec4 cD = texture2D(uWater, simUv + vec2(0.0, uTexel.y));
    vec4 water = (c0 * 2.4 + cL + cR + cU + cD) / 6.4;

    // Decode packed heightfield attributes: RG = slope (dh/dx, dh/dy), B = height, A = curvature
    vec2 simGrad = (water.rg * 2.0 - 1.0);
    float simHeight = (water.b * 2.0 - 1.0);
    float simCurv = (water.a * 2.0 - 1.0);

    // Combine interactive finger-wake slope with gentle living ambient micro-ripples
    vec2 ambGrad = ambientWaveGrad(p, uTime);
    vec2 totalGrad = vec2(simGrad.x * 3.1 + ambGrad.x * 0.24, -simGrad.y * 3.1 + ambGrad.y * 0.24);

    // Surface normal pointing toward viewer (+Z)
    vec3 N = normalize(vec3(-totalGrad.x, -totalGrad.y, 1.0));
    vec3 V = vec3(0.0, 0.0, 1.0);

    // Optical refraction + subtle prismatic RGB dispersion along steep water ripples
    vec2 refractBase = N.xy * 0.075;
    vec2 pR = p + refractBase * 1.13;
    vec2 pG = p + refractBase * 1.00;
    vec2 pB = p + refractBase * 0.87;

    float bedR = samplePoolBed(pR).r;
    float bedG = samplePoolBed(pG).g;
    float bedB = samplePoolBed(pB).b;
    vec3 bedColor = vec3(bedR, bedG, bedB);

    // Dual-layer sunlight caustics: ambient drifting caustic net + dynamic ripple lensing
    float ambCaustic = causticPattern(pG * 1.85, uTime);
    float rippleEnergy = clamp(length(simGrad) * 2.6 + abs(simCurv) * 1.5, 0.0, 1.0);

    // Wave crests focus light into bright caustic rings; troughs cast rich marine shadows
    float focusedCaustic = max(0.0, simCurv) * 0.62 + max(0.0, simHeight) * 0.20;
    float troughShade = max(0.0, -simCurv) * 0.38 + max(0.0, -simHeight) * 0.20;

    vec3 sunCaustic   = vec3(0.82, 0.99, 1.0);
    vec3 aquaCaustic  = vec3(0.42, 0.94, 1.0);
    vec3 oceanTrough  = vec3(0.01, 0.24, 0.56);

    // Apply refracted ambient ocean caustics + dynamic cursor ripple caustics
    bedColor += mix(aquaCaustic, sunCaustic, 0.55) * ambCaustic * (0.14 + rippleEnergy * 0.12);
    bedColor += mix(aquaCaustic, sunCaustic, 0.65) * focusedCaustic;
    bedColor = mix(bedColor, oceanTrough, clamp(troughShade, 0.0, 0.62));

    // Beer-Lambert ocean water volume scattering & clarity
    float slopeMag = clamp(length(totalGrad), 0.0, 1.5);
    vec3 oceanScatter = vec3(0.14, 0.72, 0.96);
    vec3 waterBody = mix(bedColor, mix(bedColor, oceanScatter, 0.28), 0.14 + slopeMag * 0.18);

    // Physically-based Schlick Fresnel reflection of bright sunlit sky
    float NdotV = max(dot(N, V), 0.0);
    float fresnel = 0.04 + 0.96 * pow(max(0.0001, 1.0 - NdotV), 3.4);

    vec3 reflDir = reflect(-V, N);
    vec3 skyZenith = vec3(0.62, 0.90, 1.0);
    vec3 skyBright = vec3(0.92, 0.985, 1.0);
    vec3 skyRefl = mix(skyZenith, skyBright, clamp(reflDir.x * 0.45 + 0.52 + reflDir.y * 0.25, 0.0, 1.0));

    vec3 col = mix(waterBody, skyRefl, clamp(fresnel * 0.78, 0.0, 0.72));

    // Primary sunlit key light (upper-left) -> crisp liquid specular glints + broad wet sheen
    vec3 L1 = normalize(vec3(-0.46, 0.54, 0.70));
    vec3 H1 = normalize(L1 + V);
    float ndh1 = max(0.0001, dot(N, H1));
    float specTight1 = pow(ndh1, 115.0);
    float specBroad1 = pow(ndh1, 16.0);

    // Cool atmospheric fill light (lower-right) -> liquid rim highlight on opposite wave faces
    vec3 L2 = normalize(vec3(0.58, -0.36, 0.73));
    vec3 H2 = normalize(L2 + V);
    float ndh2 = max(0.0001, dot(N, H2));
    float specTight2 = pow(ndh2, 68.0);
    float specBroad2 = pow(ndh2, 14.0);

    // Crisp sunlight sparkle on ocean wave crests
    float waveActivity = clamp(length(totalGrad) * 1.65, 0.22, 1.0);
    col += vec3(1.0, 0.995, 0.97) * (specTight1 * 0.88 + specBroad1 * 0.16 * waveActivity);
    col += vec3(0.56, 0.95, 1.0) * (specTight2 * 0.44 + specBroad2 * 0.11 * waveActivity);

    // Deep cerulean micro-contrast on the shadowed wave face away from key sun
    float backSlope = max(0.0, dot(N.xy, vec2(0.46, -0.54)));
    col = mix(col, col * vec3(0.58, 0.80, 0.94), clamp(backSlope * 0.72, 0.0, 0.48));

    // Gentle oceanic depth vignette at top/bottom borders for clean section framing
    vec3 deepFrame = vec3(0.02, 0.34, 0.66);
    float edgeBand = min(0.08, 72.0 / max(1.0, uCssSize.y));
    float edgeFadeTop = smoothstep(0.0, edgeBand, vUv.y);
    float edgeFadeBot = smoothstep(1.0, 1.0 - edgeBand, vUv.y);
    float edgeMask = edgeFadeTop * edgeFadeBot;
    col = mix(deepFrame, col, mix(0.82, 1.0, edgeMask));

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createProgram(gl: WebGLRenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc)
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs)
    if (fs) gl.deleteShader(fs)
    return null
  }
  const program = gl.createProgram()
  if (!program) return null
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  return program
}

/**
 * Real-time interactive sunlit water surface powered by a 9-point isotropic
 * 2D wave-equation solver and a WebGL optical shader (refraction, Fresnel sky
 * reflections, dynamic ripple caustics, specular glints) with Canvas 2D fallback.
 */
export function WaterSurface({ targetRef, className = "" }: WaterSurfaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = targetRef.current
    if (!canvas || !host) return

    const lite = isLite()
    const reduced = prefersReducedMotion()

    // Try WebGL first for full optical refraction & caustics; fall back smoothly to Canvas 2D
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    })

    let glProgram: WebGLProgram | null = null
    let glBuffer: WebGLBuffer | null = null
    let glTexture: WebGLTexture | null = null
    let uWaterLoc: WebGLUniformLocation | null = null
    let uTexelLoc: WebGLUniformLocation | null = null
    let uCssSizeLoc: WebGLUniformLocation | null = null
    let uSimScaleLoc: WebGLUniformLocation | null = null
    let uTimeLoc: WebGLUniformLocation | null = null
    let ctx2d: CanvasRenderingContext2D | null = null
    let imgData2d: ImageData | null = null

    if (gl) {
      glProgram = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER)
      if (glProgram) {
        gl.useProgram(glProgram)
        glBuffer = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, glBuffer)
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW,
        )
        const aPos = gl.getAttribLocation(glProgram, "aPos")
        gl.enableVertexAttribArray(aPos)
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

        glTexture = gl.createTexture()
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, glTexture)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

        uWaterLoc = gl.getUniformLocation(glProgram, "uWater")
        uTexelLoc = gl.getUniformLocation(glProgram, "uTexel")
        uCssSizeLoc = gl.getUniformLocation(glProgram, "uCssSize")
        uSimScaleLoc = gl.getUniformLocation(glProgram, "uSimScale")
        uTimeLoc = gl.getUniformLocation(glProgram, "uTime")
        gl.uniform1i(uWaterLoc, 0)
      }
    }

    const useWebGL = Boolean(gl && glProgram && glTexture)
    if (!useWebGL) {
      ctx2d = canvas.getContext("2d")
      if (!ctx2d) return
    }

    // Aspect-matched 2D shallow-water heightfield simulation state
    let simW = 192
    let simH = 128
    let gridInitialized = false
    let prev = new Float32Array(simW * simH)
    let curr = new Float32Array(simW * simH)
    let next = new Float32Array(simW * simH)
    let texData = new Uint8Array(simW * simH * 4)

    let viewW = 1
    let viewH = 1
    let simScaleX = 1
    let simScaleY = 1
    let visible = false
    let paused = document.hidden
    let raf = 0
    let simTime = 0
    let lastNow = performance.now()
    let accumulator = 0
    let nextDropIn = 1.4

    // Track continuous pointer segment for silky finger-dragging wakes
    const pointer = {
      active: false,
      u: 0.5,
      v: 0.5,
      lastU: 0.5,
      lastV: 0.5,
      lastMoveMs: 0,
    }

    const allocateGrid = (wPx: number, hPx: number) => {
      const safeW = Math.max(1, wPx)
      const safeH = Math.max(1, hPx)

      // Match the true container aspect ratio with consistent CSS-pixel cell density
      // so mobile portrait screens crop cleanly instead of squishing ripples vertically.
      const targetCellPx = lite ? 8.0 : 6.2
      const maxCells = lite ? 18000 : 38000
      const maxAxis = lite ? 240 : 320

      let cellPx = targetCellPx
      const minCellForBudget = Math.sqrt((safeW * safeH) / maxCells)
      if (cellPx < minCellForBudget) cellPx = minCellForBudget
      const minCellForAxis = Math.max(safeW, safeH) / maxAxis
      if (cellPx < minCellForAxis) cellPx = minCellForAxis

      const nextW = Math.max(24, Math.round(safeW / cellPx))
      const nextH = Math.max(24, Math.round(safeH / cellPx))

      // Exact cover-crop UV scale to absorb any sub-cell rounding difference
      const viewAspect = safeW / safeH
      const simAspect = nextW / nextH
      if (viewAspect < simAspect) {
        simScaleX = viewAspect / simAspect
        simScaleY = 1
      } else {
        simScaleX = 1
        simScaleY = simAspect / viewAspect
      }

      if (gridInitialized && nextW === simW && nextH === simH) return

      gridInitialized = true
      simW = nextW
      simH = nextH
      const len = simW * simH
      prev = new Float32Array(len)
      curr = new Float32Array(len)
      next = new Float32Array(len)
      texData = new Uint8Array(len * 4)
      for (let i = 0; i < len * 4; i += 4) {
        texData[i] = 128
        texData[i + 1] = 128
        texData[i + 2] = 128
        texData[i + 3] = 128
      }

      if (useWebGL && gl && glTexture) {
        gl.bindTexture(gl.TEXTURE_2D, glTexture)
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          simW,
          simH,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          texData,
        )
      } else if (ctx2d) {
        canvas.width = simW
        canvas.height = simH
        imgData2d = ctx2d.createImageData(simW, simH)
      }
    }

    const resize = () => {
      const rect = host.getBoundingClientRect()
      viewW = Math.max(1, Math.floor(rect.width))
      viewH = Math.max(1, Math.floor(rect.height))
      allocateGrid(viewW, viewH)

      if (useWebGL && gl) {
        const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.75)
        let cw = Math.max(1, Math.floor(viewW * dpr))
        let ch = Math.max(1, Math.floor(viewH * dpr))
        const maxGlDim = 4096
        if (cw > maxGlDim || ch > maxGlDim) {
          const shrink = maxGlDim / Math.max(cw, ch)
          cw = Math.max(1, Math.floor(cw * shrink))
          ch = Math.max(1, Math.floor(ch * shrink))
        }
        if (canvas.width !== cw || canvas.height !== ch) {
          canvas.width = cw
          canvas.height = ch
        }
        gl.viewport(0, 0, canvas.width, canvas.height)
      }
    }

    /**
     * Inject a smooth Gaussian finger/droplet depression into the water surface,
     * optionally adding a slight forward bow crest when dragging like a finger.
     */
    const disturb = (
      gx: number,
      gy: number,
      radius: number,
      strength: number,
      dirX = 0,
      dirY = 0,
    ) => {
      const rInt = Math.ceil(radius * 1.4)
      const x0 = Math.max(2, Math.floor(gx - rInt))
      const x1 = Math.min(simW - 3, Math.ceil(gx + rInt))
      const y0 = Math.max(2, Math.floor(gy - rInt))
      const y1 = Math.min(simH - 3, Math.ceil(gy + rInt))
      const inv2Sigma2 = 1 / (2 * radius * radius * 0.28)
      const hasDir = dirX !== 0 || dirY !== 0

      for (let y = y0; y <= y1; y++) {
        const dy = y - gy
        const row = y * simW
        for (let x = x0; x <= x1; x++) {
          const dx = x - gx
          const dist2 = dx * dx + dy * dy
          const falloff = Math.exp(-dist2 * inv2Sigma2)
          if (falloff < 0.008) continue

          // Slight displaced water ridge ahead of the moving finger tip
          const bow = hasDir ? (dx * dirX + dy * dirY) / Math.max(1, radius) * 0.26 : 0
          const delta = strength * falloff * (-1 + bow)
          const idx = row + x
          curr[idx] = Math.max(-1.6, Math.min(1.6, curr[idx] + delta))
        }
      }
    }

    /** Interpolate a continuous smooth wake between previous and current cursor positions. */
    const strokeWake = (u0: number, v0: number, u1: number, v1: number, speedNorm: number) => {
      const x0 = u0 * (simW - 1)
      const y0 = v0 * (simH - 1)
      const x1 = u1 * (simW - 1)
      const y1 = v1 * (simH - 1)
      const dx = x1 - x0
      const dy = y1 - y0
      const dist = Math.hypot(dx, dy)
      if (dist < 0.08) return

      const dirX = dx / dist
      const dirY = dy / dist
      const steps = Math.min(28, Math.max(1, Math.ceil(dist / 0.85)))
      const radius = 3.1 + Math.min(2.2, speedNorm * 1.6)
      // Gentle finger skim at low speed, richer wake at brisk swipe without clipping
      const amp = Math.min(0.46, 0.14 + speedNorm * 0.24) / Math.pow(steps, 0.42)

      for (let i = 1; i <= steps; i++) {
        const t = i / steps
        disturb(x0 + dx * t, y0 + dy * t, radius, amp, dirX, dirY)
      }
    }

    /** Advance the 9-point isotropic 2D shallow-water wave equation by one fixed step. */
    const stepWave = () => {
      const c2 = 0.24
      const baseDamping = 0.988
      const w = simW
      const h = simH
      const margin = Math.min(5, Math.max(2, Math.floor(Math.min(w, h) * 0.08)))

      for (let y = 1; y < h - 1; y++) {
        const row = y * w
        const edgeY = Math.min(y, h - 1 - y)
        for (let x = 1; x < w - 1; x++) {
          const idx = row + x
          const center = curr[idx]

          // 9-point isotropic Laplacian yields perfectly circular ripples without grid diamonds
          const cardinal =
            curr[idx - 1] + curr[idx + 1] + curr[idx - w] + curr[idx + w]
          const diagonal =
            curr[idx - w - 1] + curr[idx - w + 1] + curr[idx + w - 1] + curr[idx + w + 1]
          const laplacian = (4 * cardinal + diagonal - 20 * center) / 6

          // Soft absorbing sponge along the section boundary to prevent harsh reflections
          const edgeDist = Math.min(edgeY, x, w - 1 - x)
          const damp =
            edgeDist < margin
              ? baseDamping - (1 - edgeDist / margin) * 0.075
              : baseDamping

          let val = (2 * center - prev[idx] + c2 * laplacian) * damp
          if (val > 1.8) val = 1.8
          else if (val < -1.8) val = -1.8
          next[idx] = val
        }
      }

      // Rotate buffers in place (zero allocations)
      const tmp = prev
      prev = curr
      curr = next
      next = tmp
    }

    /** Pack surface gradients (dh/dx, dh/dy), height, and caustic curvature into RGBA texture. */
    const packWaterTexture = () => {
      const w = simW
      const h = simH
      const slopeScale = 285
      const heightScale = 115
      const curvScale = 255

      for (let y = 1; y < h - 1; y++) {
        const row = y * w
        for (let x = 1; x < w - 1; x++) {
          const idx = row + x
          const c = curr[idx]
          const dhdx = (curr[idx + 1] - curr[idx - 1]) * 0.5
          const dhdy = (curr[idx + w] - curr[idx - w]) * 0.5
          // Negative Laplacian approximates optical light convergence (bright caustic on crests)
          const curv =
            c - (curr[idx - 1] + curr[idx + 1] + curr[idx - w] + curr[idx + w]) * 0.25

          const p = idx * 4
          let r = 128 + dhdx * slopeScale
          let g = 128 + dhdy * slopeScale
          let b = 128 + c * heightScale
          let a = 128 + curv * curvScale

          texData[p] = r < 0 ? 0 : r > 255 ? 255 : r
          texData[p + 1] = g < 0 ? 0 : g > 255 ? 255 : g
          texData[p + 2] = b < 0 ? 0 : b > 255 ? 255 : b
          texData[p + 3] = a < 0 ? 0 : a > 255 ? 255 : a
        }
      }
    }

    /** Canvas 2D fallback renderer when WebGL is unavailable. */
    const renderCanvas2D = () => {
      if (!ctx2d || !imgData2d) return
      const data = imgData2d.data
      const w = simW
      const h = simH

      for (let y = 0; y < h; y++) {
        const row = y * w
        const v = y / Math.max(1, h - 1)
        const edgeFade =
          Math.min(1, v / 0.1) * Math.min(1, (1 - v) / 0.1)
        for (let x = 0; x < w; x++) {
          const idx = row + x
          const p = idx * 4
          const gx = (texData[p] - 128) / 128
          const gy = (texData[p + 1] - 128) / 128
          const curv = (texData[p + 3] - 128) / 128

          const amb = Math.sin(x * 0.14 + simTime * 1.1) * Math.cos(y * 0.12 - simTime * 0.85) * 0.06
          const nx = -(gx * 2.2 + amb)
          const ny = -(gy * 2.2 - amb)
          const light = Math.max(0, -nx * 0.55 + ny * 0.65 + 0.52)
          const spec = Math.pow(Math.max(0, light - 0.52) * 1.9, 5) * 95

          let r = 24 + curv * 62 + spec - nx * 24
          let g = 166 + curv * 68 + spec - nx * 18
          let b = 232 + curv * 48 + spec + ny * 14

          // Gentle oceanic depth vignette at top & bottom borders
          const m = 0.82 + 0.18 * edgeFade
          r = 6 + (r - 6) * m
          g = 88 + (g - 88) * m
          b = 168 + (b - 168) * m

          data[p] = r < 0 ? 0 : r > 255 ? 255 : r
          data[p + 1] = g < 0 ? 0 : g > 255 ? 255 : g
          data[p + 2] = b < 0 ? 0 : b > 255 ? 255 : b
          data[p + 3] = 255
        }
      }
      ctx2d.putImageData(imgData2d, 0, 0)
    }

    const renderFrame = () => {
      packWaterTexture()
      if (useWebGL && gl && glProgram && glTexture) {
        gl.useProgram(glProgram)
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, glTexture)
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          0,
          simW,
          simH,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          texData,
        )
        gl.uniform2f(uTexelLoc, 1 / simW, 1 / simH)
        gl.uniform2f(uCssSizeLoc, viewW, viewH)
        gl.uniform2f(uSimScaleLoc, simScaleX, simScaleY)
        gl.uniform1f(uTimeLoc, simTime)
        gl.drawArrays(gl.TRIANGLES, 0, 6)
      } else {
        renderCanvas2D()
      }
    }

    const tick = (now: number) => {
      if (!visible || paused) {
        raf = 0
        return
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000))
      lastNow = now

      if (!reduced) {
        simTime += dt
        accumulator += dt

        // Fixed 60Hz physics step for identical ripple velocity on 60Hz–240Hz monitors
        const fixedStep = 1 / 60
        let substeps = 0
        while (accumulator >= fixedStep && substeps < 2) {
          stepWave()
          accumulator -= fixedStep
          substeps++
        }

        // Occasional delicate raindrop plops to keep the pool naturally alive
        nextDropIn -= dt
        if (nextDropIn <= 0) {
          nextDropIn = 1.8 + Math.random() * 2.1
          const rx = (0.1 + Math.random() * 0.8 - 0.5) * simScaleX + 0.5
          const ry = (0.12 + Math.random() * 0.76 - 0.5) * simScaleY + 0.5
          const gx = Math.max(3, Math.min(simW - 4, rx * (simW - 1)))
          const gy = Math.max(3, Math.min(simH - 4, ry * (simH - 1)))
          disturb(gx, gy, 2.5, 0.24 + Math.random() * 0.14)
        }
      }

      renderFrame()

      if (!reduced) {
        raf = requestAnimationFrame(tick)
      } else {
        raf = 0
      }
    }

    const wake = () => {
      if (!visible || paused || raf) return
      lastNow = performance.now()
      raf = requestAnimationFrame(tick)
    }

    const mapPointer = (clientX: number, clientY: number) => {
      const rect = host.getBoundingClientRect()
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null
      }
      const rawU = (clientX - rect.left) / Math.max(1, rect.width)
      const rawV = (clientY - rect.top) / Math.max(1, rect.height)
      return {
        u: (rawU - 0.5) * simScaleX + 0.5,
        v: (rawV - 0.5) * simScaleY + 0.5,
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!visible || reduced) return
      const mapped = mapPointer(e.clientX, e.clientY)
      if (!mapped) {
        pointer.active = false
        return
      }
      const now = performance.now()
      if (!pointer.active || now - pointer.lastMoveMs > 140) {
        // First finger touch entering the water: subtle initial contact ripple
        pointer.active = true
        pointer.u = mapped.u
        pointer.v = mapped.v
        pointer.lastU = mapped.u
        pointer.lastV = mapped.v
        pointer.lastMoveMs = now
        disturb(mapped.u * (simW - 1), mapped.v * (simH - 1), 3.4, 0.22)
        return
      }

      const dtMs = Math.max(4, now - pointer.lastMoveMs)
      const duPx = ((mapped.u - pointer.lastU) / Math.max(0.001, simScaleX)) * viewW
      const dvPx = ((mapped.v - pointer.lastV) / Math.max(0.001, simScaleY)) * viewH
      const speedNorm = Math.min(1.6, (Math.hypot(duPx, dvPx) / 950 / dtMs) * 32)

      strokeWake(pointer.lastU, pointer.lastV, mapped.u, mapped.v, speedNorm)

      pointer.lastU = mapped.u
      pointer.lastV = mapped.v
      pointer.u = mapped.u
      pointer.v = mapped.v
      pointer.lastMoveMs = now
    }

    const onPointerDown = (e: PointerEvent) => {
      if (!visible || reduced) return
      const mapped = mapPointer(e.clientX, e.clientY)
      if (!mapped) return
      pointer.active = true
      pointer.u = mapped.u
      pointer.v = mapped.v
      pointer.lastU = mapped.u
      pointer.lastV = mapped.v
      pointer.lastMoveMs = performance.now()
      // Finger plunge / water drop splash on click or tap
      disturb(mapped.u * (simW - 1), mapped.v * (simH - 1), 4.6, 0.62)
    }

    const onPointerLeave = () => {
      pointer.active = false
    }

    const onVisibility = () => {
      paused = document.hidden
      if (!paused) {
        wake()
      } else if (raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }

    resize()

    // Seed two gentle opening ripples so the water immediately reads as living liquid
    if (!reduced) {
      disturb(simW * 0.28, simH * 0.36, 4.2, 0.34)
      disturb(simW * 0.74, simH * 0.62, 3.6, 0.28)
    }
    renderFrame()

    const ro = new ResizeObserver(() => {
      resize()
      renderFrame()
    })
    ro.observe(host)

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false
        if (visible) {
          wake()
        } else if (raf) {
          cancelAnimationFrame(raf)
          raf = 0
        }
      },
      { rootMargin: "160px" },
    )
    io.observe(host)

    window.addEventListener("pointermove", onPointerMove, { passive: true })
    host.addEventListener("pointerdown", onPointerDown, { passive: true })
    host.addEventListener("pointerleave", onPointerLeave)
    document.addEventListener("visibilitychange", onVisibility)

    return () => {
      if (raf) cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener("pointermove", onPointerMove)
      host.removeEventListener("pointerdown", onPointerDown)
      host.removeEventListener("pointerleave", onPointerLeave)
      document.removeEventListener("visibilitychange", onVisibility)
      if (gl) {
        if (glTexture) gl.deleteTexture(glTexture)
        if (glBuffer) gl.deleteBuffer(glBuffer)
        if (glProgram) gl.deleteProgram(glProgram)
      }
    }
  }, [targetRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full select-none ${className}`}
    />
  )
}
