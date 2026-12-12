"use client"
/**
 * Sound made live with the Web Audio API — no audio files are downloaded.
 * Off by default; turned on from the loader ("Enter with sound") or the toggle.
 */
type Listener = (on: boolean) => void

let ctx: AudioContext | null = null
let master: GainNode | null = null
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
}
