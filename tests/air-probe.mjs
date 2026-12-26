// Tap the final ambient gain, not the independent microphone or call graph.
export function observeAir() {
  window.air = null
  const connect = AudioWorkletNode.prototype.connect
  AudioWorkletNode.prototype.connect = function (target, ...args) {
    if (this.parameters.has('flock')) {
      const meter = this.context.createAnalyser()
      meter.fftSize = 2048
      target.connect(meter)
      const samples = new Float32Array(meter.fftSize)
      window.air = {
        ctx: this.context,
        params: this.parameters,
        amplitude() {
          meter.getFloatTimeDomainData(samples)
          return Math.max(...samples.map(Math.abs))
        },
        gain: target.gain,
        failed: false,
      }
      this.addEventListener('processorerror', () => (air.failed = true))
    }
    return connect.call(this, target, ...args)
  }
}

export async function audible(p) {
  await p.waitForFunction(
    () =>
      window.air &&
      !air.failed &&
      air.ctx.state === 'running' &&
      air.gain.value > 0.7 &&
      air.amplitude() > 0.001,
    null,
    { timeout: 8000 },
  )
}
export async function quiet(p) {
  await p.waitForFunction(
    () => window.air && air.gain.value === 0 && air.ctx.state === 'suspended',
    null,
    { timeout: 3500 },
  )
}
