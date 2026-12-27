/* every sound is made here. A wooden knock is a very short tap plus the few notes the block rings at, gone in a tenth of a second */
let ac=null,out=null,noise=null,muted=false,last=0
export const live=()=>!!ac&&!muted
export function unlock(){if(ac){ac.state=='suspended'&&ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext)()}catch(e){return}
  const c=ac.createDynamicsCompressor();c.threshold.value=-15;c.ratio.value=6;out=ac.createGain();out.gain.value=.55;out.connect(c);c.connect(ac.destination)
  noise=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
export function mute(v){muted=v;if(out)out.gain.setTargetAtTime(v?0:.55,ac.currentTime,.01)}
const env=(t,a,dur)=>{const g=ac.createGain();g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.0006,t+dur);g.connect(out);return g}
const hiss=(t,f,q,a,dur,type='bandpass',f1)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter();s.buffer=noise;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);if(f1)b.frequency.exponentialRampToValueAtTime(f1,t+dur);b.Q.value=q;s.connect(b);b.connect(env(t,a,dur));s.start(t,Math.random()*.3);s.stop(t+dur+.02)}
const tone=(t,f0,f1,a,dur,type='sine')=>{const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);o.connect(env(t,a,dur));o.start(t);o.stop(t+dur+.02)}
/* bar modes of a short beech block: 1 : 2.76 : 5.4 */
const wood=(t,f,a=.7,d=.09)=>{tone(t,f,f*.985,a,d);tone(t,f*2.76,f*2.72,a*.42,d*.55);tone(t,f*5.4,f*5.3,a*.18,d*.3);hiss(t,f*4.2,1.1,a*.7,.012);hiss(t,900,.7,a*.25,.03)}
const XY=[523,587,659,784,880,1047,1175,1319]
const S={
  tick(t,r){wood(t,980*r,.3,.05)},knock(t,r){wood(t,520*r,.75)},thud(t,r){wood(t,230*r,.9,.13);tone(t,92,50,.7,.16)},
  roll(t){for(let i=0;i<9;i++)wood(t+i*.07-(i*i)*.0022,210+Math.random()*40,.16+.03*i,.06)},
  crash(t){for(let i=0;i<26;i++)wood(t+i*.028+Math.random()*.04,280+Math.random()*700,.62*(1-i/34),.08);tone(t,110,40,.9,.3)},
  pour(t){for(let i=0;i<46;i++)wood(t+i*.036+Math.random()*.05,300+Math.random()*900,.45*Math.sin(Math.min(1,i/8)*1.57)*(1-i/70),.07)},
  switch(t){hiss(t,3200,2,.6,.018);hiss(t+.05,2100,2,.4,.02);tone(t,300,180,.3,.03)},
  pad(t){tone(t,78,46,.9,.14);hiss(t,240,.6,.4,.08)},
  ow(t){wood(t,300,.9,.1);tone(t,70,34,1.2,.4);const o=ac.createOscillator(),g=ac.createGain(),a=ac.createBiquadFilter(),b=ac.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(230,t+.05);o.frequency.linearRampToValueAtTime(390,t+.16);o.frequency.linearRampToValueAtTime(170,t+.8);a.type=b.type='bandpass';a.Q.value=b.Q.value=6;a.frequency.setValueAtTime(760,t);a.frequency.linearRampToValueAtTime(360,t+.7);b.frequency.setValueAtTime(1250,t);b.frequency.linearRampToValueAtTime(800,t+.7);g.gain.setValueAtTime(.001,t+.04);g.gain.linearRampToValueAtTime(1.2,t+.1);g.gain.linearRampToValueAtTime(.001,t+.85);o.connect(a);o.connect(b);a.connect(g);b.connect(g);g.connect(out);o.start(t+.04);o.stop(t+.9)},
  ring(t,r){wood(t,400*r,.7,.1);wood(t+.10,430*r,.32,.07);wood(t+.17,445*r,.18,.06)},whip(t){hiss(t,600,1.2,.5,.25,'bandpass',2600)},
  twang(t){for(let i=0;i<4;i++)tone(t,196*(i+1),190*(i+1),.3/(i+1),.5-.08*i,'triangle');hiss(t,1500,2,.3,.02)},
  trundle(t){for(let i=0;i<12;i++)wood(t+i*.06,170+(i%3)*35,.2,.05);for(let i=0;i<3;i++)tone(t+i*.21,1500+i*90,1750,.035,.1)},
  xylo(t,r,n=0){const f=XY[n%8];tone(t,f,f*.999,.7,.6);tone(t,f*3.93,f*3.9,.22,.16);tone(t,f*9.2,f*9,.08,.05);hiss(t,2600,1,.4,.012)},
  scribble(t){for(let i=0;i<7;i++)hiss(t+i*.085,1500+(i%2)*700,1.6,.22,.08)},snap(t){hiss(t,1600,1,.8,.025);tone(t,700,240,.4,.04)},
  slam(t){wood(t,170,1,.16);wood(t+.012,240,.8,.13);tone(t,64,34,1.1,.35);wood(t+.13,300,.25,.06)},creak(t){for(let i=0;i<16;i++)tone(t+i*.024,310+i*13+(i%2)*20,330+i*12,.09,.03,'sawtooth')},
  drop(t){for(let i=0,d=0;i<6;i++){wood(t+d,430+i*8,.6*.62**i,.07);d+=.30*.68**i}}
}
export function play(k,n){if(!live())return;const t=ac.currentTime;if(t-last<.022)return;last=t;S[k]&&S[k](t+.001,.93+Math.random()*.14,n)}
