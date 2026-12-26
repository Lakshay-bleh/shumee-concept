const root=document.documentElement,$=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
const AGES=$$('.ages a'),card=$('.card'),HOW=['Pull my nose','Push the beads over the top','Slide the bolt','Turn the red gear','Put the shapes in','Pull the cord, twice','Match all three']
let B=null,cur=null
const ui={
  show(i,open){cur=i;AGES.forEach((a,n)=>a.toggleAttribute('data-on',n==i));card.hidden=i==null;root.classList.toggle('near',i!=null);if(i==null)return
    const age=AGES[i].textContent.trim();card.classList.toggle('open',open);card.style.setProperty('--c',getComputedStyle(AGES[i]).getPropertyValue('--c'));$('.card h2').textContent=age+' years';$('.how').textContent=HOW[i];const l=$('.see');l.href=AGES[i].dataset.href;l.textContent=`See toys for ${age}`},
  found(i,v){AGES[i].toggleAttribute('data-found',v)},
  dead(){B=null;root.classList.remove('live','go','near');card.hidden=true}}
AGES.forEach((a,i)=>{a.dataset.href=a.href;a.addEventListener('click',e=>{if(!B||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();scrollTo({top:0});B.isOpen(i)?B.focus(i):B.open(i)})})
$('.shut').addEventListener('click',()=>B&&B.shut(cur));$('.back').addEventListener('click',()=>B&&B.focus(null));$('.doit').addEventListener('click',()=>B&&B.open(cur))
$('.snd').addEventListener('click',e=>{const off=e.target.toggleAttribute('data-off');e.target.textContent=off?'Sound off':'Sound on';B?.mute(off)})
addEventListener('keydown',e=>{if(e.key=='Escape')B?.focus(null)})
if(root.classList.contains('live')){(async()=>{try{
  const m=await import('./board.js');B=m.start($('#gl'),ui)}catch(e){console.info('Showing the plain version:',e.message);ui.dead()}})()}
