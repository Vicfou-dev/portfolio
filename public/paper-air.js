// No recorded material, samples or looping buffers. The only excitation is
// fresh noise. All three streams go through DC-rejecting filters.
const names = [
  'chapter',
  'pan',
  'rush',
  'wing',
  'flock',
  'fold',
  'lift',
  'touch',
]
const mix = (a, b, u) => a + (b - a) * u
const sin = Math.sin
const tau = 2 * Math.PI

// Constant-energy bandpass. A narrow resonance lets the paper suggest a
// pitch without ever introducing an audible oscillator.
class Band {
  constructor(hz, q) {
    this.a = this.b = this.x = this.y = 0
    this.tune(hz, q)
  }
  tune(hz, q) {
    const w = (tau * hz) / sampleRate
    const alpha = sin(w) / (2 * q)
    this.c = (2 * Math.cos(w)) / (1 + alpha)
    this.d = (alpha - 1) / (1 + alpha)
    this.g = Math.sqrt(alpha / (1 + alpha))
  }
  read(input) {
    const out = this.g * (input - this.b) + this.c * this.x + this.d * this.y
    this.b = this.a
    this.a = input
    this.y = this.x
    this.x = out
    return out
  }
}

// Altitude, open fifth, vowel, air over wire, surf, choir, paired drafts,
// dry heat, depth, leaves, landing. Entries are continuously interpolated.
const palette = [
  // body, silk, root, fifth, octave, vowel, surf, circle, heat, paper
  [1, 0.73, 0.08, 0.07, 0, 0, 0, 0, 0, 0.05],
  [0.75, 0.45, 0.52, 0.43, 0.32, 0, 0, 0, 0, 0],
  [0.78, 0.49, 0.08, 0.08, 0.06, 0.63, 0, 0, 0, 0.02],
  [0.77, 0.72, 0, 0.11, 0.27, 0.14, 0, 0, 0, 0.04],
  [0.9, 0.34, 0.14, 0, 0, 0, 0.9, 0, 0, 0],
  [0.66, 0.43, 0.09, 0.14, 0.14, 0.23, 0, 0.71, 0, 0],
  [0.76, 0.55, 0, 0.31, 0.11, 0.08, 0, 0.26, 0, 0.05],
  [0.68, 0.57, 0.08, 0, 0.04, 0, 0, 0, 0.74, 0.09],
  [0.94, 0.41, 0.28, 0.1, 0.08, 0, 0.24, 0, 0, 0],
  [0.76, 0.65, 0, 0.07, 0.04, 0, 0, 0, 0.11, 0.24],
  [0.88, 0.49, 0.15, 0.09, 0, 0, 0, 0, 0, 0.035],
]

class PaperAir extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return names.map((name) => ({
      name,
      automationRate: 'k-rate',
      defaultValue: 0,
    }))
  }
  constructor(options) {
    super()
    this.seed =
      options.processorOptions.seed || (Math.random() * 4294967296) | 0 || 1
    this.low = new Band(205, 0.88)
    this.silk = new Band(620, 0.92)
    this.left = new Band(412, 0.74)
    this.right = new Band(480, 0.8)
    this.edge = new Band(2080, 1.3)
    this.sheet = new Band(1180, 0.86)
    this.gust = new Band(285, 1.1)
    this.root = new Band(146.83, 29)
    this.fifth = new Band(220, 36)
    this.octave = new Band(293.66, 37)
    this.throat = new Band(440, 7)
    this.mouth = new Band(880, 9)
    this.vowel = new Band(587.33, 12)
    this.foam = new Band(735, 0.8)
    this.sand = new Band(1670, 0.92)
    this.dusk = new Band(138, 0.89)
    this.time = this.flutter = this.grain = 0
    this.values = new Float64Array(names.length)
    this.blend = new Float64Array(palette[0].length)
    this.attack = 1 - Math.exp(-1 / (sampleRate * 0.008))
    this.flicker = 1 - Math.exp(-1 / (sampleRate * 0.0015))
  }

  noise() {
    let n = this.seed
    n ^= n << 13
    n ^= n >>> 17
    n ^= n << 5
    this.seed = n
    return n * (1.7320508 / 2147483648)
  }

  process(inputs, outputs, params) {
    const L = outputs[0][0],
      R = outputs[0][1]
    const dt = L.length / sampleRate
    const t = this.time
    this.time += dt
    const s = this.values
    // Slew even the fastest control change on the audio clock.
    for (let i = 0; i < names.length; i++) {
      const k =
        i === 0
          ? 0.17
          : i === 1
            ? 0.083
            : i === 2
              ? 0.068
              : i === 7
                ? 0.007
                : 0.026
      const target = params[names[i]][0]
      s[i] = !t ? target : mix(s[i], target, 1 - Math.exp(-dt / k))
    }
    const chapter = Math.max(0, Math.min(10, s[0]))
    const j = Math.min(9, Math.floor(chapter))
    const u = chapter - j
    const blend = u * u * (3 - 2 * u)
    const color = this.blend
    for (let i = 0; i < color.length; i++)
      color[i] = mix(palette[j][i], palette[j + 1][i], blend)

    // Slow, independent currents. These modulation signals never reach
    // the output directly.
    const breath = sin(0.61 * t + 0.69 * sin(0.29 * t))
    const drift = sin(0.903 * t + 0.48 * sin(0.39 * t))
    const tide = 0.5 + 0.5 * sin(0.91 * t + 0.74 * sin(0.33 * t))
    const phrase = 0.5 + 0.5 * sin(3.85 * t + 1.04 * sin(1.89 * t))
    const turn = sin(0.84 * t + 0.43 * sin(0.55 * t))
    const soft = 0.89 + 0.095 * breath + 0.065 * drift
    const pan = s[1],
      rush = s[2],
      wing = s[3],
      flock = s[4],
      fold = s[5],
      lift = s[6],
      touch = s[7]
    this.throat.tune(402 + 62 * phrase + 25 * drift, 6.5)
    this.mouth.tune(810 + 214 * (1 - phrase) + 45 * breath, 9)
    this.gust.tune(230 + 110 * rush + 28 * breath, 1.35)
    const ruffle = wing * 0.65 + fold * 1.04 + lift * 0.23 + touch * 0.62
    const force = 0.82 * rush + 0.93 * lift + 0.51 * wing
    const space = 0.32 * soft + 0.075 * flock + 0.05 * rush
    const sea = color[6] * (0.28 + 0.71 * tide * tide)
    const dust = color[8] * (0.6 + 0.22 * drift + 0.15 * breath)
    const choir = color[7] * (0.65 + 0.24 * drift)
    const voice = color[5] * (0.56 + 0.42 * phrase)
    const texture = color[9] * (0.46 + 0.32 * drift)
    const volume =
      0.0122 / Math.sqrt(1 + 0.47 * force * force + 0.27 * ruffle * ruffle)
    for (let i = 0; i < L.length; i++) {
      const a = this.noise(),
        b = this.noise(),
        c = this.noise()
      // Uneven creases and small clusters of tearing fibres, softened
      // before they touch the grains of the high register.
      this.flutter += this.attack * (c - this.flutter)
      this.grain += this.flicker * (a - this.grain)
      const fibres = Math.min(
        2.2,
        0.26 + Math.abs(this.grain) * 6 + Math.abs(this.flutter) * 10,
      )
      const pulp = this.sheet.read(c)
      const edge = this.edge.read(b)
      const wind = this.gust.read(b)
      const whisper = this.silk.read(a)
      const horizon =
        soft * (this.low.read(a) * color[0] * 0.73 + whisper * color[1] * 0.61)
      const harmony =
        this.root.read(b) * color[2] +
        this.fifth.read(a) * color[3] +
        this.octave.read(c) * color[4]
      const vowel = this.throat.read(c)
      const lips = this.mouth.read(b)
      const circle = this.vowel.read(a)
      const surf =
        this.foam.read(b) * sea * 0.72 +
        this.dusk.read(c) * color[6] * (0.4 + 0.13 * drift)
      const dry = this.sand.read(a) * dust * (0.62 + 0.35 * fibres)
      const air =
        horizon + soft * harmony + surf + dry + voice * (vowel + 0.42 * lips)
      const paper = (pulp * 0.73 + edge * 0.49) * (ruffle + texture) * fibres
      const sweep =
        wind * (force + 0.05) + whisper * (0.23 * rush + 0.16 * lift) + paper
      const distant = flock * (0.24 * pulp + 0.19 * wind) * fibres
      const spread = (circle * 0.48 - vowel * 0.27) * choir * turn
      const center =
        air + choir * (circle * 0.7 + vowel * 0.49) + sweep + distant
      const side = spread + pan * (sweep + 0.17 * whisper)
      const left = volume * (center - side + space * this.left.read(b))
      const right = volume * (center + side + space * this.right.read(c))
      // Smooth ceiling, including when launch, scroll and a fold coincide.
      L[i] = left / Math.sqrt(1 + left * left * 6)
      R[i] = right / Math.sqrt(1 + right * right * 6)
    }
    return true
  }
}

registerProcessor('paper-air', PaperAir)
