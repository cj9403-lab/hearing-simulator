/* Hearing Loss Studio audio engine. Standalone; no network or dependencies.
 * Filter topology follows the effective CDC/NIOSH HLSimWeb hlsim.js cascade.
 * This is a frequency-attenuation demonstration, not a clinical model.
 */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HearingAudio = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';
  var FREQUENCIES = Object.freeze([125, 250, 500, 1000, 1500, 2000, 3000, 4000, 6000, 8000]);
  // The reference assigns the last filter's .Q, not .Q.value, leaving it at12.
  var FILTER_Q = Object.freeze([24, 12, 12, 12, 12, 12, 12, 12, 12, 12]);
  var MAX_DURATION = 120;

  function numeric(value, min, max, label) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
      throw new RangeError(label + ' 必須是 ' + min + ' 至 ' + max + ' 之間的有限數值。');
    }
    return value;
  }

  function validateGains(gainsDb) {
    if (gainsDb === undefined) return FREQUENCIES.map(function () { return 0; });
    if ((!Array.isArray(gainsDb) && !ArrayBuffer.isView(gainsDb)) || gainsDb.length !== FREQUENCIES.length) {
      throw new TypeError('必須提供 10 個頻率的衰減值。');
    }
    return Array.from(gainsDb, function (value) { return numeric(value, -120, 12, '頻率增益'); });
  }

  function validateBuffer(buffer) {
    if (!buffer || typeof buffer.getChannelData !== 'function' ||
        !Number.isInteger(buffer.numberOfChannels) || buffer.numberOfChannels < 1 || buffer.numberOfChannels > 32 ||
        !Number.isInteger(buffer.length) || buffer.length < 1 ||
        !Number.isFinite(buffer.sampleRate) || buffer.sampleRate <= 0) {
      throw new TypeError('音訊資料無效，請重新選取音檔。');
    }
    return buffer;
  }

  function validateRenderOptions(options) {
    if (!options || typeof options !== 'object') throw new TypeError('缺少模擬設定。');
    var duration = numeric(options.duration, Number.MIN_VALUE, MAX_DURATION, '輸出秒數');
    var sampleRate = options.sampleRate === undefined ? 48000 : options.sampleRate;
    if (sampleRate !== 44100 && sampleRate !== 48000) throw new RangeError('取樣率必須為 44100 或 48000 Hz。');
    if (!Array.isArray(options.tracks) || options.tracks.length < 1 || options.tracks.length > 16) {
      throw new RangeError('請選取 1 至 16 個音軌。');
    }
    var tracks = options.tracks.map(function (track) {
      if (!track || typeof track !== 'object') throw new TypeError('音軌設定無效。');
      return { buffer: validateBuffer(track.buffer), gain: numeric(track.gain === undefined ? 1 : track.gain, 0, 4, '音軌音量') };
    });
    var loop = options.loop === undefined ? false : options.loop;
    if (typeof loop !== 'boolean') throw new TypeError('循環播放設定必須是布林值。');
    return {
      tracks: tracks,
      gainsDb: validateGains(options.gainsDb),
      duration: duration,
      sampleRate: sampleRate,
      loop: loop,
      masterGain: numeric(options.masterGain === undefined ? 1 : options.masterGain, 0, 4, '主音量')
    };
  }

  function createFilterChain(ctx, input, gainsDb, destination) {
    var values = validateGains(gainsDb);
    if (!ctx || typeof ctx.createBiquadFilter !== 'function' || !input || typeof input.connect !== 'function') {
      throw new TypeError('音訊處理環境尚未就緒。');
    }
    var filters = FREQUENCIES.map(function (frequency, index) {
      var filter = ctx.createBiquadFilter();
      filter.type = 'peaking';
      filter.frequency.value = frequency;
      filter.Q.value = FILTER_Q[index];
      filter.gain.value = values[index];
      return filter;
    });
    input.connect(filters[0]);
    for (var i = 0; i < filters.length - 1; i++) filters[i].connect(filters[i + 1]);
    var output = filters[filters.length - 1];
    if (destination) output.connect(destination);
    return {
      input: input,
      output: output,
      filters: filters,
      disconnect: function () {
        try { input.disconnect(filters[0]); } catch (_) { /* Already disconnected. */ }
        filters.forEach(function (filter) { filter.disconnect(); });
      }
    };
  }

  async function render(options) {
    var opts = validateRenderOptions(options);
    var OfflineContext = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    if (!OfflineContext) throw new Error('此瀏覽器不支援離線音訊運算，請使用新版 Chrome 或 Edge。');
    var frames = Math.max(1, Math.round(opts.duration * opts.sampleRate));
    var ctx = new OfflineContext(2, frames, opts.sampleRate);
    var mix = ctx.createGain();
    mix.gain.value = opts.masterGain;
    // Filtering a linear sum is equivalent to summing equally filtered tracks.
    createFilterChain(ctx, mix, opts.gainsDb, ctx.destination);
    opts.tracks.forEach(function (track) {
      var source = ctx.createBufferSource();
      var gain = ctx.createGain();
      source.buffer = track.buffer;
      source.loop = opts.loop;
      gain.gain.value = track.gain;
      source.connect(gain);
      gain.connect(mix);
      source.start(0);
    });
    // No normalization, limiter, or automatic volume changes: preserve A/B levels.
    return ctx.startRendering();
  }

  function scanPeaks(buffer) {
    validateBuffer(buffer);
    var peak = 0;
    var clippedSamples = 0;
    var nonFiniteSamples = 0;
    for (var channel = 0; channel < buffer.numberOfChannels; channel++) {
      var data = buffer.getChannelData(channel);
      if (!data || data.length !== buffer.length) throw new TypeError('音訊資料長度不一致。');
      for (var frame = 0; frame < data.length; frame++) {
        var sample = data[frame];
        if (!Number.isFinite(sample)) { nonFiniteSamples++; continue; }
        var absolute = Math.abs(sample);
        if (absolute > peak) peak = absolute;
        if (absolute > 1) clippedSamples++;
      }
    }
    return {
      peak: nonFiniteSamples ? Infinity : peak,
      peakDbFS: nonFiniteSamples ? Infinity : peak === 0 ? -Infinity : 20 * Math.log10(peak),
      clippedSamples: clippedSamples,
      nonFiniteSamples: nonFiniteSamples,
      hasClipping: clippedSamples > 0 || nonFiniteSamples > 0
    };
  }

  function encodeWav(buffer) {
    validateBuffer(buffer);
    if (buffer.numberOfChannels > 2) throw new RangeError('WAV 匯出只接受單聲道或立體聲資料。');
    if (!Number.isInteger(buffer.sampleRate)) throw new RangeError('WAV 取樣率必須是整數。');
    var dataSize = buffer.length * 4;
    if (dataSize + 36 > 0xffffffff) throw new RangeError('音訊過長，超過 WAV 格式限制。');
    var left = buffer.getChannelData(0);
    var right = buffer.getChannelData(buffer.numberOfChannels === 1 ? 0 : 1);
    if (left.length !== buffer.length || right.length !== buffer.length) throw new TypeError('音訊資料長度不一致。');
    var out = new ArrayBuffer(44 + dataSize);
    var view = new DataView(out);
    function ascii(offset, text) {
      for (var i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
    }
    ascii(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    ascii(8, 'WAVE');
    ascii(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 2, true);
    view.setUint32(24, buffer.sampleRate, true);
    view.setUint32(28, buffer.sampleRate * 4, true);
    view.setUint16(32, 4, true);
    view.setUint16(34, 16, true);
    ascii(36, 'data');
    view.setUint32(40, dataSize, true);
    for (var frame = 0; frame < buffer.length; frame++) {
      for (var channel = 0; channel < 2; channel++) {
        var sample = channel === 0 ? left[frame] : right[frame];
        if (!Number.isFinite(sample)) throw new RangeError('音訊包含無效數值，無法匯出。');
        sample = Math.max(-1, Math.min(1, sample));
        view.setInt16(44 + frame * 4 + channel * 2, Math.round(sample * (sample < 0 ? 32768 : 32767)), true);
      }
    }
    return out;
  }

  function getFrequencyResponse(gainsDb, frequenciesHz, sampleRate) {
    var values = validateGains(gainsDb);
    sampleRate = sampleRate === undefined ? 48000 : numeric(sampleRate, 16001, 384000, '取樣率');
    if (!Array.isArray(frequenciesHz) && !ArrayBuffer.isView(frequenciesHz)) throw new TypeError('請提供要評估的頻率。');
    var probes = Array.from(frequenciesHz, function (f) { return numeric(f, 0, sampleRate / 2, '評估頻率'); });
    var coefficients = FREQUENCIES.map(function (frequency, i) {
      var A = Math.pow(10, values[i] / 40);
      var omega = 2 * Math.PI * frequency / sampleRate;
      var alpha = Math.sin(omega) / (2 * FILTER_Q[i]);
      var cosine = Math.cos(omega);
      return { b: [1 + alpha * A, -2 * cosine, 1 - alpha * A], a: [1 + alpha / A, -2 * cosine, 1 - alpha / A] };
    });
    function norm(coeff, omega) {
      var real = coeff[0] + coeff[1] * Math.cos(omega) + coeff[2] * Math.cos(2 * omega);
      var imaginary = -coeff[1] * Math.sin(omega) - coeff[2] * Math.sin(2 * omega);
      return Math.hypot(real, imaginary);
    }
    var magnitude = probes.map(function (frequency) {
      var omega = 2 * Math.PI * frequency / sampleRate;
      return coefficients.reduce(function (total, coeff) { return total * norm(coeff.b, omega) / norm(coeff.a, omega); }, 1);
    });
    return { magnitude: magnitude, db: magnitude.map(function (m) { return 20 * Math.log10(m); }) };
  }

  return Object.freeze({
    FREQUENCIES: FREQUENCIES,
    FILTER_Q: FILTER_Q,
    MAX_DURATION: MAX_DURATION,
    validateGains: validateGains,
    validateRenderOptions: validateRenderOptions,
    createFilterChain: createFilterChain,
    render: render,
    scanPeaks: scanPeaks,
    encodeWav: encodeWav,
    getFrequencyResponse: getFrequencyResponse
  });
});
