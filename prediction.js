/* Population hearing-threshold calculation transcribed from NIOSH HLSim 4.0.29.0
 * HLSimWeb.Logic.ANSIS344, publicly served 2026-09-17 at
 * https://wwwn.cdc.gov/niosh-mining/HLSimWeb/_framework/HLSimWeb.wasm
 * Educational model; not an individual diagnostic prediction. No CDC endorsement.
 * Float32 intermediates and round-to-even preserve the original managed calculation.
 */
(function (root) {
  'use strict';
  const f = Math.fround;
  const fp = values => values.map(f);
  const a = fp([.003,.003,.003,.003,.0035,.0035,.004,.004,.0055,.005,.007,.006,.0115,.0075,.016,.009,.018,.012,.022,.015]);
  const bi = fp([5.78,5.34,5.34,4.89,4.89,4.89,4.89,4.89,5.34,5.34,5.78,5.34,6.23,5.78,6.67,6.23,7.56,7.12,8.45,8.45]);
  const bu = fp([7.23,6.67,6.67,6.12,6.12,6.12,6.12,6.12,6.67,6.67,7.23,6.67,7.78,7.23,8.34,7.78,9.45,8.9,10.56,10.56]);
  const u = fp([-.033,-.033,-.033,-.02,-.0325,-.045,.012,.025,.019,.019]);
  const v = fp([.11,.11,.11,.07,.068,.066,.037,.025,.024,.024]);
  const L0 = [93,93,93,89,84,80,77,75,77,77];
  const Xi = fp([.033,.033,.033,.02,.07,.016,.029,.016,.028,.028]);
  const Xu = fp([.044,.044,.044,.022,.0265,.031,.007,.005,.013,.013]);
  const Yi = fp([.002,.002,.002,0,0,0,-.01,-.002,-.007,-.007]);
  const Yu = fp([.016,.016,.016,.016,.007,-.002,.016,.009,.008,.008]);
  const frequencies = Object.freeze([125,250,500,1000,1500,2000,3000,4000,6000,8000]);
  const fractiles = Object.freeze([.1,.25,.5,.75,.9]);
  function roundEven(x) {
    const floor = Math.floor(x), part = x - floor;
    return part < .5 ? floor : part > .5 ? floor + 1 : floor % 2 === 0 ? floor : floor + 1;
  }
  function predict({ age = 55, sex = 'male', years = 25, level = 95, fractile = .5, includeAge = true, includeNoise = true } = {}) {
    if (![age,years,level,fractile].every(Number.isFinite)) throw new TypeError('Prediction inputs must be finite numbers.');
    if (![age,years,level].every(Number.isInteger)) throw new TypeError('Age, years and level must be integers.');
    if (age < 18 || age > 100 || years < 0 || years > 100 || level < 0 || level > 150) throw new RangeError('Prediction input is outside the supported app range.');
    if (!fractiles.includes(fractile)) throw new RangeError('Fractile must be 0.1, 0.25, 0.5, 0.75 or 0.9.');
    if (sex !== 'male' && sex !== 'female') throw new RangeError('Sex must be male or female.');
    const ageValue = includeAge ? age : 18;
    const yearsValue = includeNoise ? years : 0;
    const levelValue = includeNoise ? level : 85;
    const sexIndex = sex === 'male' ? 0 : 1;
    const k = fractile === .1 || fractile === .9 ? 1.282 : .675;
    return frequencies.map((frequency, i) => {
      const ai = i * 2 + sexIndex;
      const n50 = f(a[ai] * Math.pow(ageValue - 18, 2));
      let normal = n50;
      if (fractile < .5) normal = f(n50 + k * (bu[ai] + .445 * n50));
      if (fractile > .5) normal = f(n50 - k * (bi[ai] + .356 * n50));
      let noise = 0;
      if (yearsValue > 0) {
        const logYears = f(Math.log10(yearsValue));
        const durationScale = f(Math.log10(yearsValue + 1) / Math.log10(11));
        const delta = f(Math.max(0, levelValue - L0[i]));
        const coefficient = f(u[i] + f(logYears * v[i]));
        const factor = yearsValue <= 9 ? f(durationScale * coefficient) : coefficient;
        const nNoise50 = f(factor * Math.pow(delta, 2));
        const du = f(f(Xu[i] + f(Yu[i] * logYears)) * Math.pow(delta, 2));
        const di = f(f(Xi[i] + f(Yi[i] * logYears)) * Math.pow(delta, 2));
        noise = fractile < .5 ? f(nNoise50 + k * du) : fractile > .5 ? f(nNoise50 - k * di) : nNoise50;
      }
      let threshold = 0;
      if (includeAge && includeNoise) threshold = f(f(normal + noise) - f(f(normal * noise) / 120));
      else if (includeAge) threshold = normal;
      else if (includeNoise) threshold = noise;
      return Math.max(-80, Math.min(12, -roundEven(threshold))) || 0;
    });
  }
  const api = Object.freeze({predict, frequencies, fractiles, sourceVersion:'4.0.29.0', documentedNoiseRange: Object.freeze({years:[0,40],level:[75,100]})});
  root.HearingPrediction = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
