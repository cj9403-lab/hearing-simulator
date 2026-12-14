/* Only anonymous counts and durations leave this page. No cookies or persistent visitor identifier. */
'use strict';
(() => {
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbzuBUcijClZ9YiCevkV4wsjL0yE7ctwavZtc7oQAWL3lRYAUN2TxZYkTa34Ac-849bj/exec'; // Set to the authorized Apps Script web-app /exec URL after deployment.
  const keys=["play","original","simulated","foreground","background","custom_background","import_audio","record_audio","threshold_edit","estimate","reset","prediction","volume","export_original","export_simulated","help","download_original","download_simulated","fg:men-1","fg:women-1","fg:boys-1","fg:girls-1","fg:dialogue-men","fg:dialogue-women","fg:dialogue-mixed","fg:dialogue-children","bg:quiet","bg:crowd","bg:restaurant","bg:classroom","env:env-restaurant","env:env-classroom","env:env-cafe","env:env-office","env:env-hallway","env:env-shopping","env:env-station","env:env-convenience","env:env-hypermarket","env:env-traffic","env:env-bus","env:env-train","env:env-rain","env:env-wind","env:env-hairdryer","env:env-rangehood","env:env-washingmachine","env:env-vacuum","env:env-fan","env:env-airconditioner","env:env-water","env:env-dishes","env:env-television","env:env-playground","env:air-track-drill","env:blower","topic:family","topic:restaurant","topic:classroom","topic:station","topic:store","topic:market","topic:office","topic:park","topic:clinic","topic:travel"];
  const badge=document.getElementById('visitCount');
  const test=new URLSearchParams(location.search).get('analytics_test')==='1';
  const allowed=location.origin==='https://cj9403-lab.github.io'&&location.pathname.startsWith('/hearing-simulator/');
  const localTest=test&&/^http:\/\/(localhost|127\.0\.0\.1):8768$/.test(location.origin);
  const enabled=Boolean(ENDPOINT)&&(allowed||localTest);
  let visible=0,audio=0,last=performance.now(),wasVisible=!document.hidden,playClock=null,lastAudio=0,seq=0,ack=-1;
  let target,origin,nonce,visit,busy=false,lastSend=0,closed=false;
  const features=Object.fromEntries(keys.map(k=>[k,0])),lastEvent={};
  function tick(){const now=performance.now(),delta=Math.max(0,Math.min(65,(now-last)/1000));if(wasVisible)visible+=delta;last=now;wasVisible=!document.hidden;
    if(playClock){const current=playClock();audio+=Math.max(0,current-lastAudio);lastAudio=current;}}
  function event(name){if(!enabled||!keys.includes(name))return;const now=performance.now();if(['threshold_edit','volume'].includes(name)&&now-(lastEvent[name]??-Infinity)<1000)return;lastEvent[name]=now;features[name]++;}
  window.HearingStats={event,playback(clock){tick();playClock=typeof clock==='function'?clock:null;lastAudio=playClock?playClock():0;}};
  function payload(){tick();return{site:'hearing-simulator',mode:test?'test':'live',visit,seq:++seq,visible:Math.floor(visible),audio:Math.floor(audio),features:{...features}};}
  function status(text){if(badge)badge.textContent=text;}
  function flush(beacon=false){if(!enabled||closed)return;if(beacon){const body=JSON.stringify(payload());try{navigator.sendBeacon(ENDPOINT,new Blob([body],{type:'text/plain;charset=UTF-8'}));}catch{}return;}
    if(!target||busy&&performance.now()-lastSend<20000)return;busy=true;lastSend=performance.now();target.postMessage({type:'record',nonce,payload:payload()},origin);}
  if(!enabled){status(location.protocol==='file:'?'尚未上線':'尚未啟用');return;}
  if(!crypto.randomUUID){status('暫時無法取得');return;}
  nonce=crypto.randomUUID();visit=crypto.randomUUID();
  status('讀取中…');
  const frame=document.createElement('iframe');frame.hidden=true;frame.title='匿名使用統計';frame.referrerPolicy='no-referrer';
  const url=new URL(ENDPOINT);url.search=new URLSearchParams({origin:location.origin,mode:test?'test':'live',nonce}).toString();frame.src=url.href;
  window.addEventListener('message',e=>{const d=e.data;if(!d||d.channel!=='hearing-stats'||d.nonce!==nonce||!/^https:\/\/([a-z0-9-]+\.)?googleusercontent\.com$/.test(e.origin))return;
    if(d.type==='ready'){if(target)return;target=e.source;origin=e.origin;flush();}
    else if(e.source===target&&d.type==='ack'&&d.result?.ok&&d.result.seq>=ack){ack=d.result.seq;busy=false;status((test?'測試 ':'')+Number(d.result.total).toLocaleString('zh-TW'));}
    else if(e.source===target&&d.type==='error'){busy=false;status('暫時無法取得');}});
  document.body.append(frame);
  // Input fires even when the simulator immediately synchronizes paired fields.
  document.addEventListener('input',e=>{const id=e.target.id;if(/^(band\d|bandNumber|threshold\d)/.test(id))event('threshold_edit');else if(/^(gain[01]|master)$/.test(id))event('volume');},true);
  setTimeout(()=>{if(ack<0)status('暫時無法取得');},25000);
  setInterval(()=>{tick();if(!document.hidden||playClock)flush();},60000);
  document.addEventListener('visibilitychange',()=>{tick();if(document.hidden)flush(true);else flush();});
  window.addEventListener('pagehide',()=>{flush(true);closed=true;});
  window.addEventListener('pageshow',()=>{closed=false;last=performance.now();wasVisible=!document.hidden;});
  const buttons={openHelp:'help',estimateMissing:'estimate',resetThresholds:'reset',customBackground:'custom_background',listenOriginal:'original',listenSimulated:'simulated',exportOriginal:'download_original',exportSimulated:'download_simulated'};
  document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(buttons[b.id])event(buttons[b.id]);if(b.dataset.preset==='prediction')event('prediction');});
  document.addEventListener('change',e=>{const id=e.target.id;if(id==='sound0'){event('foreground');event('fg:'+e.target.value);}else if(id==='sound1'){event('background');event('bg:'+e.target.value);}else if(/^(mix_|conversationTopic)/.test(id)){event('custom_background');if(id==='conversationTopic')event('topic:'+e.target.value);if(id==='mix_environmentId')event('env:'+e.target.value);}},true);
})();
