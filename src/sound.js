/* small wooden noises, made on the spot */
let ax,out,on=true,last=0
export const wake=()=>{if(!ax){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ax=new A;out=ax.createGain();out.gain.value=.5;out.connect(ax.destination)}if(ax.state=='suspended')ax.resume().catch(()=>{})}
export const mute=v=>{on=!v}
const ok=()=>on&&ax&&ax.state=='running'
const tone=(f,g,d,t=ax.currentTime,type='sine')=>{const o=ax.createOscillator(),a=ax.createGain();o.type=type;o.frequency.setValueAtTime(f,t);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(1e-4,t+d);o.connect(a).connect(out);o.start(t);o.stop(t+d)}
let nb;const puff=(f,g,d,q=1.2,t=ax.currentTime)=>{if(!nb){nb=ax.createBuffer(1,ax.sampleRate*.4,ax.sampleRate);const c=nb.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}
  const s=ax.createBufferSource(),b=ax.createBiquadFilter(),a=ax.createGain();s.buffer=nb;b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(1e-4,t+d);s.connect(b).connect(a).connect(out);s.start(t,Math.random()*.2);s.stop(t+d)}
export const clack=(v=.5,f=620)=>{if(!ok()||v<.03)return;const n=ax.currentTime;if(n-last<.022)return;last=n;v=Math.min(1,v);f*=.94+Math.random()*.12;tone(f,.34*v,.07);tone(f*2.71,.13*v,.035);puff(f*3,.5*v,.03)}
export const thud=(v=.6)=>{if(!ok())return;clack(v,240);tone(120,.4*v,.12)}
export const note=f=>{if(!ok())return;tone(f,.36,.75);tone(f*3.93,.1,.2);puff(2600,.16,.02)}
export const jingle=()=>{if(!ok())return;const t=ax.currentTime;for(let i=0;i<5;i++)puff(2300+Math.random()*1500,.22,.05,4,t+i*.045+Math.random()*.02)}
export const whirr=()=>{if(!ok())return;puff(420,.3,.38,.8);tone(210,.06,.5,ax.currentTime,'triangle')}
export const quack=()=>{if(!ok())return;const t=ax.currentTime;for(const d of[0,.17]){const o=ax.createOscillator(),a=ax.createGain(),b=ax.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(330,t+d);o.frequency.exponentialRampToValueAtTime(210,t+d+.12);b.type='bandpass';b.frequency.value=1150;b.Q.value=3;a.gain.setValueAtTime(.0001,t+d);a.gain.linearRampToValueAtTime(.3,t+d+.02);a.gain.exponentialRampToValueAtTime(1e-4,t+d+.14);o.connect(b).connect(a).connect(out);o.start(t+d);o.stop(t+d+.16)}}
export const click=()=>{if(!ok())return;const t=ax.currentTime;puff(3200,.4,.025,2,t);puff(1800,.35,.03,2,t+.07)}
