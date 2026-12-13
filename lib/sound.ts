"use client"
/**
 * Sound made live with the Web Audio API — no audio files are downloaded.
 * Off by default; turned on from the loader ("Enter with sound") or the toggle.
 */
type Listener = (on: boolean) => void

let ctx: AudioContext | null = null
let master: GainNode | null = null
let gearNoiseBuf: AudioBuffer | null = null
let on = false
const listeners = new Set<Listener>()

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.35
    master.connect(ctx.destination)
  }
  if (ctx.state === "suspended") void ctx.resume()
  return ctx
}

function ensureGearNoise(c: AudioContext) {
  if (gearNoiseBuf && gearNoiseBuf.sampleRate === c.sampleRate) return gearNoiseBuf
  const len = Math.floor(c.sampleRate * 0.05)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) {
    d[i] = Math.random() * 2 - 1
  }
  gearNoiseBuf = buf
  return buf
}

export const sound = {
  isOn: () => on,
  setOn(v: boolean) {
    on = v
    if (v) ensure()
    document.documentElement.classList.toggle("sound-on", v)
    listeners.forEach((l) => l(v))
  },
  toggle() {
    sound.setOn(!on)
  },
  subscribe(l: Listener) {
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  },
  /** A soft glassy note. Plays even when sound is off if force=true (instrument keys). */
  note(freq: number, force = false, dur = 1.6) {
    if (!on && !force) return
    const c = ensure()
    const t = c.currentTime
    const g = c.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.5, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    g.connect(master!)
    // fundamental + bell-like partials
    ;[1, 2.01, 3.98].forEach((m, i) => {
      const o = c.createOscillator()
      o.type = i === 0 ? "triangle" : "sine"
      o.frequency.value = freq * m
      const pg = c.createGain()
      pg.gain.value = [0.6, 0.25, 0.08][i]
      o.connect(pg).connect(g)
      o.start(t)
      o.stop(t + dur)
    })
  },
  whoosh() {
    if (!on) return
    const c = ensure()
    const t = c.currentTime
    const len = 1.2
    const buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
    const src = c.createBufferSource()
    src.buffer = buf
    const f = c.createBiquadFilter()
    f.type = "bandpass"
    f.Q.value = 1.2
    f.frequency.setValueAtTime(300, t)
    f.frequency.exponentialRampToValueAtTime(2400, t + len * 0.6)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.6, t + 0.25)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    src.connect(f).connect(g).connect(master!)
    src.start(t)
  },
  tick() {
    if (!on) return
    const c = ensure()
    const t = c.currentTime
    const o = c.createOscillator()
    const g = c.createGain()
    o.frequency.value = 1800
    g.gain.setValueAtTime(0.08, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05)
    o.connect(g).connect(master!)
    o.start(t)
    o.stop(t + 0.06)
  },
  /**
   * Mechanical plastic gear / ratchet tooth click (like a rotary dial or tool wheel).
   * Combines a crisp resonant-filtered noise snap with a short hollow ABS body clack.
   */
  gearClick(opts?: { velocity?: number; direction?: 1 | -1; detent?: boolean }) {
    if (!on) return
    const c = ensure()
    if (c.state !== "running") return
    const t = c.currentTime

    const vel = Math.max(0, Math.min(1, opts?.velocity ?? 0.5))
    const dir = opts?.direction ?? 1
    const detent = opts?.detent ?? false
    const jitter = 0.94 + Math.random() * 0.12
    const dirShift = dir > 0 ? 1.03 : 0.96

    // Dedicated output stage so short bandpass transients cut clearly through ambience/music
    const out = c.createGain()
    out.gain.value = 2.4
    out.connect(master!)

    // Layer 1: Plastic tooth snap (punchy resonant bandpass noise impulse)
    const src = c.createBufferSource()
    src.buffer = ensureGearNoise(c)

    const hp = c.createBiquadFilter()
    hp.type = "highpass"
    hp.frequency.value = 950

    const snapBp = c.createBiquadFilter()
    snapBp.type = "bandpass"
    snapBp.Q.value = detent ? 2.4 : 2.9
    snapBp.frequency.value = (detent ? 2450 : 2950 + vel * 550) * jitter * dirShift

    const snapGain = c.createGain()
    const snapPeak = detent ? 1.15 : 0.72 + vel * 0.38
    const snapDur = detent ? 0.03 : 0.022
    snapGain.gain.setValueAtTime(0.0001, t)
    snapGain.gain.linearRampToValueAtTime(snapPeak, t + 0.0008)
    snapGain.gain.exponentialRampToValueAtTime(0.0001, t + snapDur)

    src.connect(hp).connect(snapBp).connect(snapGain).connect(out)
    const offset = Math.random() * 0.012
    src.start(t, offset, snapDur + 0.006)

    // Layer 2: Hollow ABS/nylon plastic body "clack" (fast downward pitch transient)
    const osc = c.createOscillator()
    osc.type = "triangle"
    const startFreq = (detent ? 940 : 1180 + vel * 220) * jitter * dirShift
    const endFreq = (detent ? 240 : 350) * jitter
    const bodyDur = detent ? 0.032 : 0.022
    osc.frequency.setValueAtTime(startFreq, t)
    osc.frequency.exponentialRampToValueAtTime(endFreq, t + bodyDur)

    const bodyBp = c.createBiquadFilter()
    bodyBp.type = "bandpass"
    bodyBp.Q.value = 1.4
    bodyBp.frequency.value = (detent ? 1150 : 1480) * jitter

    const bodyGain = c.createGain()
    const bodyPeak = detent ? 0.92 : 0.58 + vel * 0.3
    bodyGain.gain.setValueAtTime(0.0001, t)
    bodyGain.gain.linearRampToValueAtTime(bodyPeak, t + 0.001)
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + bodyDur)

    osc.connect(bodyBp).connect(bodyGain).connect(out)
    osc.start(t)
    osc.stop(t + bodyDur + 0.008)
  },
}
