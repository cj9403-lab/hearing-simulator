/* Original procedural listening environments, generated offline without external services.
 * Appliance / environmental layers are synthesized illustrations, not field recordings.
 * Speech layers use existing bundled samples, with explicit per-speaker counts.
 * Old spatial scenes remain hidden for legacy project restoration only.
 */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HearingEnvironments = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';
  var SR = 32000, DURATION = 16, FRAMES = SR * DURATION, CROSSFADE = 4800;
  var TOTAL = FRAMES + CROSSFADE, TAU = Math.PI * 2;
  // Illustrative teaching preset requested for this app, not a universal head-shadow value.
  var REAR_LEVEL_DB = -6, REAR_GAIN = Math.pow(10, REAR_LEVEL_DB / 20);
  var mixed = 'babble-male-female';
  var catalog = [
    ['restaurant', '餐廳：交談與餐具聲', '公共場所', [mixed], '交談素材加上合成餐具碰撞、室內背景聲。'],
    ['classroom', '教室：小組討論與移動聲', '公共場所', ['babble-male', 'babble-female'], '交談素材加上合成椅子移動、桌面碰撞聲。'],
    ['cafe', '咖啡廳：交談與咖啡機聲', '公共場所', [mixed], '交談素材加上合成咖啡機、杯盤聲。'],
    ['office', '辦公室：交談與鍵盤聲', '公共場所', ['male', 'female'], '較遠的說話素材加上合成鍵盤、通風聲。'],
    ['hallway', '走廊：交談與腳步聲', '公共場所', [mixed], '帶回音的交談素材加上合成腳步聲。'],
    ['shopping', '商場：人群與推車聲', '公共場所', [mixed], '多層交談素材加上合成推車、室內低鳴聲。'],
    ['station', '車站：候車人聲與列車聲', '公共場所', [mixed], '台灣國語人聲搭配合成列車與提示聲。'],
    ['convenience', '超商：交談、冰櫃與結帳聲', '公共場所', [mixed], '台灣國語人聲搭配合成冰櫃及掃碼聲。'],
    ['hypermarket', '賣場：人群、推車與結帳聲', '公共場所', [mixed], '台灣國語人聲搭配合成推車及結帳聲。'],
    ['traffic', '街道：車輛來往', '交通', [], '合成車輛駛近、經過與遠離的引擎和輪胎聲。'],
    ['bus', '公車：行駛與煞車聲', '交通', [], '合成低頻引擎、車體震動與間歇氣煞聲。'],
    ['train', '火車：行駛與軌道聲', '交通', [], '合成車輪規律撞擊、馬達與行駛聲。'],
    ['rain', '雨天：連續雨聲與水滴', '戶外與用水', [], '合成連續雨聲與不規則水滴碰撞聲。'],
    ['wind', '戶外：風與樹葉沙沙聲', '戶外與用水', [], '合成起伏風聲與高頻樹葉摩擦聲。'],
    ['hairdryer', '家電：吹風機', '居家', [], '合成高速馬達與較高頻的連續出風聲。'],
    ['rangehood', '廚房：抽油煙機', '居家', [], '合成低頻風機、馬達與穩定吸風聲。'],
    ['washingmachine', '家電：洗衣機', '居家', [], '合成洗衣滾筒、週期震動與水流翻動聲。'],
    ['vacuum', '家電：吸塵器', '居家', [], '合成馬達嗡鳴、高頻吸氣與軟管氣流聲。'],
    ['fan', '家電：電風扇', '居家', [], '合成扇葉拍動、馬達和緩慢起伏的風聲。'],
    ['airconditioner', '家電：冷氣運轉', '居家', [], '合成低頻壓縮機與柔和、穩定的出風聲。'],
    ['water', '廚房：水龍頭流水', '戶外與用水', [], '合成連續流水、濺水與水槽共鳴聲。'],
    ['dishes', '廚房：清洗餐具', '居家', [], '合成間歇流水、碗盤與金屬餐具碰撞聲。'],
    ['television', '居家：電視談話聲', '居家', ['male', 'female'], '男女說話素材交替出現，加上房間回音與背景聲。'],
    ['playground', '公共空間：人群與球場聲', '公共場所', ['babble-male', 'babble-female'], '交談素材加上合成球體彈跳、腳步與戶外風聲。']
  ].map(function (row) {
    return Object.freeze({id:'env-' + row[0], name:row[1], group:row[2], kind:'synthetic', sourceIds:Object.freeze(row[3]), description:row[4] + '（合成情境）'});
  });
  var legacyCatalog = [];
  ['left', 'right', 'front', 'back', 'surround'].forEach(function (direction, index) {
    var names = ['左方', '右方', '前方', '後方', '四周'];
    var description = '已模擬一群人從' + names[index] + '傳來的交談聲；選取後會與關注的聲音混音。建議戴耳機，前後方向感因人而異。';
    if (direction === 'back') description += '後方範例預設比前方小聲，可再調整背景音量。';
    if (direction === 'surround') description += '四個方向同時有人聲，其中後方人聲預設較小聲。';
    legacyCatalog.push(Object.freeze({id:'spatial-' + direction, name:'舊版：一群人在' + names[index] + '交談', group:'舊版專案素材', kind:'spatial', sourceIds:Object.freeze(['babble-male', 'babble-female']), relativeLevelDb:direction === 'back' ? REAR_LEVEL_DB : 0, description:description}));
  });
  Object.freeze(legacyCatalog);
  [
    ['man-1','1 位男性說話',1,0,0],['men-2','2 位男性說話',2,0,0],['men-3','3 位男性說話',3,0,0],
    ['woman-1','1 位女性說話',0,1,0],['women-2','2 位女性說話',0,2,0],['women-3','3 位女性說話',0,3,0],
    ['child-1','1 位兒童說話',0,0,1],['children-2','2 位兒童說話',0,0,2],['children-3','3 位兒童說話',0,0,3],
    ['man-woman','1 位男性＋1 位女性',1,1,0],['men-children','2 位男性＋3 位兒童',2,0,3],
    ['mixed','男性、女性與兒童各 2 位',2,2,2]
  ].forEach(function(row){
    var counts=Object.freeze({men:row[2],women:row[3],children:row[4]});
    var sources=[];if(row[2])sources.push('male');if(row[3])sources.push('female');if(row[4])sources.push('child');
    catalog.push(Object.freeze({id:'people-'+row[0],name:row[1]+(row[4]?'（模擬童聲）':''),group:'人聲與人數',kind:'people',people:counts,sourceIds:Object.freeze(sources),description:'台灣國語合成人聲；小孩為成人聲音變調製作的合成兒童聲（模擬童聲），非兒童實錄。人數代表同時混入的人聲軌數。'}));
  });
  Object.freeze(catalog);

  function seedFrom(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function random(seed) {
    return function () { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };
  }
  function pair(n) { return [new Float32Array(n || TOTAL), new Float32Array(n || TOTAL)]; }
  function panGains(pan) { var angle = (pan + 1) * Math.PI / 4; return [Math.cos(angle), Math.sin(angle)]; }
  function modAt(t, mod) { return mod ? Math.max(0, 1 + mod.depth * Math.sin(TAU * mod.rate * t + (mod.phase || 0))) : 1; }

  // Noise band endpoints are implemented by two one-pole lowpasses in series/difference.
  function noise(out, rng, amount, low, high, mod, pan) {
    var a = 1 - Math.exp(-TAU * Math.min(high || 14000, 15000) / SR);
    var b = low ? 1 - Math.exp(-TAU * low / SR) : 0;
    var gl = panGains(pan || 0), lp = [0,0], lower = [0,0];
    for (var i = 0; i < TOTAL; i++) {
      var scale = amount * modAt(i / SR, mod);
      for (var c = 0; c < 2; c++) {
        lp[c] += a * ((rng() * 2 - 1) - lp[c]);
        lower[c] += b * (lp[c] - lower[c]);
        out[c][i] += (lp[c] - (b ? lower[c] : 0)) * scale * gl[c];
      }
    }
  }
  function tone(out, frequency, amount, mod, pan, wobble) {
    var g = panGains(pan || 0), phase = 0;
    for (var i = 0; i < TOTAL; i++) {
      var t = i / SR;
      phase += TAU * frequency * (1 + (wobble ? wobble.depth * Math.sin(TAU * wobble.rate * t) : 0)) / SR;
      var s = Math.sin(phase) * amount * modAt(t, mod);
      out[0][i] += s * g[0]; out[1][i] += s * g[1];
    }
  }
  function hit(out, rng, start, duration, kind, amount, pan) {
    var first = Math.floor(start * SR), count = Math.min(Math.ceil(duration * SR), TOTAL - first), g = panGains(pan || 0);
    var f = kind === 'dish' ? 1600 + rng() * 1200 : kind === 'key' ? 1100 + rng() * 700 : kind === 'drop' ? 800 + rng() * 2200 : 65 + rng() * 100;
    var last = 0;
    for (var j = 0; j < count; j++) {
      var t = j / SR, env = Math.exp(-t * (kind === 'dish' ? 15 : kind === 'drop' ? 35 : kind === 'scrape' ? 7 : 28));
      var w = rng() * 2 - 1, s;
      if (kind === 'dish') s = 0.5 * Math.sin(TAU * f * t) + 0.28 * Math.sin(TAU * f * 1.427 * t) + 0.14 * Math.sin(TAU * f * 2.113 * t) + 0.1 * w;
      else if (kind === 'key') s = (w - last) * 0.7 + 0.2 * Math.sin(TAU * f * t);
      else if (kind === 'scrape') s = w * (0.65 + 0.35 * Math.sin(TAU * 31 * t)) + 0.3 * Math.sin(TAU * (320 + 95 * t) * t);
      else if (kind === 'drop') s = 0.7 * Math.sin(TAU * (f * t + 2000 * t * t)) + 0.25 * w;
      else s = Math.sin(TAU * f * t) + 0.25 * w * Math.exp(-t * 70);
      // Short attack prevents hard sample jumps without erasing transients.
      s *= amount * env * Math.min(1, t / 0.0015);
      out[0][first+j] += s * g[0]; out[1][first+j] += s * g[1]; last = w;
    }
  }
  function events(out, rng, kind, perSecond, amount, duration) {
    var t = 0.08 + rng() * 0.3;
    while (t < DURATION + CROSSFADE / SR) {
      hit(out, rng, t, duration || 0.35, kind, amount * (0.55 + rng() * 0.7), rng() * 1.7 - 0.85);
      t += (0.3 + rng() * 1.4) / perSecond;
    }
  }
  function sourceMono(buffer) {
    if (!buffer || !buffer.length || !buffer.sampleRate || typeof buffer.getChannelData !== 'function') throw new TypeError('人聲素材無效。');
    var result = new Float32Array(buffer.length), power = 0;
    for (var c = 0; c < buffer.numberOfChannels; c++) {
      var channel = buffer.getChannelData(c);
      for (var i = 0; i < result.length; i++) result[i] += channel[i] / buffer.numberOfChannels;
    }
    for (var j = 0; j < result.length; j++) power += result[j] * result[j];
    var gain = Math.min(8, 0.2 / Math.max(0.005, Math.sqrt(power / result.length)));
    for (var k = 0; k < result.length; k++) result[k] *= gain;
    var fade = Math.min(Math.floor(0.04 * buffer.sampleRate), Math.floor(result.length / 8));
    if (fade > 0) {
      var loop = result.slice(0, result.length - fade);
      for (var n = 0; n < fade; n++) {
        var progress = n / fade;
        loop[n] = result[result.length - fade + n] * (1 - progress) + result[n] * progress;
      }
      result = loop;
    }
    return {data:result, sampleRate:buffer.sampleRate};
  }
  function sample(source, seconds) {
    var data = source.data, position = ((seconds * source.sampleRate) % data.length + data.length) % data.length;
    var index = Math.floor(position), frac = position - index;
    var value = data[index] * (1 - frac) + data[(index + 1) % data.length] * frac;
    return value;
  }
  function speech(out, source, amount, pan, offset, cutoff, echoes, modulation) {
    var gain = panGains(pan || 0), lp = 0, a = 1 - Math.exp(-TAU * (cutoff || 7000) / SR);
    for (var i = 0; i < TOTAL; i++) {
      var t = i / SR, s = sample(source, t + (offset || 0));
      if (echoes) s += 0.22 * sample(source, t + (offset || 0) - 0.077) + 0.12 * sample(source, t + (offset || 0) - 0.139);
      lp += a * (s - lp); s = lp * amount * modAt(t, modulation);
      out[0][i] += s * gain[0]; out[1][i] += s * gain[1];
    }
  }
  function finish(out, ctx, outputGain) {
    var result = ctx.createBuffer(2, FRAMES, SR), peak = 0, power = 0;
    for (var c = 0; c < 2; c++) {
      var mean = 0;
      for (var i = 0; i < CROSSFADE; i++) {
        var progress = i / CROSSFADE;
        out[c][i] = out[c][FRAMES + i] * (1 - progress) + out[c][i] * progress;
      }
      for (var j = 0; j < FRAMES; j++) mean += out[c][j];
      mean /= FRAMES;
      for (var k = 0; k < FRAMES; k++) {
        out[c][k] -= mean;
        if (!Number.isFinite(out[c][k])) throw new Error('環境聲音產生失敗。');
        peak = Math.max(peak, Math.abs(out[c][k])); power += out[c][k] * out[c][k];
      }
    }
    var rms = Math.sqrt(power / (2 * FRAMES));
    // One common gain preserves interaural differences; peak headroom protects later mixing.
    var gain = Math.min(0.74 / Math.max(peak, 1e-8), 0.12 / Math.max(rms, 1e-8)) * (outputGain === undefined ? 1 : outputGain);
    for (var channel = 0; channel < 2; channel++) {
      var target = result.getChannelData(channel);
      for (var n = 0; n < FRAMES; n++) target[n] = out[channel][n] * gain;
    }
    return result;
  }
  function validateCounts(value){
    if(!value||typeof value!=='object')throw new TypeError('請設定男性、女性與兒童人數。');
    var counts={};
    ['men','women','children'].forEach(function(key){var n=value[key]===undefined?0:value[key];if(!Number.isInteger(n)||n<0||n>5)throw new RangeError('每類人數請設定為 0 至 5 的整數。');counts[key]=n;});
    var total=counts.men+counts.women+counts.children;
    if(total<1||total>10)throw new RangeError('總人數請設定為 1 至 10 人。');
    return counts;
  }
  async function createCrowd(value,ctx,getSourceBuffer){
    var counts=validateCounts(value);
    if(!ctx||typeof ctx.createBuffer!=='function')throw new TypeError('音訊環境尚未就緒。');
    if(typeof getSourceBuffer!=='function')throw new TypeError('此情境需要內建人聲素材。');
    var prepared=new Map();
    function get(id){if(!prepared.has(id))prepared.set(id,Promise.resolve().then(function(){return getSourceBuffer(id);}).then(sourceMono));return prepared.get(id);}
    var childVoiceMode=counts.children?'synthetic':'none';
    var banks={men:['male','male-2'],women:['female','female-2'],children:['child','child-2','child-3']};
    var preparedBanks={};
    for(var kind of ['men','women','children']){
      preparedBanks[kind]=await Promise.all(banks[kind].slice(0,Math.min(counts[kind],banks[kind].length)).map(async function(id){return {id:id,source:await get(id)};}));
    }
    var out=pair(),speakers=[],rng=random(seedFrom('people:'+counts.men+':'+counts.women+':'+counts.children));
    ['men','women','children'].forEach(function(kind){
      for(var person=0;person<counts[kind];person++){
        var item=preparedBanks[kind][person%preparedBanks[kind].length],source=item.source;
        var rate=0.98+rng()*0.04,offset=rng()*2+speakers.length*0.71;
        var period=5.5+rng()*2,pause=0.6+rng()*0.7,phase=person*2.1;
        var filter=1-Math.exp(-TAU*(kind==='children'?8500:6500)/SR),low=0;
        speakers.push(Object.freeze({type:kind,sourceId:item.id,rate:rate,offsetSeconds:offset}));
        for(var i=0;i<TOTAL;i++){
          var time=i/SR,cycle=(time+phase)%period,active=period-pause;
          var gate=cycle<active?Math.min(1,cycle/0.08,(active-cycle)/0.12):0;
          low+=filter*(sample(source,time*rate+offset)-low);
          out[0][i]+=low*gate*Math.SQRT1_2;out[1][i]+=low*gate*Math.SQRT1_2;
        }
      }
    });
    var result=finish(out,ctx);
    result.hearingPeople=Object.freeze({counts:Object.freeze(counts),total:speakers.length,childVoiceMode:childVoiceMode,speakers:Object.freeze(speakers),description:'台灣國語合成人聲；小孩由成人聲音變調合成（模擬童聲），非兒童實錄。人數代表模擬人聲軌數；超過兩男、兩女或三小孩時會重用聲音素材。'});
    return result;
  }
  function positions(direction) {
    if (direction === 'surround') return [[-1,0,0], [1,0,0], [0,0,-1], [0,0,1]];
    var one = direction === 'left' ? [-1,0,0] : direction === 'right' ? [1,0,0] : direction === 'back' ? [0,0,1] : [0,0,-1];
    return [one, one];
  }
  async function spatial(direction, ctx, voices) {
    var coords = positions(direction), Offline = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    if (Offline) {
      // Browser HRTF supplies head shadow, interaural delay and direction-dependent spectra.
      var offline = new Offline(2, TOTAL, SR);
      coords.forEach(function (pos, index) {
        var source = offline.createBufferSource(), mono = offline.createBuffer(1, TOTAL, SR), pcm = mono.getChannelData(0);
        var voice = voices[index % voices.length], offset = index * 2.731;
        var positionGain = direction === 'surround' && pos[2] > 0 ? REAR_GAIN : 1;
        for (var i = 0; i < TOTAL; i++) pcm[i] = sample(voice, i / SR + offset) * (0.78 + 0.16 * Math.sin(TAU * 0.2 * i / SR + index)) * positionGain;
        source.buffer = mono;
        var panner = offline.createPanner();
        panner.panningModel = 'HRTF'; panner.distanceModel = 'inverse'; panner.refDistance = 1; panner.rolloffFactor = 0;
        if (panner.positionX) {panner.positionX.value = pos[0]; panner.positionY.value = pos[1]; panner.positionZ.value = pos[2];}
        else panner.setPosition(pos[0], pos[1], pos[2]);
        source.connect(panner); panner.connect(offline.destination); source.start(0);
      });
      var rendered = await offline.startRendering(), nativeOut = pair();
      nativeOut[0].set(rendered.getChannelData(0)); nativeOut[1].set(rendered.getChannelData(1));
      return finish(nativeOut, ctx, direction === 'back' ? REAR_GAIN : 1);
    }
    // Dependency-free fallback. Used in tests or browsers without offline HRTF support.
    var out = pair();
    coords.forEach(function (pos, index) {
      var pan = pos[0] * 0.8, gain = panGains(pan), farSide = pan < 0 ? 1 : 0;
      var delay = Math.round(Math.abs(pan) * SR * 0.0006), lp = [0,0], voice = voices[index % voices.length];
      var positionGain = direction === 'surround' && pos[2] > 0 ? REAR_GAIN : 1;
      for (var i = 0; i < TOTAL; i++) {
        for (var c = 0; c < 2; c++) {
          var s = sample(voice, (i - (c === farSide ? delay : 0)) / SR + index * 2.731);
          var cutoff = pos[2] > 0 ? 2800 : c === farSide && pan ? 3500 : 8500;
          var a = 1 - Math.exp(-TAU * cutoff / SR); lp[c] += a * (s - lp[c]);
          var reflection = pos[2] > 0 ? 0.15 * sample(voice, i / SR + index * 2.731 - 0.009) : 0;
          out[c][i] += (lp[c] + reflection) * gain[c] * positionGain;
        }
      }
    });
    return finish(out, ctx, direction === 'back' ? REAR_GAIN : 1);
  }
  function signal(out,start,hz,duration,amount){
    var first=Math.floor(start*SR),length=Math.min(TOTAL-first,Math.floor(duration*SR));
    for(var i=0;i<length;i++){var t=i/SR,env=Math.min(1,t/.008)*Math.min(1,(duration-t)/.035);var sample=Math.sin(TAU*hz*t)*env*amount;out[0][first+i]+=sample;out[1][first+i]+=sample;}
  }
  function synthesize(id, voices) {
    var out = pair(), rng = random(seedFrom(id)), slow = {rate:0.17,depth:0.3};
    switch (id) {
      case 'restaurant':
        speech(out, voices[0], 0.9,-0.35,0,4500,true); speech(out, voices[0],0.6,0.55,3.21,3700,true);
        noise(out,rng,0.10,80,1800); events(out,rng,'dish',2,0.16); break;
      case 'classroom':
        speech(out,voices[0],0.85,-0.55,0,6000,true); speech(out,voices[1],0.8,0.5,2.1,6000,true);
        events(out,rng,'scrape',0.65,0.13,0.6); events(out,rng,'thud',1.2,0.1); break;
      case 'cafe':
        speech(out,voices[0],0.65,-0.25,1,3600,true); noise(out,rng,0.20,1300,9500,{rate:0.12,depth:0.95},0.6);
        tone(out,385,0.045,{rate:0.12,depth:0.95},0.6); events(out,rng,'dish',1.1,0.16); break;
      case 'office':
        speech(out,voices[0],0.38,-0.7,0,2700,true,{rate:0.19,depth:0.9}); speech(out,voices[1],0.35,0.6,2,2700,true,{rate:0.23,depth:0.9});
        noise(out,rng,0.08,0,1800); events(out,rng,'key',9,0.1,0.10); break;
      case 'hallway':
        speech(out,voices[0],0.75,-0.4,2,3200,true); speech(out,voices[0],0.3,0.5,2.16,2500,true);
        events(out,rng,'thud',2.5,0.15,0.18); break;
      case 'shopping':
        speech(out,voices[0],0.75,-0.6,0,4300,true); speech(out,voices[0],0.75,0.6,4.7,4300,true);
        noise(out,rng,0.13,0,1000,slow); events(out,rng,'scrape',0.9,0.1,0.6); break;
      case 'station':
        speech(out,voices[0],0.5,0,0,3500,true);noise(out,rng,0.3,80,2700,slow);tone(out,180,0.08,slow);events(out,rng,'thud',1.5,0.12);signal(out,.6,660,.24,.10);signal(out,.9,880,.35,.08);signal(out,9,660,.24,.10);signal(out,9.3,880,.35,.08);break;
      case 'convenience':
        speech(out,voices[0],0.55,0,0,5000,true);noise(out,rng,0.16,30,1300);tone(out,60,0.04);for(var scan=2.3;scan<16;scan+=3.1)signal(out,scan,1900,.10,.12);signal(out,.4,784,.24,.08);signal(out,.7,659,.3,.08);events(out,rng,'scrape',0.35,0.07);break;
      case 'hypermarket':
        speech(out,voices[0],0.8,0,1,4000,true);noise(out,rng,0.22,30,1800,slow);events(out,rng,'scrape',1.4,0.13,0.6);for(var scan=1;scan<16;scan+=1.7)signal(out,scan,1750,.08,.09);events(out,rng,'thud',0.5,0.1);break;
      case 'traffic':
        noise(out,rng,0.14,100,2800);
        for (var car = 0; car < 5; car++) {
          var start = car * 3.6 - 1, freq = 85 + rng()*70, phase = 0, lp = 0;
          for (var i = Math.max(0,Math.floor(start*SR)); i < Math.min(TOTAL,Math.floor((start+6)*SR)); i++) {
            var p = (i/SR-start)/6, env = Math.pow(Math.sin(Math.PI*p),3), g=panGains(p*1.8-0.9);
            phase += TAU * freq * (1.12-0.24*p)/SR; lp += 0.22*((rng()*2-1)-lp);
            var s = env*(0.2*Math.sin(phase)+0.055*Math.sin(phase*3)+0.5*lp);
            out[0][i]+=s*g[0];out[1][i]+=s*g[1];
          }
        } break;
      case 'bus':
        tone(out,64,0.18,{rate:0.18,depth:0.25},0,{rate:0.12,depth:0.12});tone(out,128,0.075,slow);
        noise(out,rng,0.3,0,1100,{rate:2.4,depth:0.13});noise(out,rng,0.12,3500,13000,{rate:0.0625,depth:1}); events(out,rng,'thud',0.7,0.1);break;
      case 'train':
        noise(out,rng,0.33,120,4700);tone(out,180,0.09,slow);tone(out,680,0.025,{rate:0.11,depth:0.5});
        for(var t=0.1;t<DURATION+0.15;t+=0.78){hit(out,rng,t,0.22,'thud',0.25,-0.4);hit(out,rng,t+0.13,0.2,'thud',0.18,0.4);}break;
      case 'rain':noise(out,rng,0.48,300,12000,{rate:0.13,depth:0.15});events(out,rng,'drop',19,0.05,0.2);break;
      case 'wind':noise(out,rng,0.95,0,520,{rate:0.22,depth:0.7});noise(out,rng,0.25,1800,9000,{rate:0.37,depth:0.75});break;
      case 'hairdryer':noise(out,rng,0.5,600,12500,{rate:6,depth:0.02});tone(out,620,0.055);tone(out,1240,0.035);tone(out,1860,0.017);break;
      case 'rangehood':noise(out,rng,0.6,40,1700,{rate:0.4,depth:0.06});tone(out,59,0.07);tone(out,236,0.055);tone(out,472,0.022);break;
      case 'washingmachine':noise(out,rng,0.43,80,3300,{rate:0.55,depth:0.75});tone(out,105,0.10,{rate:0.55,depth:0.7},0,{rate:0.23,depth:0.14});tone(out,44,0.1,{rate:2.1,depth:0.35});events(out,rng,'drop',5,0.025);break;
      case 'vacuum':noise(out,rng,0.4,700,9500,{rate:0.14,depth:0.16});tone(out,140,0.05);tone(out,490,0.08);tone(out,980,0.035);tone(out,1960,0.018);break;
      case 'fan':noise(out,rng,0.55,20,2400,{rate:0.125,depth:0.35});tone(out,90,0.065,{rate:18,depth:0.15});tone(out,180,0.035);break;
      case 'airconditioner':noise(out,rng,0.65,15,1500,{rate:0.065,depth:0.06});tone(out,60,0.10);tone(out,120,0.025);noise(out,rng,0.06,2500,6000);break;
      case 'water':noise(out,rng,0.40,250,11500,{rate:3.7,depth:0.3});tone(out,820,0.015,{rate:4.2,depth:0.9});events(out,rng,'drop',15,0.06,0.22);break;
      case 'dishes':noise(out,rng,0.24,500,10500,{rate:0.2,depth:0.95});events(out,rng,'dish',3.4,0.23);events(out,rng,'drop',7,0.025);break;
      case 'television':
        speech(out,voices[0],0.72,-0.12,0,4400,true,{rate:0.125,depth:0.9}); speech(out,voices[1],0.72,0.12,1.4,4400,true,{rate:0.125,depth:0.9,phase:Math.PI});noise(out,rng,0.035,80,2100);break;
      case 'playground':
        speech(out,voices[0],0.7,-0.6,3,5000,false); speech(out,voices[1],0.6,0.65,0,6500,false);
        noise(out,rng,0.2,0,600,slow);events(out,rng,'thud',1.4,0.25,0.22);events(out,rng,'scrape',0.6,0.09);break;
      default: throw new RangeError('找不到環境聲音。');
    }
    return out;
  }
  async function create(id, audioContext, getSourceBuffer) {
    var entry = catalog.find(function(item){return item.id===id;})||legacyCatalog.find(function(item){return item.id===id;});
    if(!entry) throw new RangeError('找不到環境聲音：'+id);
    if(!audioContext || typeof audioContext.createBuffer!=='function') throw new TypeError('音訊環境尚未就緒。');
    if(entry.kind==='people')return createCrowd(entry.people,audioContext,getSourceBuffer);
    var voices = await Promise.all(entry.sourceIds.map(async function(sourceId){
      if(typeof getSourceBuffer!=='function') throw new TypeError('此情境需要內建人聲素材。');
      return sourceMono(await getSourceBuffer(sourceId));
    }));
    if(entry.kind==='spatial') return spatial(id.slice(8),audioContext,voices);
    return finish(synthesize(id.slice(4),voices),audioContext);
  }
  async function createAmbient(id,ctx){
    var entry=catalog.find(function(x){return x.id===id&&x.kind==='synthetic';});
    if(!entry)throw new RangeError('找不到生活環境');
    var silent={data:new Float32Array(2),sampleRate:SR};
    return finish(synthesize(id.slice(4),entry.sourceIds.map(function(){return silent;})),ctx);
  }
  return Object.freeze({version:'3.0',createAmbient:createAmbient,duration:DURATION,sampleRate:SR,catalog:catalog,legacyCatalog:legacyCatalog,create:create,createCrowd:createCrowd});
});
