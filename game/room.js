// This scene has one spatial dialogue source, non-looping 2D steps and
// looping 2D music. Leave Unity's music and its ducking completely alone.
(() => {
  const impulses = Array.from({length:10}, (_,i) =>
    fetch('room/'+i+'.wav').then(r => {
      if (!r.ok) throw Error('Missing room response '+i);
      return r.arrayBuffer();
    }).catch(error => { console.warn(error); return null; })
  );
  let context, responses, channels = [], serial = -1;
  let ears, lineId, previousSide;
  const attached = new WeakMap();
  const voice = {}, floor = {};

  async function init(ctx) {
    context = ctx;
    const processor = ctx.audioWorklet?.addModule('ears.js').then(() => {
      ears = new AudioWorkletNode(ctx,'gallery-ears',{outputChannelCount:[2]});
      ears.connect(ctx.destination);
    }).catch(error => console.warn('Gallery ears',error));
    const data = await Promise.all(impulses.map(async file => {
      const bytes = await file;
      return bytes && ctx.decodeAudioData(bytes);
    }));
    await processor;
    responses = data;
  }

  // The stored impulse has 16x gain for PCM precision. It contains only
  // reflections. Switch responses smoothly as the room opens up.
  function setRoom(bus, index) {
    if (bus.index === index || !responses[index]) return;
    if (!bus.input) {
      bus.input = context.createGain();
      bus.input.channelCount = 1;
      bus.input.channelCountMode = 'explicit';
    }
    const now = context.currentTime;
    const last = bus.path;
    const filter = context.createConvolver();
    filter.normalize = false;
    filter.buffer = responses[index];
    const level = context.createGain();
    level.gain.value = last ? 0 : 1/16;
    bus.input.connect(filter).connect(level).connect(context.destination);
    if (last) {
      level.gain.linearRampToValueAtTime(1/16,now+.12);
      last.level.gain.cancelScheduledValues(now);
      last.level.gain.setTargetAtTime(0,now,.04);
      setTimeout(() => {
        bus.input.disconnect(last.filter);
        last.filter.disconnect();
        last.level.disconnect();
      },400);
    }
    bus.index = index;
    bus.path = {filter,level};
  }

  function tick(audio,openness,side,wet,roomLevel,dryLevel,line) {
    if (!context) {
      init(audio.audioContext).catch(error => console.warn('Gallery acoustics',error));
      return;
    }
    if (!responses) return;
    if (serial !== audio.audioInstanceIdCounter) {
      serial = audio.audioInstanceIdCounter;
      channels = Object.values(audio.audioInstances).filter(c => c?.gain && c.panner);
    }
    const zone = Math.max(0,Math.min(4,Math.round(openness*4)));
    for (const channel of channels) {
      const source = channel.source;
      if (!source || source.isPausedMockNode || source.loop || channel.loop) continue;
      const spatial = channel.spatialBlendLevel > 0;
      const bus = spatial ? voice : floor;
      const base = spatial ? 0 : 5;
      if (!bus.input || Math.abs(openness*4-(bus.index-base)) > .60) setRoom(bus,zone+base);
      if (!bus.input) continue;
      if (attached.get(channel) !== source) {
        // Unity reconnects gain to destination for every play and resume.
        // Tapping a new source here avoids reusing effects on a music channel.
        if (spatial && ears) {
          channel.gain.connect(ears);
          channel.gain.disconnect(context.destination);
        }
        if (spatial) source.connect(bus.input);
        else channel.gain.connect(bus.input);
        attached.set(channel,source);
      }
      if (!spatial) continue;
      const gain = dryLevel > 0 ? roomLevel * channel.gain.gain.value / dryLevel : 0;
      if (gain !== voice.send) {
        if (voice.send === undefined || !gain) voice.input.gain.setValueAtTime(gain,context.currentTime);
        else voice.input.gain.setTargetAtTime(gain,context.currentTime,.008);
        voice.send = gain;
      }
      if (ears && line !== lineId) {
        ears.port.postMessage({side,wet,openness});
        lineId = line;
      }
      if (ears && side !== previousSide) {
        ears.parameters.get('side').value = side;
        previousSide = side;
      }
    }
  }
  window.galleryRoom = (...params) => {
    try { tick(...params); }
    catch (error) {
      console.warn('Gallery audio routing',error);
      window.galleryRoom = null;
    }
  };
})();
