/* Common source loudness reference, before track gain and hearing-loss filters. */
(function(root){'use strict';
const TARGET=-20,CEILING=10**(-1/20),cache=new WeakMap();
function coefficients(type,hz,q,gain,sr){const w=2*Math.PI*hz/sr,c=Math.cos(w),s=Math.sin(w),A=10**(gain/40);let a0,a1,a2,b0,b1,b2;
 if(type==='highpass'){const alpha=s/(2*q);b0=(1+c)/2;b1=-(1+c);b2=b0;a0=1+alpha;a1=-2*c;a2=1-alpha;}
 else{const alpha=s/2*Math.sqrt(2),t=2*Math.sqrt(A)*alpha;b0=A*((A+1)+(A-1)*c+t);b1=-2*A*((A-1)+(A+1)*c);b2=A*((A+1)+(A-1)*c-t);a0=(A+1)-(A-1)*c+t;a1=2*((A-1)-(A+1)*c);a2=(A+1)-(A-1)*c-t;}
 return [b0/a0,b1/a0,b2/a0,a1/a0,a2/a0];}
function filter(data,k){const out=new Float32Array(data.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<data.length;i++){const x=data[i],y=k[0]*x+k[1]*x1+k[2]*x2-k[3]*y1-k[4]*y2;out[i]=y;x2=x1;x1=x;y2=y1;y1=y;}return out;}
function measure(buffer){const sr=buffer.sampleRate,n=buffer.length,power=new Float64Array(n);for(let ch=0;ch<2;ch++){const data=buffer.getChannelData(Math.min(ch,buffer.numberOfChannels-1));const y=filter(filter(data,coefficients('shelf',1500,1,4,sr)),coefficients('highpass',38,0.5,0,sr));for(let i=0;i<n;i++)power[i]+=y[i]*y[i];}
 const size=Math.min(n,Math.round(.4*sr)),step=Math.max(1,Math.round(.1*sr)),blocks=[];if(!size)return -Infinity;
 const prefix=new Float64Array(n+1);for(let i=0;i<n;i++)prefix[i+1]=prefix[i]+power[i];
 for(let i=0;i+size<=n;i+=step){const p=(prefix[i+size]-prefix[i])/size;if(-.691+10*Math.log10(p)>-70)blocks.push(p);}
 if(!blocks.length)return -Infinity;const mean=blocks.reduce((a,b)=>a+b,0)/blocks.length,gate=mean/10,kept=blocks.filter(p=>p>=gate);return -.691+10*Math.log10(kept.reduce((a,b)=>a+b,0)/kept.length);}
function normalize(buffer,ctx){if(cache.has(buffer))return cache.get(buffer);const initial=measure(buffer);if(!Number.isFinite(initial)){cache.set(buffer,buffer);return buffer;}
 const result=ctx.createBuffer(2,buffer.length,buffer.sampleRate);let gain=10**((TARGET-initial)/20);
 // Soft-limit exceptional transient peaks, then correct the measured source loudness.
 for(let pass=0;pass<4;pass++){for(let c=0;c<2;c++){const src=buffer.getChannelData(Math.min(c,buffer.numberOfChannels-1)),out=result.getChannelData(c);for(let i=0;i<src.length;i++){const v=src[i]*gain,a=Math.abs(v);out[i]=a<=CEILING*.8?v:Math.sign(v)*(CEILING*.8+CEILING*.2*Math.tanh((a-CEILING*.8)/(CEILING*.2)));}}
 const actual=measure(result);if(!Number.isFinite(actual)||Math.abs(actual-TARGET)<.15)break;gain*=10**((TARGET-actual)/20);}
 result.sourceLoudness={target:TARGET,measured:measure(result)};cache.set(buffer,result);cache.set(result,result);return result;}
root.SoundNormalizer=Object.freeze({normalize,measure,target:TARGET});
})(typeof window!=='undefined'?window:globalThis);
