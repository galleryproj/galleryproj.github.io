// Stereo branch of GalleryEarDelay.OnAudioFilterRead. Tap positions stay
// fixed for one line. Only the ear delay follows the listener's movement.
class GalleryEars extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [{name:'side',defaultValue:0,minValue:-1,maxValue:1,automationRate:'k-rate'}];
  }
  constructor() {
    super();
    this.left = new Float32Array(256);
    this.right = new Float32Array(256);
    this.history = new Float32Array(8192);
    this.cursor = this.head = this.filtered = this.delay = this.mix = 0;
    this.a = this.b = this.c = 1;
    this.damping = 1 - Math.exp(-2 * Math.PI * 4100 / sampleRate);
    this.port.onmessage = ({data}) => {
      if (data.stop) { this.finished = true; return; }
      this.left.fill(0);
      this.right.fill(0);
      this.history.fill(0);
      this.filtered = 0;
      this.delay = data.side * .00058 * sampleRate;
      this.mix = data.wet;
      const scale = sampleRate * (.8 + .55 * data.openness);
      this.a = Math.round(.0067 * scale);
      this.b = Math.round(.0119 * scale);
      this.c = Math.round(.0193 * scale);
    };
  }
  tap(data, lag) {
    const n = Math.floor(lag);
    const i = this.cursor - n;
    return data[i & 255] + (data[(i-1) & 255] - data[i & 255]) * (lag-n);
  }
  process(inputs, outputs, params) {
    if (this.finished) return false;
    const input = inputs[0], out = outputs[0];
    const frames = out[0].length;
    const step = (params.side[0] * .00058 * sampleRate - this.delay) / frames;
    for (let i=0;i<frames;i++) {
      const l = input[0] ? input[0][i] : 0;
      const r = input[1] ? input[1][i] : l;
      this.filtered += this.damping * ((l+r)*.5 - this.filtered);
      this.history[this.head] = this.filtered;
      const x = this.history[(this.head-this.a)&8191];
      const y = this.history[(this.head-this.b)&8191];
      const z = this.history[(this.head-this.c)&8191];
      this.head = (this.head+1)&8191;
      this.delay += step;
      this.left[this.cursor] = l;
      this.right[this.cursor] = r;
      out[0][i] = (this.delay>0 ? this.tap(this.left,this.delay) : l) + this.mix*(.25*x+.07*y+.09*z);
      out[1][i] = (this.delay<0 ? this.tap(this.right,-this.delay) : r) + this.mix*(.11*x+.21*y+.09*z);
      this.cursor = (this.cursor+1)&255;
    }
    return true;
  }
}
registerProcessor('gallery-ears',GalleryEars);
