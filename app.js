/* Independent offline interface. Audio/model provenance: SOURCES.md. */
'use strict';
(() => {
const $ = id => document.getElementById(id);
const E = window.HearingAudio, P = window.HearingPrediction, library = window.HLS_SOUNDS.map(s=>(window.HLS_TAIWAN_VOICES||[]).find(v=>v.id===s.id)||s).concat((window.HLS_TAIWAN_VOICES||[]).filter(v=>v.category==='人聲'&&!window.HLS_SOUNDS.some(s=>s.id===v.id))), ENV = window.HearingEnvironments;
if (!E || !P || !ENV || !Array.isArray(library)) { $('notice').textContent = '元件未完整載入，請重新整理網頁。'; $('notice').classList.add('error'); $('notice').hidden=false; return; }
// Per-frequency simulation thresholds (dB HL), in FREQUENCIES order.
const THRESHOLD_LIMITS=Object.freeze([80,90,110,110,110,110,110,110,100,100]);
const MIN_BAND_GAIN=-Math.max(...THRESHOLD_LIMITS), MAX_BAND_GAIN=12;
function minBandGain(i){return -THRESHOLD_LIMITS[i];}
const state = {version:2,preset:'manual',gainsDb:Array(10).fill(0),prediction:{age:55,sex:'male',years:25,level:95,fractile:0.5,includeAge:true,includeNoise:true},duration:30,sampleRate:48000,loop:true,masterDb:-6,filename:'聽損模擬'};

// A null entry is unmeasured, not a zero threshold. Keep it separate from DSP gains.
const enteredThresholds=Array(10).fill(null);
const displayedThresholds=Array(10).fill(null);
let lossPanel=null;
function estimateThresholds(values){
 const known=values.map((v,i)=>v===null?-1:i).filter(i=>i>=0);
 if(!known.length)return null;
 return values.map((v,i)=>{
  if(v!==null)return v;
  const left=known.filter(k=>k<i).at(-1),right=known.find(k=>k>i);
  const n=left===undefined?values[right]:right===undefined?values[left]:values[left]+(values[right]-values[left])*(E.FREQUENCIES[i]-E.FREQUENCIES[left])/(E.FREQUENCIES[right]-E.FREQUENCIES[left]);
  return Math.min(THRESHOLD_LIMITS[i],Math.max(-MAX_BAND_GAIN,Math.round(n*10)/10));
 });
}
function resolveThresholds(){const values=estimateThresholds(enteredThresholds);state.gainsDb=values?values.map(v=>-v||0):Array(10).fill(0);}
function confirmThresholds(){
 if(enteredThresholds.every(v=>v===null)){notify('請先填入至少一個頻率的聽閾，再進行模擬。',true);return false;}
 return true;
}

const tracks = [makeTrack('men-1',0),makeTrack('',0)];
const workplaceIds=['air-track-drill','blower'];
const environmentRecordings=(window.HLS_ENV_RECORDINGS||[]).filter(s=>!['env-restaurant','env-classroom'].includes(s.id));
const peopleVoices=window.HLS_TAIWAN_VOICES||[];
const S=window.SceneSpeech,N=window.SoundNormalizer;
const MIX_ID='people-environment';
const defaultMix={mode:'people',topic:'family',men:2,women:2,boys:0,girls:0,environmentId:'env-restaurant'};
let composerOpen=false,composerDraft={...defaultMix},composeTimer;
const simpleBackgrounds=[{id:'quiet',name:'安靜環境'},{id:'crowd',name:'多人說話情境'},{id:'restaurant',name:'餐廳情境'},{id:'classroom',name:'教室情境'}];
const environmentCatalog=ENV.catalog.filter(s=>s.id.startsWith('env-')).map(s=>({...s,...environmentRecordings.find(r=>r.id===s.id),group:s.group}));
const decodedSources=new Map(),environmentBuffers=new Map();
const cleanLabel=s=>s.replace(/台灣國語/g,'').replace(/[（(]?模擬童聲[）)]?/g,'').replace(/[｜・]\s*$/,'').trim();
function soundDefinition(id){return S.choices.find(s=>s.id===id)||simpleBackgrounds.find(s=>s.id===id)||(id===MIX_ID?{id,name:'自訂背景'}:null)||library.find(s=>s.id===id)||environmentCatalog.find(s=>s.id===id)||ENV.catalog.find(s=>s.id===id)||(ENV.legacyCatalog||[]).find(s=>s.id===id);}
function trackChoices(i){return i===0?S.choices:simpleBackgrounds;}
function environmentChoices(){return [...environmentCatalog,...library.filter(s=>workplaceIds.includes(s.id))];}
function validateMix(c){if(!c||!['people','environment'].includes(c.mode))throw Error('請選擇人聲或環境聲。');
 if(!S.topics.some(s=>s.id===c.topic))throw Error('請選擇談話情境。');
 for(const k of ['men','women','boys','girls'])if(!Number.isInteger(c[k])||c[k]<0||c[k]>4)throw Error('人數請填 0–4 的整數。');
 if(c.mode==='people'&&!['men','women','boys','girls'].some(k=>c[k]>0))throw Error('請至少選一位說話者。');
 if(!environmentChoices().some(s=>s.id===c.environmentId))throw Error('請選擇生活環境。');
 return {mode:c.mode,topic:c.topic,men:c.men,women:c.women,boys:c.boys,girls:c.girls,environmentId:c.environmentId};}
function backgroundConfig(id,c){if(id===MIX_ID)return validateMix(c||defaultMix);if(id==='restaurant'||id==='classroom')return {...defaultMix,mode:'environment',environmentId:'env-'+id,topic:id};return {...defaultMix};}
function currentTopic(id=tracks[1].id,c=tracks[1].mixConfig,custom=tracks[1].custom){if(id==='custom')return S.topics.some(s=>s.id===custom?.sceneTopic)?custom.sceneTopic:'family';const cfg=backgroundConfig(id,c);return cfg.mode==='environment'?S.topicForEnvironment(cfg.environmentId):cfg.topic;}
async function getSourceBuffer(id){if(decodedSources.has(id))return decodedSources.get(id);const sound=library.find(s=>s.id===id)||environmentRecordings.find(s=>s.id===id)||peopleVoices.find(s=>s.id===id);if(!sound)throw Error('找不到聲音');const pending=decodeSound(decodeBase64(sound.base64));decodedSources.set(id,pending);try{return await pending;}catch(e){decodedSources.delete(id);throw e;}}
async function getEnvironment(id){if(environmentBuffers.has(id))return environmentBuffers.get(id);const promise=(async()=>{
 if(environmentRecordings.some(s=>s.id===id)||workplaceIds.includes(id))return N.normalize(await getSourceBuffer(id),audioContext());
 const ambient=await ENV.createAmbient(id,audioContext());
 const speechScenes=['restaurant','classroom','cafe','office','hallway','shopping','station','convenience','hypermarket','television','playground'];
 if(!speechScenes.includes(id.slice(4)))return N.normalize(ambient,audioContext());
 const counts=id==='env-classroom'?{men:0,women:1,boys:2,girls:2}:{men:2,women:2,boys:0,girls:0};
 const voice=await S.people({...counts,topic:S.topicForEnvironment(id)},audioContext());
 const result=await E.render({tracks:[{buffer:N.normalize(voice,audioContext()),gain:1},{buffer:N.normalize(ambient,audioContext()),gain:dbGain(-8)}],gainsDb:Array(10).fill(0),duration:20,sampleRate:48000,loop:true,masterGain:1});return N.normalize(result,audioContext());})();environmentBuffers.set(id,promise);while(environmentBuffers.size>6)environmentBuffers.delete(environmentBuffers.keys().next().value);try{return await promise;}catch(e){environmentBuffers.delete(id);throw e;}}
async function renderMix(input){const c=validateMix(input);return c.mode==='people'?N.normalize(await S.people(c,audioContext()),audioContext()):getEnvironment(c.environmentId);}
async function getBuiltInBuffer(id,topic=currentTopic()){if(S.choices.some(s=>s.id===id))return N.normalize(await S.focus(id,topic,audioContext()),audioContext());if(id==='quiet')return audioContext().createBuffer(2,48000,48000);if(simpleBackgrounds.some(s=>s.id===id))return renderMix(backgroundConfig(id));if(environmentChoices().some(s=>s.id===id))return getEnvironment(id);if(library.some(s=>s.id===id))return N.normalize(await getSourceBuffer(id),audioContext());return N.normalize(await ENV.create(id,audioContext(),getSourceBuffer),audioContext());}
function syncMixPanel(){const panel=$('crowdComposer');if(!panel)return;panel.hidden=!composerOpen;$('customBackground').setAttribute('aria-expanded',String(composerOpen));if(!composerOpen)return;
 const c=composerDraft;for(const k of ['men','women','boys','girls'])$('mix_'+k).value=c[k];$('conversationTopic').value=c.topic;$('mix_environmentId').value=c.environmentId;
 $('peopleSettings').hidden=c.mode!=='people';$('environmentSettings').hidden=c.mode!=='environment';
 for(const [id,mode]of [['backgroundPeople','people'],['backgroundEnvironment','environment']]){$(id).classList.toggle('selected',c.mode===mode);$(id).setAttribute('aria-pressed',String(c.mode===mode));}
 }
function queueComposition(){clearTimeout(composeTimer);composeTimer=setTimeout(()=>{composeTimer=null;try{composerDraft=validateMix({mode:composerDraft.mode,topic:$('conversationTopic').value,men:Number($('mix_men').value),women:Number($('mix_women').value),boys:Number($('mix_boys').value),girls:Number($('mix_girls').value),environmentId:$('mix_environmentId').value});selectSound(1,MIX_ID,composerDraft);}catch(e){notify(e.message,true);}},220);}
function openComposer(){composerOpen=!composerOpen;if(composerOpen){composerDraft=tracks[1].id===MIX_ID?{...tracks[1].mixConfig}:backgroundConfig(tracks[1].id);syncMixPanel();selectSound(1,MIX_ID,composerDraft);}else syncMixPanel();}

function makeTrack(id,gainDb){ return {id,gainDb,muted:false,buffer:null,custom:null,token:0,loading:false}; }
let ctx, analysers, masterNode, nodes = [], playing=false, playPending=false, playGeneration=0, simulated=true, offset=0, startedAt=0, exportBusy=false, recording=null, recordingPending=false, projectLoading=false;
const controlLocks = new Map();
let renderedPeak = null, noticeTimeout;
function notify(message,error=false){ clearTimeout(noticeTimeout); $('notice').textContent=message; $('notice').classList.toggle('error',error); $('notice').hidden=!error&&!/正在產生|已完成.*音檔|已送出下載/.test(message); }
function audioContext(){if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)({sampleRate:48000});masterNode=ctx.createGain();masterNode.gain.value=dbGain(state.masterDb);masterNode.channelCount=2;masterNode.channelCountMode='explicit';const splitter=ctx.createChannelSplitter(2);masterNode.connect(splitter);masterNode.connect(ctx.destination);analysers=[0,1].map(i=>{const a=ctx.createAnalyser();a.fftSize=2048;splitter.connect(a,i);return a;});}return ctx;}
function dbGain(db){return 10**(db/20);}
function dbText(db){return (db>0?'+':'')+db+' dB';}
function meanThreshold(){return [2,3,5,7].reduce((sum,i)=>sum-state.gainsDb[i],0)/4;}
function formatTime(t){return `${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`;}
function decodeBase64(str){const s=atob(str),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b.buffer;}
function encodeBase64(buf){let s='';const b=new Uint8Array(buf);for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s);}
function sourceName(t){return t.custom?.name||(t.id===MIX_ID?'自訂背景':cleanLabel(soundDefinition(t.id)?.name||'未使用'));}
function effectiveTrackGain(t){return dbGain(t.gainDb);}
function activeTracks(){return tracks.filter(t=>t.buffer&&!t.muted).map(t=>({buffer:t.buffer,gain:effectiveTrackGain(t)}));}
function currentOffset(){return playing?Math.max(0,Math.min(state.duration,offset+ctx.currentTime-startedAt)):offset;}
function stopPlayback(reset=true){playGeneration++;playPending=false;if(playing)offset=currentOffset();playing=false;window.HearingStats?.playback(null);for(const n of nodes){try{n.source.stop();}catch{}n.source.disconnect();n.gain.disconnect();n.spectrum.disconnect();n.chain.disconnect();}nodes=[];tracks.forEach((t,i)=>drawWave(i));if(reset)offset=0;$('play').textContent='▶ 開始試聽';document.body.classList.remove('playing');$('seek').value=offset;$('elapsed').textContent=formatTime(offset);$('meterFill').style.width='0%';}
async function play(){
 if(playing||playPending){stopPlayback(false);return;}
 if(projectLoading||tracks.some(t=>t.loading)){notify('音訊仍在載入，請稍候。',true);return;}
 if(!activeTracks().length){notify('請先選擇或匯入至少一條未靜音的聲音。',true);return;}
 if(simulated&&!confirmThresholds())return;
 const generation=++playGeneration;playPending=true;
 try {const c=audioContext();await c.resume();if(generation!==playGeneration)return;playPending=false;if(offset>=state.duration)offset=0;const start=c.currentTime+0.03;startedAt=start;masterNode.gain.value=dbGain(state.masterDb);
  for(const t of tracks){if(!t.buffer||t.muted)continue;if(!state.loop&&offset>=t.buffer.duration)continue;const source=c.createBufferSource();source.buffer=t.buffer;source.loop=state.loop;const gain=c.createGain();gain.gain.value=effectiveTrackGain(t);source.connect(gain);const chain=E.createFilterChain(c,gain,simulated?state.gainsDb:Array(10).fill(0),masterNode);const spectrum=window.LiveSpectrum.attach(c,chain.output);source.start(start,state.loop?offset%t.buffer.duration:offset);source.stop(start+state.duration-offset);nodes.push({source,gain,chain,spectrum,track:t});}
  playing=true;window.HearingStats?.event('play');const audioStart=start,audioLength=Math.max(0,Math.min(state.duration-offset,...(state.loop?[state.duration]:[Math.max(...nodes.map(n=>n.track.buffer.duration))-offset])));window.HearingStats?.playback(()=>Math.min(audioLength,Math.max(0,c.currentTime-audioStart)));$('play').textContent='Ⅱ 暫停試聽';document.body.classList.add('playing');notify(simulated?'正在試聽模擬聽損。可切換 A / B 比較。':'正在試聽原始混音，未套用聽損濾波。');
 }catch(e){stopPlayback();notify('無法播放：'+e.message,true);}
}
function updateLive(){if(masterNode)masterNode.gain.setTargetAtTime(dbGain(state.masterDb),ctx.currentTime,.015);for(const n of nodes){n.gain.gain.setTargetAtTime(n.track.muted?0:effectiveTrackGain(n.track),ctx.currentTime,.015);n.chain.filters.forEach((f,i)=>f.gain.setTargetAtTime(simulated?state.gainsDb[i]:0,ctx.currentTime,.015));}renderedPeak=null;}
function setMode(value){if(value&&playing&&!confirmThresholds())return;simulated=value;$('listenOriginal').classList.toggle('selected',!value);$('listenSimulated').classList.toggle('selected',value);$('listenOriginal').setAttribute('aria-pressed',String(!value));$('listenSimulated').setAttribute('aria-pressed',String(value));$('modeCaption').textContent=value?'模擬聽損':'原始混音 · 未套用聽損';updateLive();}
const meterData = new Float32Array(2048);
function animate(){if(playing){tracks.forEach((t,i)=>drawWave(i));const pos=Math.max(0,currentOffset());$('seek').value=pos;$('elapsed').textContent=formatTime(pos);let peak=0;for(const analyser of analysers){analyser.getFloatTimeDomainData(meterData);for(const v of meterData)peak=Math.max(peak,Math.abs(v));}const db=peak>0?20*Math.log10(peak):-Infinity;$('peak').textContent=Number.isFinite(db)?db.toFixed(1)+' dBFS':'−∞ dBFS';$('meterFill').style.width=Math.max(0,Math.min(100,(db+60)/60*100))+'%';$('meterFill').style.background=peak>=1?'#c35c43':'#62a88b';if(peak>1){stopPlayback(false);notify('目前混音超過數位峰值上限。請降低音軌或總輸出音量，再試聽。',true);}else if(pos>=state.duration)stopPlayback(true);}requestAnimationFrame(animate);}
function fillSelectors(){tracks.forEach((t,i)=>{const sel=$('sound'+i);sel.replaceChildren(new Option('不使用此音軌',''));for(const s of trackChoices(i))sel.append(new Option(cleanLabel(s.name),s.id));sel.append(new Option('匯入自己的音檔…','__upload__'));if(t.custom&&i===0)sel.append(new Option('自訂：'+t.custom.name,'custom'));sel.value=t.id;if(t.id===MIX_ID||(i===1&&t.custom))sel.selectedIndex=-1;});$('soundSummary').textContent='選擇話語與背景，自由調整音量';}
function drawWave(i){const t=tracks[i],n=playing&&!t.muted?nodes.find(n=>n.track===t):null;const active=n&&(state.loop||currentOffset()<t.buffer.duration);window.LiveSpectrum.draw($('wave'+i),active?n.spectrum.read(masterNode?.gain.value>0?20*Math.log10(masterNode.gain.value):-Infinity):null,i?'#6890bd':'#4b9a8f');}
function updateTrack(i){const t=tracks[i];$('sound'+i).value=t.id;if(t.id===MIX_ID||(i===1&&t.custom))$('sound'+i).selectedIndex=-1;$('gain'+i).value=t.gainDb;$('gainValue'+i).textContent=dbText(t.gainDb);$('mute'+i).checked=t.muted;$('meta'+i).textContent=t.loading?'載入音訊中…':t.buffer?sourceName(t)+' · '+t.buffer.duration.toFixed(1)+' 秒':(i===0?'尚未選擇話語':'未使用背景噪音');if(i===1){$('backgroundSelection').hidden=!(t.id===MIX_ID||t.custom);$('backgroundSelection').textContent=(t.id===MIX_ID||t.custom)?sourceName(t):'';$('customBackground').classList.toggle('selected',t.id===MIX_ID);if(!projectLoading&&!exportBusy){for(const id of ['sound0','upload0','record0'])$(id).disabled=t.loading;}}if(i===0&&!projectLoading&&!exportBusy){const blocked=t.loading&&!tracks[1].loading;for(const id of ['sound1','customBackground','upload1','record1'])$(id).disabled=blocked;document.querySelectorAll('#crowdComposer button,#crowdComposer input,#crowdComposer select').forEach(el=>el.disabled=blocked);}drawWave(i);}
async function decodeSound(data){const decoded=await audioContext().decodeAudioData(data.slice(0));if(decoded.duration>600)throw new Error('音訊超過 10 分鐘，請先裁切後再匯入。');if(decoded.numberOfChannels>2)throw new Error('請使用單聲道或立體聲音檔。');return decoded;}
async function selectSound(i,id,input){if(projectLoading||exportBusy)return;if((i===0&&tracks[1].loading)||(i===1&&tracks[0].loading&&!tracks[1].loading)){notify('聲音正在更新，請稍候。');return;}stopPlayback();const t=tracks[i],token=++t.token;t.loading=true;updateTrack(i);let focusToken;
 if(i===1&&S.choices.some(s=>s.id===tracks[0].id)){focusToken=++tracks[0].token;tracks[0].loading=true;updateTrack(0);}
 try{const config=id===MIX_ID?validateMix(input||tracks[1].mixConfig||defaultMix):null;const topic=i===1?currentTopic(id,config):currentTopic();
 const buffer=id===MIX_ID?await renderMix(config):id==='custom'?await decodeSound(decodeBase64(t.custom.base64)):id?await getBuiltInBuffer(id,topic):null;
 const foreground=focusToken?await getBuiltInBuffer(tracks[0].id,topic):null;
 if(token!==t.token)return;t.id=id;t.buffer=buffer?N.normalize(buffer,audioContext()):null;t.custom=id==='custom'?t.custom:null;t.mixConfig=config;
 if(focusToken===tracks[0].token&&foreground){tracks[0].buffer=foreground;tracks[0].loading=false;updateTrack(0);}
 if(i===1){composerOpen=id===MIX_ID;if(config)composerDraft={...config};syncMixPanel();}fillSelectors();notify('聲音已更新。');
 }catch(e){if(token===t.token)notify('無法更新聲音，已保留原設定。'+e.message,true);}finally{if(token===t.token){t.loading=false;updateTrack(i);}if(focusToken===tracks[0].token){tracks[0].loading=false;updateTrack(0);}}}
async function loadCustom(i,file){if(!file||projectLoading||exportBusy||(i===0&&tracks[1].loading)||(i===1&&tracks[0].loading&&!tracks[1].loading))return;if(file.size>64*1024*1024){notify('單一音檔上限為 64 MB。',true);return;}stopPlayback();const t=tracks[i],token=++t.token;t.loading=true;updateTrack(i);try{const sceneTopic=currentTopic(),data=await file.arrayBuffer(),buffer=N.normalize(await decodeSound(data),audioContext());if(token!==t.token)return;t.id='custom';t.buffer=buffer;t.custom={name:file.name,mime:file.type||'application/octet-stream',base64:encodeBase64(data),...(i===1?{sceneTopic}:{})};if(i===1){t.mixConfig=null;composerOpen=false;syncMixPanel();}fillSelectors();window.HearingStats?.event('import_audio');notify('已匯入「'+file.name+'」。');}catch(e){notify('無法讀取此音檔。請使用瀏覽器支援的 WAV、MP3 或 FLAC。'+e.message,true);}finally{if(token===t.token){t.loading=false;updateTrack(i);}}}
function applyBandValue(i,value,isThreshold=false){
 const empty=String(value).trim()==='',number=Number(value),gain=isThreshold?-number:number;
 if(!empty&&(!Number.isFinite(gain)||gain<minBandGain(i)||gain>MAX_BAND_GAIN)){notify(E.FREQUENCIES[i]+' Hz 聽閾請輸入 −12 至 '+THRESHOLD_LIMITS[i]+' dB HL。',true);updateBands();return;}
 stopPlayback(false);enteredThresholds[i]=empty?null:(-Math.round(gain)||0);state.preset='manual';lossPanel='manual';resolveThresholds();updateNeighbourPositions(i);updateBands();updateLive();
}
function initBands(){E.FREQUENCIES.forEach((hz,i)=>{const max=THRESHOLD_LIMITS[i],d=document.createElement('div');d.className='band';d.innerHTML=`<label for="band${i}">${hz}</label><div class="band-slider-slot"><input type="range" id="band${i}" min="${-max}" max="${MAX_BAND_GAIN}" step="1" style="height:${(max+MAX_BAND_GAIN)/(MAX_BAND_GAIN-MIN_BAND_GAIN)*128}px" aria-label="${hz} Hz 聽閾拉桿"></div><input type="number" id="bandNumber${i}" min="${-MAX_BAND_GAIN}" max="${max}" step="1" aria-label="${hz} Hz 聽閾數值">`;$('bands').append(d);const field=document.createElement('div');field.className='threshold-field';field.innerHTML=`<label for="threshold${i}">${hz} Hz</label><input type="number" id="threshold${i}" min="${-MAX_BAND_GAIN}" max="${max}" step="1" aria-label="${hz} Hz 聽閾" aria-describedby="thresholdCap${i}"><small id="thresholdCap${i}">上限 ${max} dB HL</small>`;$('thresholdFields').append(field);$('band'+i).addEventListener('input',e=>applyBandValue(i,e.target.value));$('bandNumber'+i).addEventListener('input',e=>{if(e.target.value.trim()!==''&&e.target.validity.valid)applyBandValue(i,e.target.value,true);});$('bandNumber'+i).addEventListener('change',e=>applyBandValue(i,e.target.value,true));$('threshold'+i).addEventListener('input',e=>{if(e.target.value.trim()!==''&&e.target.validity.valid)applyBandValue(i,e.target.value,true);});$('threshold'+i).addEventListener('change',e=>applyBandValue(i,e.target.value,true));});}
// Editing positions are independent; estimated DSP gains never move unfilled controls.
function displayedBandGains(){return displayedThresholds.map(v=>v===null?0:-v||0);}
function updateNeighbourPositions(i){
 displayedThresholds[i]=enteredThresholds[i];
 const estimates=estimateThresholds(enteredThresholds);
 if(!estimates){displayedThresholds.fill(null);return;}
 for(const j of [i-1,i+1])if(j>=0&&j<10&&enteredThresholds[j]===null)displayedThresholds[j]=estimates?estimates[j]:null;
}
function updateBands(){E.FREQUENCIES.forEach((hz,i)=>{$('band'+i).value=displayedBandGains()[i];$('bandNumber'+i).value=enteredThresholds[i]===null?'':enteredThresholds[i];$('threshold'+i).value=enteredThresholds[i]===null?'':enteredThresholds[i];const estimate=displayedThresholds[i]===null?'未填':'估 '+displayedThresholds[i];$('bandNumber'+i).placeholder=estimate;$('threshold'+i).placeholder=estimate;$('band'+i).setAttribute('aria-valuetext',enteredThresholds[i]===null?estimate+' dB HL':enteredThresholds[i]+' dB HL');});document.querySelectorAll('[data-preset]').forEach(b=>{const selected=b.dataset.preset===lossPanel;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));if(b.hasAttribute('aria-controls'))b.setAttribute('aria-expanded',String(selected));});$('manualPanel').hidden=lossPanel!=='manual';$('predictionPanel').hidden=lossPanel!=='prediction';$('lossControlHint').hidden=true;$('profileDescription').textContent='500、1000、2000、4000 Hz平均聽閾：'+(enteredThresholds.some(v=>v!==null)?Number(meanThreshold().toFixed(2))+' dB HL':'—');drawCurve();}
function drawCurve(){
 const svg=$('audiogram'),w=860,h=190,left=38,right=12,top=14,bottom=14,x=i=>left+i*(w-left-right)/9,y=v=>top+(MAX_BAND_GAIN-v)/(MAX_BAND_GAIN-MIN_BAND_GAIN)*(h-top-bottom);
 let s='';for(const db of [0,-20,-40,-60,-80,-100,-110])s+=`<line x1="${left}" y1="${y(db)}" x2="${w-right}" y2="${y(db)}" stroke="${db===0?'#a0b6b7':'#e8eeee'}" stroke-dasharray="${db===0?'4 4':'0'}"/><text x="29" y="${y(db)+3}" text-anchor="end" fill="#92a0a4" font-size="11">${-db||0}</text>`;
 const limits=[];THRESHOLD_LIMITS.forEach((cap,i)=>{const a=i===0?left:(x(i-1)+x(i))/2,b=i===9?w-right:(x(i)+x(i+1))/2;limits.push(`${a},${y(-cap)}`,`${b},${y(-cap)}`);});
 s+=`<polygon points="${limits.join(' ')} ${w-right},${y(MIN_BAND_GAIN)} ${left},${y(MIN_BAND_GAIN)}" fill="#b4bfbd16"/><polyline id="thresholdLimitLine" class="threshold-limit-stroke" points="${limits.join(' ')}" data-threshold-limits="${THRESHOLD_LIMITS.join(',')}" fill="none" stroke="#b78b48" stroke-width="1.5" stroke-dasharray="5 4"/>`;
 if(enteredThresholds.every(v=>v===null)){svg.innerHTML=s;return;}
 const values=displayedBandGains();
 for(let i=0;i<9;i++){const missing=enteredThresholds[i]===null||enteredThresholds[i+1]===null;s+=`<line data-band-segment="${i}" x1="${x(i)}" y1="${y(values[i])}" x2="${x(i+1)}" y2="${y(values[i+1])}" stroke="${missing?'#a0b6b7':'#007c83'}" stroke-width="2.4" stroke-dasharray="${missing?'4 4':'none'}"/>`;}
 values.forEach((v,i)=>{const missing=enteredThresholds[i]===null;s+=`<circle data-band-index="${i}" data-entered="${!missing}" cx="${x(i)}" cy="${y(v)}" r="4" fill="white" stroke="${missing?'#a0b6b7':'#007c83'}" stroke-width="2"><title>${E.FREQUENCIES[i]} Hz：${missing?(displayedThresholds[i]===null?'未填':'估 '+displayedThresholds[i]+' dB HL'):(-v||0)+' dB HL'}</title></circle>`;});svg.innerHTML=s;
}
function readPrediction(){return {age:numberInput('age',20,80),sex:$('sex').value,years:numberInput('years',0,40),level:numberInput('level',75,100),fractile:Number($('fractile').value),includeAge:$('includeAge').checked,includeNoise:$('includeNoise').checked};}
function numberInput(id,min,max){const field=$(id);if(field.value.trim()==='')throw new Error('請填寫完整數值。');const v=Number(field.value);if(!Number.isFinite(v)||v<min||v>max)throw new Error(`${field.closest('label')?.childNodes[0]?.textContent?.trim()||id}需介於 ${min}–${max}。`);return v;}
function setPreset(name,toggle=false){if(toggle&&lossPanel===name){lossPanel=null;updateBands();return;}lossPanel=name;try{stopPlayback(false);if(name==='prediction'){state.prediction=readPrediction();state.gainsDb=P.predict(state.prediction).map((g,i)=>Math.max(minBandGain(i),Math.min(MAX_BAND_GAIN,g)));state.gainsDb.forEach((g,i)=>{enteredThresholds[i]=-g||0;displayedThresholds[i]=enteredThresholds[i];});}state.preset=name;updateBands();updateLive();}catch(e){notify(e.message,true);}}
function updateDuration(){try{const d=numberInput('duration',1,120);if(!Number.isInteger(d))throw new Error('長度請輸入 1–120 的整數秒。');stopPlayback();state.duration=d;state.sampleRate=Number($('sampleRate').value);$('seek').max=d;$('totalTime').textContent=formatTime(d);$('fileSize').textContent='約 '+((d*state.sampleRate*4+44)/1048576).toFixed(1)+' MB';}catch(e){notify(e.message,true);$('duration').value=state.duration;}}
function settingsSnapshot(){return {preset:state.preset,gainsDb:state.gainsDb.slice(),prediction:{...state.prediction},duration:state.duration,sampleRate:state.sampleRate,loop:state.loop,masterDb:state.masterDb,filename:$('filename').value.slice(0,80)||'聽損模擬'};}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
function safeName(){return ($('filename').value||'聽損模擬').replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').trim().slice(0,70)||'聽損模擬';}
function canSave(){if(composeTimer||projectLoading||tracks.some(t=>t.loading)||recording||recordingPending){notify('請待音訊載入或錄音結束後再存檔。',true);return false;}return true;}
function syncControls(){fillSelectors();tracks.forEach((t,i)=>updateTrack(i));$('master').value=state.masterDb;$('masterValue').textContent=dbText(state.masterDb);$('duration').value=state.duration;$('sampleRate').value=state.sampleRate;$('filename').value=state.filename;$('loop').checked=state.loop;for(const [id,value] of Object.entries(state.prediction)){if(typeof value==='boolean')$(id).checked=value;else $(id).value=value;}updateBands();updateDuration();updateLive();}
function setBusy(busy){if(busy){document.querySelectorAll('main button,main input,main select').forEach(el=>{if(!controlLocks.has(el))controlLocks.set(el,el.disabled);el.disabled=true;});}else{for(const [el,disabled] of controlLocks)el.disabled=disabled;controlLocks.clear();}}
async function exportAudio(useLoss){if(exportBusy||!canSave())return;const active=activeTracks();if(!active.length){notify('請選擇至少一條未靜音的聲音後再下載。',true);return;}if(useLoss&&!confirmThresholds())return;updateDuration();exportBusy=true;setBusy(true);stopPlayback();const settings=settingsSnapshot();notify('正在產生 '+settings.duration+' 秒音檔，完成後會自動下載…');try{const buffer=await E.render({tracks:active,gainsDb:useLoss?settings.gainsDb:Array(10).fill(0),duration:settings.duration,sampleRate:settings.sampleRate,loop:settings.loop,masterGain:dbGain(settings.masterDb)});const peaks=E.scanPeaks(buffer);if(peaks.hasClipping){const reduce=Math.max(1,Math.ceil(peaks.peakDbFS+1));throw new Error(`輸出峰值為 ${peaks.peakDbFS.toFixed(1)} dBFS，會產生破音。請將總音量再降低至少 ${reduce} dB 後重試。`);}const wav=E.encodeWav(buffer);download(new Blob([wav],{type:'audio/wav'}),safeName()+(useLoss?'_模擬聽損':'_原始混音')+'.wav');window.HearingStats?.event(useLoss?'export_simulated':'export_original');renderedPeak=peaks.peakDbFS;$('peak').textContent=Number.isFinite(renderedPeak)?renderedPeak.toFixed(1)+' dBFS':'−∞ dBFS';notify(`已完成 ${settings.duration} 秒${useLoss?'模擬':'原始'}音檔，已送出下載。峰值 ${Number.isFinite(renderedPeak)?renderedPeak.toFixed(1):'−∞'} dBFS。`);}catch(e){notify('下載未完成：'+e.message,true);}finally{exportBusy=false;setBusy(false);}}
async function startRecording(i){if(recording||recordingPending||projectLoading||exportBusy)return;stopPlayback();if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){notify('此瀏覽器不支援錄音，請改用匯入音檔。',true);return;}let stream;recordingPending=true;try{stream=await navigator.mediaDevices.getUserMedia({audio:true});const recorder=new MediaRecorder(stream);const data=[];const session={recorder,stream,cancelled:false,i,timer:null,clock:null,start:Date.now()};recording=session;recorder.ondataavailable=e=>{if(e.data.size)data.push(e.data);};recorder.onstop=async()=>{clearTimeout(session.timer);clearInterval(session.clock);stream.getTracks().forEach(t=>t.stop());$('recordDialog').close();recording=null;if(!session.cancelled){const blob=new Blob(data,{type:recorder.mimeType});await loadCustom(i,new File([blob],'麥克風錄音_'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+(recorder.mimeType.includes('ogg')?'.ogg':'.webm'),{type:recorder.mimeType}));}};recorder.onerror=()=>{session.cancelled=true;recorder.stop();notify('錄音失敗，請檢查麥克風。',true);};recorder.start(500);window.HearingStats?.event('record_audio');$('recordStatus').textContent='錄音中 · 00:00';$('recordDialog').showModal();session.clock=setInterval(()=>{$('recordStatus').textContent='錄音中 · '+formatTime((Date.now()-session.start)/1000);},250);session.timer=setTimeout(()=>recorder.stop(),120000);}catch(e){if(recording){recording.cancelled=true;clearTimeout(recording.timer);clearInterval(recording.clock);try{if(recording.recorder.state!=='inactive')recording.recorder.stop();}catch{}recording=null;}if($('recordDialog').open)$('recordDialog').close();stream?.getTracks().forEach(t=>t.stop());notify('無法使用麥克風，請允許瀏覽器的錄音權限，或改用匯入音檔。',true);}finally{recordingPending=false;}}
function finishRecording(cancel){if(recording){recording.cancelled=cancel;if(recording.recorder.state!=='inactive')recording.recorder.stop();}}
function resetThresholds(){
 stopPlayback(false);
 enteredThresholds.fill(null);displayedThresholds.fill(null);
 state.preset='manual';
 resolveThresholds();updateBands();updateLive();
}
function showMissingEstimates(){
 const estimates=estimateThresholds(enteredThresholds);
 if(!estimates){notify('請先填入至少一個頻率的聽閾，再進行估算。',true);return;}
 estimates.forEach((v,i)=>displayedThresholds[i]=v);
 updateBands();
}
function bind(){
 $('estimateMissing').onclick=showMissingEstimates;
 $('resetThresholds').onclick=resetThresholds;
 $('customBackground').onclick=openComposer;
 for(const [id,mode]of [['backgroundPeople','people'],['backgroundEnvironment','environment']])$(id).onclick=()=>{composerDraft.mode=mode;syncMixPanel();queueComposition();};
 for(const id of ['mix_men','mix_women','mix_boys','mix_girls','conversationTopic','mix_environmentId'])$(id).addEventListener('input',queueComposition);
 $('conversationTopic').replaceChildren(...S.topics.map(s=>new Option(s.name,s.id)));$('mix_environmentId').replaceChildren(...environmentChoices().map(s=>new Option(cleanLabel(s.name),s.id)));
 $('openHelp').onclick=()=>{$('helpDialog').showModal();$('helpContent').scrollTop=0;};$('closeHelp').onclick=()=>$('helpDialog').close();tracks.forEach((t,i)=>{$('sound'+i).addEventListener('change',e=>{if(e.target.value==='__upload__'){e.target.value=tracks[i].id;$('file'+i).click();}else selectSound(i,e.target.value);});$('upload'+i).onclick=()=>$('file'+i).click();$('file'+i).onchange=e=>{loadCustom(i,e.target.files[0]);e.target.value='';};$('record'+i).onclick=()=>startRecording(i);$('gain'+i).oninput=e=>{tracks[i].gainDb=Number(e.target.value);$('gainValue'+i).textContent=dbText(tracks[i].gainDb);updateLive();};$('mute'+i).onchange=e=>{const wasPlaying=playing,position=currentOffset();stopPlayback(false);offset=position;tracks[i].muted=e.target.checked;if(wasPlaying&&activeTracks().length)play();};const card=$('trackCard'+i);card.ondragover=e=>{e.preventDefault();};card.ondrop=e=>{e.preventDefault();loadCustom(i,e.dataTransfer.files[0]);};});document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>setPreset(b.dataset.preset,true));for(const id of Object.keys(state.prediction))$(id).onchange=()=>{if(state.preset==='prediction')setPreset('prediction');};$('master').oninput=e=>{state.masterDb=Number(e.target.value);$('masterValue').textContent=dbText(state.masterDb);updateLive();};$('loop').onchange=e=>{stopPlayback();state.loop=e.target.checked;};$('duration').onchange=updateDuration;$('sampleRate').onchange=updateDuration;$('play').onclick=play;$('stop').onclick=()=>stopPlayback();$('listenOriginal').onclick=()=>setMode(false);$('listenSimulated').onclick=()=>setMode(true);$('seek').onchange=e=>{const wasPlaying=playing,newOffset=Number(e.target.value);stopPlayback(false);offset=newOffset;$('elapsed').textContent=formatTime(offset);if(wasPlaying)play();};$('exportSimulated').onclick=()=>exportAudio(true);$('exportOriginal').onclick=()=>exportAudio(false);$('finishRecord').onclick=()=>finishRecording(false);$('cancelRecord').onclick=()=>finishRecording(true);$('recordDialog').addEventListener('cancel',()=>finishRecording(true));window.addEventListener('pagehide',()=>{stopPlayback();finishRecording(true);});}
function sizeHelpButton(){const icon=document.querySelector('.brandmark').getBoundingClientRect();$('openHelp').style.width=(icon.width*.94)+'px';$('openHelp').style.height=(icon.height*.94)+'px';}
initBands();fillSelectors();bind();syncControls();animate();selectSound(0,'men-1');
sizeHelpButton();if(window.ResizeObserver)new ResizeObserver(sizeHelpButton).observe(document.querySelector('.brandmark'));else window.addEventListener('resize',sizeHelpButton);
})();
