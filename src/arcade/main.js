import Lenis from 'lenis';
import { levels, ground, surface, brushes, player, renderScene, floorTrack, warmScenes } from './scenes.js';
import { PORTFOLIO_DATA as portfolio } from '../data/portfolio';

const { round, sin, cos, PI } = Math;
const asset = path => path.replace(/^\//,'');


// Tiny raster display. Coordinates here are physical pixels of the 160 × 116 LCD.
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const {projects, profile, journey, skillsAndLibraries: skills} = portfolio;
const lcd = $('#lcd'), ctx = lcd.getContext('2d', {alpha:false});
ctx.imageSmoothingEnabled = false;
function box(x,y,w,h,colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}
// Scanline fill keeps the silhouette hard even when the glass is magnified.
function poly(colour, ...points) {
  const ys = points.filter((_,i)=>i%2);
  for (let y=Math.min(...ys); y<Math.max(...ys); y++) {
    const cuts=[];
    for (let i=0, j=points.length-2; i<points.length; j=i, i+=2) {
      const a=points[i+1], b=points[j+1];
      if ((a<=y && b>y) || (b<=y && a>y))
        cuts.push(Math.round(points[i]+(y-a)*(points[j]-points[i])/(b-a)));
    }
    cuts.sort((a,b)=>a-b);
    for (let i=0;i<cuts.length;i+=2) box(cuts[i],y,cuts[i+1]-cuts[i],1,colour);
  }
}
let skin=0;
const night='#161327';
function cloud(x,y,k) {
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  box(0,5,36,3,'#ffdec6');box(6,2,22,5,'#fff5d6');box(10,0,10,4,'#fffbdf');
  box(3,8,38,2,'#ffb7a1');box(-6,8,7,1,'#fff0bc');
  ctx.restore();
}
function terrain(t) {
  const colors=skin===1 ? ['#141337','#1e2055','#302f73','#424284','#624693','#a25490','#cf6b96','#f49887']
    : skin===2 ? ['#54398d','#89499c','#a052a2','#d8699a','#fd7f84','#ffac71','#ffcb7b','#ffdf9a']
    : ['#2355ae','#306fc5','#408ee0','#50abed','#66c2f4','#96d4f6','#ffddad','#ffb989'];
  colors.forEach((c,i)=>box(0,i*9,160,10,c));
  if(skin===1) {
    for(let i=0;i<44;i++){
      const x=(i*23)%159, y=(i**2*17)%44;
      box(x,y,1,1,Math.cos(t*.003+i)>.4?'#fbfbd6':'#737fb8');
    }
    for(let i=-8;i<=8;i++) {
      const r=Math.floor(Math.sqrt(64-i*i));
      box(37-r,26+i,r*2+1,1,'#fff9cd');
      box(40-r,24+i,r*2+1,1,colors[Math.floor((24+i)/9)]);
    }
  } else for (const [x,y,k] of [[8,25,1],[107,16,.5],[120,39,1],[16,49,.5],[83,28,1],[146,22,.5],[-20,42,1]]) {
    cloud(Math.floor((x+220+t*.004)%220)-22,y,k);
  }
  for (const [x,y] of [[36,18],[12,41],[107,9],[49,32],[142,31],[121,27]]) {
    const l=Math.sin(t*.004+x)>0?3:1;
    box(x,y-(l-1)/2,1,l,'#fff');box(x-(l-1)/2,y,l,1,'#fff');
  }
  poly('#797cc4',0,57,13,49,31,65,47,51,71,72,85,60,110,55,117,60,139,41,160,57,160,86,0,86);
  poly('#ffe7cb',125,54,139,41,151,50,141,47,138,51,136,49);
  poly('#47549f',0,68,18,60,44,72,71,63,98,70,121,62,139,63,160,51,160,90,0,90);
  poly('#237591',0,66,21,75,44,76,92,68,126,79,160,62,160,89,0,89);
  for(let i=0;i<21;i++){
    const x=i*8,y=Math.round(70+Math.cos(i*11)*6-Math.abs(x-80)*.13);
    for(let j=0;j<4;j++) {
      const size=3+j*2;
      poly('#125360',x,y+j*5,x-size,y+9+j*5,x+size,y+9+j*5);
    }
  }
  if(skin===1) box(0,48,160,43,'#090e4d58');
  box(0,86,160,30,'#173446');
  for(let i=0;i<32;i++){
    const y=81+Math.round(Math.sin(i*3.6)*2);
    box(5*i,y,5,7,'#72c04c');box(i*5,y+4,5,6,'#34804b');box(i*5,y+8,5,4,'#234c40');
    box(i*5,y,3,2,'#b4df59');
    if(i%3===0)box(i*5,y-2,2,2,'#ffce66');
  }
  for(let i=0;i<60;i++)box((i*21)%160,94+(i*7)%22,4,2,'#234152');
}
function statusBar() {
  for(let i=0;i<3;i++){
    const x=8+i*12;
    poly(night,x,8,x+2,6,x+4,6,x+5,7,x+6,6,x+8,6,x+10,8,x+10,11,x+5,16,x,11);
    poly('#ff3452',x+1,8,x+4,7,x+5,9,x+6,7,x+9,8,x+9,11,x+5,15,x+1,11);
    box(x+2,8,2,2,'#ffbbab');
  }
  box(136,7,14,8,night);box(150,9,2,4,night);box(137,8,12,6,'#fff7cf');
  for(let i=0;i<3;i++)box(138+i*4,9,3,4,'#286552');
}
const glyphs={
  P:'1e11111e101010',R:'1e11111e141211',E:'1f10101e10101f',S:'0f10100e01011e',
  T:'1f040404040404',A:'0e11111f111111',' ':'00000000000000'
};
function pixelType(text,x,y,colour) {
  for(const letter of text){
    const rows=glyphs[letter].match(/../g);
    rows.forEach((row,j)=>{
      for(let i=0;i<5;i++) if(parseInt(row,16)&(16>>i)) box(x+i,y+j,1,1,colour);
    });
    x+=6;
  }
}


const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>n*n*(3-2*n);
const count = n=>String(n).padStart(2,'0');
const short = p=>p.shortTitle || p.title;
let jumpAt=-2000, stars=0, facing=1, movingUntil=0;
function jumpPlayer(){
  if(performance.now()-jumpAt<680)return;
  jumpAt=performance.now();stars++;
  $$('.loot').forEach(span=>span.textContent=count(stars));
  play([440,660,880]);
  schedulePaint();
}
function avatarTrack(c,w,x,t,miles,walk,mini=false){
  const dt=motion.matches?1:clamp((t-jumpAt)/690);
  const arc=dt*(1-dt)*4, jump=arc*(mini?27:42);
  const {r,glow,ellipse}=brushes(c);
  if(motion.matches)walk=false;
  player(c,x,ground-1,walk?miles*38:null,facing,jump,mini?1.65:1.06);
  if(dt>0&&dt<1){
    const y=ground-(mini?92:87)+6*sin(dt*PI*2);
    glow(x,y,18,'#ff922aa9');
    ellipse(x,y,4,6,'#f58419');ellipse(x,y-1,3,5,'#fff192');r(x-1,y-3,2,6,'#ffb93f');
    for(let i=0;i<8;i++){
      const a=i*PI/4;r(x+cos(a)*dt*25,y+sin(a)*dt*25,2,2,'#fff9b5');
    }
  }
  if(walk)for(let i=0;i<6;i++)r(x-facing*(13+((t*.06+i*9)%32)),ground-2-i%3*2,3,1,'#fff9baab');
}


// One controller drives both the tiny screen and the full-width scene.
const canvas=$('#stage'), screen=$('.screen'), scene=canvas.getContext('2d',{alpha:false});
const art=$('.panorama'), game=$('.world'), launch=$('.launch'), travel=$('#work');
const photo=new Image();
photo.src='assets/pocket.png';
$('.photo-pixels').src=photo.src;
const demo=surface(365,270), demoPen=demo.getContext('2d');
const max=projects.length, current=n=>(n%max+max)%max;
const map=$('#map'), help=$('#help');
let level=0, preview=false, toolsOpen=false, origin=0, place=0, miles=0;
let phase=0, isPlaying=false, lcdLive=true, stageLive=false, look=0;
let paintJob=0, painted=0, lastScroll=0;
function lcdText(str,x,y,size,tone='#fff2cd'){
  ctx.font='bold '+size+'px monospace';ctx.textAlign='center';ctx.fillStyle=tone;
  ctx.fillText(str,x,y,150);
}
function portrait(t) {
  terrain(t);
  const dx=22+look, dy=2+round(sin(t*.0028));
  if(photo.naturalWidth){
    ctx.drawImage(photo,dx,dy);
    if(t%5000>4840){
      for(let x of [dx+44,dx+63]){
        box(x,dy+46,10,3,'#db7953');box(x+1,dy+48,8,1,'#652f30');
      }
    }
  }
  statusBar();
  box(33,96,94,15,night);box(36,94,88,2,night);box(36,111,88,1,'#ffa436');
  pixelType('PRESS START',51,100,'#fffbd3');
  if(t%1150<845)poly('#ff8937',40,99,46,103,40,107);
}
function renderPocket(t){
  // During the zoom, both displays use the same frame and camera.
  if(phase>=.22){
    ctx.drawImage(canvas,0,0,160,116);
    if(!preview && phase<.44){
      ctx.globalAlpha=1-(phase-.22)/.22;
      portrait(t);
      ctx.globalAlpha=1;
    }
    return;
  }
  if(!preview){portrait(t);return}
  const id=origin, p=projects[id], bg=levels[id][6];
  renderScene(demoPen,365,id,-42,t);
  floorTrack(demoPen,365,id,place);
  avatarTrack(demoPen,365,66,t,t/900,true,true);
  ctx.drawImage(demo,0,0,160,116);
  box(5,5,49,13,night);lcdText('LVL '+p.index,29,15,9,bg);
  box(113,5,42,13,night);lcdText('◆ '+count(stars),134,15,9,ivoryText);
  if(toolsOpen){
    box(6,22,148,89,'#100e24f5');
    lcdText(short(p),80,38,12,bg);
    p.libraries.slice(0,4).forEach((s,i)=>lcdText(s,80,52+i*11,9));
    lcdText('▼ RETURN',80,104,8,bg);
  }else{
    box(0,98,160,18,night);lcdText('◀ '+short(p)+' ▶',80,111,11);
  }
}
const ivoryText='#fff1ad';
const blend=surface(canvas.width,canvas.height), blendPen=blend.getContext('2d',{alpha:false});
function paintLevel(t) {
  const w=canvas.width, center=place-Math.floor(place), a=Math.floor(place);
  const start=current(origin+a), next=current(start+1);
  const travelX=w*.62, mix=smooth(clamp((center-.21)/.58));
  // Composite whole scenes so the sky, weather and floor share one fade.
  if(mix<1){
    renderScene(scene,w,start,-center*travelX,t);
    floorTrack(scene,w,start,miles);
  }
  if(mix>0){
    const pen=mix===1?scene:blendPen;
    renderScene(pen,w,next,(1-center)*travelX,t);
    floorTrack(pen,w,next,miles);
    if(mix<1){
      scene.globalAlpha=mix;
      scene.drawImage(blend,0,0);
      scene.globalAlpha=1;
    }
  }
  avatarTrack(scene,w,w<400?w*.21:w*.418,t,miles,t<movingUntil);
}
// Advance scrolling, layout and canvas in this order, once per display frame.
let dirty=true, lastFrame=0, scrollClock=0;
function paint(t){
  paintJob=0;
  if(document.hidden||$('dialog[open]'))return;
  const gap=t-lastFrame, dt=gap>100?16.67:Math.max(0,gap);
  lastFrame=t;
  scrollClock+=dt;
  scroller?.raf(scrollClock);
  const update=dirty || scrollY!==previous;
  if(update){
    dirty=false;
    frame(t,dt);
  }
  if(update || t-jumpAt<740 || t-painted>=(stageLive||preview?30:46)){
    if(stageLive)paintLevel(motion.matches?0:t);
    if(lcdLive)renderPocket(motion.matches?0:t);
    painted=t;
  }
  if(scroller?.isAnimating || (!motion.matches && (lcdLive||stageLive)))schedulePaint();
}
function schedulePaint(){
  if(!paintJob)paintJob=requestAnimationFrame(paint);
}
photo.onload=()=>{painted=-100;schedulePaint()};
document.addEventListener('visibilitychange',requestTick);
function switchShell(){
  skin=current(skin+1)%3;
  $('.machine').dataset.skin=String(skin);
  $('#announcement').textContent=['Orange','Graphite','Blue'][skin]+' console';
  play([440,659,880]);
  if(!motion.matches) $('.sprite').animate([
    {transform:'scale(1)'},{transform:'scale(1.28) rotate(12deg)'},{transform:'scale(1)'}
  ],{duration:330});
  schedulePaint();
}
$('.sprite').addEventListener('click',switchShell);
const bindings=[
  ['left','←','Previous project'],['right','→','Next project'],
  ['up','↑','Jump for a coin'],['down','↓','Show project tools'],
  ['a','A','Read the case study'],['b','B','Back or change colour'],
  ['select','SELECT','Open project map'],['start','START','Enter the side-scroller']
];
$('.bindings').innerHTML=bindings.map(([k,label,info])=>
  `<button data-command="${k}"><kbd>${label}</kbd> ${info}</button>`).join('');
$$('.bindings button').forEach(el=>el.onclick=()=>{help.close();control(el.dataset.command)});
bindings.forEach(([k,label,info])=>$('[data-key='+k+']').title=info);
function showDialog(dialog){
  cancelNavigation();
  scroller?.stop();
  dialog.showModal();
}
$('.guide-link').onclick=()=>showDialog(help);
$$('.popup').forEach(el=>{
  $('.x',el).onclick=()=>el.close();
  el.addEventListener('click',e=>{
    const bounds=el.getBoundingClientRect();
    if(e.target===el && (e.clientY<bounds.top || e.clientX<bounds.left || e.clientX>bounds.right || e.clientY>bounds.bottom))el.close();
  });
});
$$('dialog').forEach(el=>{
  el.setAttribute('data-lenis-prevent','');
  el.addEventListener('close',()=>{
    if(!$('dialog[open]'))scroller?.start();
    requestTick();
  });
});
function showIndex(){
  if(!$('.map-grid').children.length){
    $('.map-grid').innerHTML=projects.map((p,i)=>`
      <button data-world="${i}" style="animation-delay:${.03*i}s">
        <canvas width="480" height="270" aria-hidden="true"></canvas><span class="mono">${p.index}</span>
        <b>${short(p)} ${icon('ne')}</b>
      </button>`).join('');
    $$('.map-grid button').forEach((button,i)=>{
      const c=$('canvas',button).getContext('2d');
      renderScene(c,480,i,-95,0,true);
      floorTrack(c,480,i,0);
      button.onclick=()=>{map.close();goLevel(i)};
    });
  }
  showDialog(map);
  play([330,494,660]);
}
$('.map-toggle').onclick=showIndex;
function refreshPocket(){
  const msg=preview?'Level '+projects[origin].index+', '+projects[origin].title:'Title screen';
  $('#announcement').textContent=toolsOpen?msg+' · '+projects[origin].libraries.join(', '):msg;
  $('.screen').setAttribute('aria-label','Enter '+short(projects[origin])+' level');
  $('[data-key=a]').title='Open '+short(projects[origin])+' case study';
  painted=-100;schedulePaint();requestTick();
}
function control(key) {
  if(key==='select'){showIndex();return}
  if(key==='start'){goLevel(origin);return}
  if(key==='a'){openProject(origin);return}
  if(key==='b'){
    if(toolsOpen)toolsOpen=false;
    else if(preview){preview=false;setOrder(0)}
    else {switchShell();return}
    play([392,262]);
  } else if(key==='down'){
    preview=true;toolsOpen=!toolsOpen;play(toolsOpen?[440,330]:[330,440]);
  } else if(key==='up'){
    preview=true;toolsOpen=false;jumpPlayer();
  } else {
    facing=key==='left'?-1:1;
    setOrder(current(origin+facing));preview=true;toolsOpen=false;
    play([392+40*origin]);
    if(!motion.matches)lcd.animate([{filter:'brightness(1.65)'},{filter:'none'}],{duration:255});
  }
  refreshPocket();
}
$$('[data-key]').forEach(el=>el.onclick=()=>control(el.dataset.key));
screen.onclick=()=>control('start');
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||$('dialog[open]')||e.target.matches('input'))return;
  const key=e.key.toLowerCase();
  if(isPlaying){
    if(key==='arrowleft'||key==='arrowright')stepLevel(key==='arrowleft'?-1:1);
    else if(key==='a')openProject(level);
    else if(key==='m')showIndex();
    else if(key==='b')backToConsole();
    else if(key===' '&&!e.target.closest('button,a'))jumpPlayer();
    else return;
  }else if(scrollY<hero.offsetHeight*.7){
    const k={arrowleft:'left',arrowright:'right',a:'a',b:'b',m:'select',escape:'b'}[key]
      || (e.target.closest('.machine') && {arrowup:'up',arrowdown:'down'}[key])
      || (!e.target.closest('button,a') && key==='enter'?'start':null);
    if(!k)return;
    const el=$('[data-key='+k+']');
    el.classList.add('pressed');setTimeout(()=>el.classList.remove('pressed'),170);control(k);
  }else return;
  e.preventDefault();
});

const icon = name => '<svg aria-hidden="true" class="ico"><use href="#'+name+'"/></svg>';
const ext = (url,text) => `<a class="pill" target="_blank" rel="noopener noreferrer" href="${url}">${text}${icon('ne')}</a>`;
function letters(el,str,offset=0) {
  el.replaceChildren(...Array.from(str,(s,i)=>{
    const letter=document.createElement('i');
    letter.className='type-glyph';letter.textContent=s;
    letter.style.setProperty('--i',i+offset);
    letter.style.setProperty('--delay',(i+offset)*.027+'s');
    return letter;
  }));
}
$$('.name-line>span').forEach((el,i)=>letters(el,el.textContent,7*i));
$$('.about-text .title,.stack-top .title,.talk').forEach(el=>{
  const text=el.firstChild;
  const span=document.createElement('span');
  letters(span,text.textContent);
  text.replaceWith(span);
});
const stops=$('.stops');
let showing=-1;
function setOrder(first) {
  place=0;
  if(first===origin && stops.childElementCount)return;
  origin=first;
  showing=-1;
  stops.innerHTML=Array.from({length:max},(_,i)=>{
    const j=current(i+origin);
    return `<button data-id="${j}" aria-label="Travel to ${projects[j].title}"><span>${short(projects[j])}</span></button>`;
  }).join('');
  $$('button',stops).forEach(b=>b.onclick=()=>goLevel(Number(b.dataset.id)));
}
setOrder(0);
function changeProject(id){
  if(showing===id)return;
  const p=projects[id];
  level=showing=id;
  game.style.setProperty('--light',levels[id][6]);
  $('#level').textContent='LVL '+p.index+' / '+count(max);
  $('#genre').textContent=p.category;
  const name=$('#level-name'), label=short(p);
  name.classList.toggle('long',label.length>=10);
  name.classList.toggle('longest',label.length>=15);
  name.innerHTML=label.split(' ').map(s=>'<span class="word">'+s+'</span>').join(' ');
  $('#tagline').textContent=p.tagline;
  $('#read-case').dataset.project=id;
  const live=$('#visit');
  live.hidden=!p.liveUrl;
  if(p.liveUrl)live.href=p.liveUrl;else live.removeAttribute('href');
  $$('.stops button').forEach(b=>{
    if(+b.dataset.id===id)b.setAttribute('aria-current','step');
    else b.removeAttribute('aria-current');
  });
  $('.forward').setAttribute('aria-label',id===current(origin-1)?'Continue to tech stack':'Next level');
  $('.prev').setAttribute('aria-label',id===origin?'Return to console':'Previous level');
  if(motion.matches || !stageLive || (destination!==null && destination!==id))return;
  $$('.word',name).forEach((el,i)=>el.animate([
    {clipPath:'inset(0 0 100% 0)',transform:'translate('+facing*26+'%,.27em) skewX(-9deg)'},
    {clipPath:'inset(-.2em)',transform:'none'}
  ],{duration:385,delay:28*i,easing:'cubic-bezier(.16,.78,.13,1)',fill:'backwards'}));
  $$('.typebar,#tagline,.game-actions').forEach((el,i)=>{
    el.getAnimations().forEach(anim=>anim.cancel());
    el.animate([{opacity:.35,transform:'translateX('+facing*(14+8*i)+'px)'},{opacity:1,transform:'none'}],
      {duration:310,easing:'ease-out',delay:28*i,fill:'backwards'});
  });
}
let scroller, destination=null, pendingFocus=null, scrubbing=false;
function cancelNavigation(){
  destination=null;
  pendingFocus=null;
  scrubbing=false;
}
function configureScroll(){
  scroller?.destroy();
  cancelNavigation();
  // Touch momentum and reduced-motion scrolling stay under browser control.
  scroller=motion.matches ? null : new Lenis({lerp:.135, syncTouch:false});
  scroller?.on('virtual-scroll',({event,deltaY})=>{
    if(deltaY && !event.ctrlKey && !$('dialog[open]')){
      cancelNavigation();
      schedulePaint();
    }
  });
  resize();
}
function travelTo(top,complete){
  scrubbing=false;
  const done=()=>{destination=null;complete?.();requestTick()};
  if(scroller){
    scroller.start();
    const screens=Math.abs(top-scrollY)/innerHeight;
    scroller.scrollTo(top,{
      duration:Math.min(1.26, .32+.34*Math.sqrt(screens)),
      easing:smooth,
      onComplete:done
    });
  }else{
    window.scrollTo({top,behavior:'instant'});
    done();
  }
  requestTick();
}
$$('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
  const target=document.getElementById(link.hash.slice(1));
  if(!target)return;
  event.preventDefault();
  if(location.hash!==link.hash)history.pushState(null,'',link.hash);
  cancelNavigation();
  if(target===travel)pendingFocus=game;
  else if(target===launch)pendingFocus=hero;
  const margin=parseFloat(getComputedStyle(target).scrollMarginTop)||0;
  travelTo(scrollY+target.getBoundingClientRect().top-margin,()=>{
    if(target!==travel && target!==launch){
      target.tabIndex=-1;
      target.focus({preventScroll:true});
    }
  });
}));
addEventListener('popstate',()=>{
  cancelNavigation();
  scroller?.stop();
  scroller?.start();
  requestTick();
});
function goLevel(id) {
  if(!isPlaying) {
    pendingFocus=game;
    setOrder(id);preview=true;toolsOpen=false;refreshPocket();
  }
  destination=id;
  if(motion.matches){place=current(id-origin);miles=place}
  travelTo(height+(motion.matches?0:distanceTo(current(id-origin))));
  play([392,587,784]);
}
function stepLevel(dir) {
  const next=current((destination??level)-origin)+dir;
  if(next===max){$('.skip').click();return}
  if(next<0){backToConsole();return}
  goLevel(current(next+origin));
}
function backToConsole(){
  cancelNavigation();
  pendingFocus=hero;
  travelTo(0);
}
$('.prev').onclick=()=>stepLevel(-1);
$('.forward').onclick=()=>stepLevel(1);
$('.jump').onclick=jumpPlayer;
let swipeStart;
game.addEventListener('touchcancel',()=>{swipeStart=null},{passive:true});
game.addEventListener('touchstart',e=>{
  swipeStart=e.touches.length===1?e.touches[0]:null;
},{passive:true});
game.addEventListener('touchend',e=>{
  if(!swipeStart)return;
  const dx=e.changedTouches[0].clientX-swipeStart.clientX,dy=e.changedTouches[0].clientY-swipeStart.clientY;
  if(Math.abs(dx)>54&&Math.abs(dx)>Math.abs(dy)*1.5)stepLevel(dx<0?1:-1);
  swipeStart=null;
},{passive:true});
game.addEventListener('click',e=>{if(!e.target.closest('a,button,.project-copy')&&!motion.matches)jumpPlayer()});

// Native modal handles focus containment, dismissal by Escape and focus restoration.
const sheet=$('#case');
function openProject(index) {
  if(index<0||index>=projects.length) return;
  const p=projects[index], next=(index+1)%projects.length;
  $('.case-top span').textContent='Project '+p.index+' / '+count(projects.length)+'   ·   '+p.year;
  const article=document.createElement('article');
  sheet.style.setProperty('--case-color',levels[index][6]);
  article.innerHTML=`
    <canvas class="chapter-art" width="480" height="207" aria-hidden="true"></canvas>
    <p class="mono">${p.category}</p>
    <h2 id="case-title" class="title">${p.title}</h2>
    <p class="lead">${p.role}</p>
    ${p.liveUrl||p.repoUrl?`<div class="project-links">
      ${p.liveUrl?ext(p.liveUrl,'Visit site'):''}
      ${p.repoUrl?ext(p.repoUrl,'Source code'):''}
    </div>`:''}
    <img src="${asset(p.image)}" alt="${p.title} project preview">
    <p>${p.summary}</p>
    <h3>Challenge</h3><p>${p.challenge}</p>
    <h3>Solution</h3><p>${p.solution}</p>
    <h3>Highlights</h3><ul>${p.highlights.map(s=>'<li>'+s+'</li>').join('')}</ul>
    <h3>Architecture</h3>
    <dl>${Object.entries(p.architecture).map(([k,v])=>'<dt class="mono">'+k+'</dt><dd>'+v+'</dd>').join('')}</dl>
    <div class="tags">${p.libraries.map(l=>'<span>'+l+'</span>').join('')}</div>
    <button class="next between" data-project="${next}">
      <span class="mono">Next project</span><span class="flex">${short(projects[next])}${icon('arr')}</span>
    </button>`;
  const cover=$('canvas',article).getContext('2d');
  cover.translate(0,-22);
  renderScene(cover,480,index,-95,0,true);
  $('article',sheet).replaceWith(article);
  if(!sheet.open) showDialog(sheet);
  sheet.scrollTop=0;
  $('.dismiss').focus({preventScroll:true});
  play([392,523,784]);
}
document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-project]');
  if(trigger) openProject(Number(trigger.dataset.project));
});
$('.dismiss').addEventListener('click',()=>sheet.close());
sheet.addEventListener('click',e=>{
  if(e.target===sheet && e.clientX<sheet.getBoundingClientRect().left) sheet.close();
});

// Keyboard uses the original relationships, including secondary tools.
$('.key-info .led').nextSibling.nodeValue=skills.length+' keys';
const rows=[...new Set(skills.map(s=>s.category))];
$('.key-rows').innerHTML=rows.map(name=>`
  <div class="key-row">
    <h3>${name}</h3>
    <div class="keys">${skills.filter(s=>s.category===name).map(s=>
      `<button class="key" data-skill="${s.id}" aria-pressed="false" aria-controls="matches">${s.name}</button>`
    ).join('')}</div>
  </div>`).join('');
function selectSkill(s) {
  $$('.key').forEach(k=>k.setAttribute('aria-pressed',String(k.dataset.skill===s.id)));
  $('#matches').innerHTML=`
    <div class="readout"><strong>${s.name}</strong><span class="mono">${s.tier} · ${s.usedInProjectIds.length} project${s.usedInProjectIds.length===1?'':'s'}</span></div>
    <div id="related">${s.usedInProjectIds.map(id=>{
      const i=projects.findIndex(p=>p.id===id);
      return `<button data-project="${i}">${short(projects[i])}${icon('ne')}</button>`;
    }).join('')}</div>`;
}
$$('.key').forEach((key,i)=>{
  key.style.setProperty('--sx',(i%5-2)*52+'px');
  key.style.setProperty('--delay',(Math.floor(i/4)*55+(i%4)*37)+'ms');
});
selectSkill(skills[0]);
$$('.key').forEach((k,i)=>k.addEventListener('click',()=>{
  selectSkill(skills.find(s=>s.id===k.dataset.skill));
  play([220*2**([0,2,4,7,9,12,14,16][i%8]/12)]);
  const bottom=$('#matches').getBoundingClientRect().bottom;
  if(bottom>innerHeight)travelTo(scrollY+bottom-innerHeight+20);
}));

$('#bio').textContent=profile.studioPassBio;
$('.badge').innerHTML=$('.sprite svg').innerHTML;
$('#timeline').innerHTML=journey.map((j,i)=>`
  <details data-reveal ${!i?'open':''}>
    <summary><span class="mono">${j.period}</span><strong>${j.title}<small>${j.organization}</small></strong><i class="tick"></i></summary>
    <div class="milestone"><p>${j.detail}</p><p class="mono">${j.kind} · ${j.location}</p></div>
  </details>`).join('');
$('#availability').textContent=profile.availability;
$('#socials').innerHTML=profile.socials.map(s=>`
  <a class="flex" href="${s.href}" ${s.href.startsWith('https')?'target="_blank" rel="noopener noreferrer"':''}>${s.label}${icon('ne')}</a>`).join('');
let copyTimer;
$('#copy').addEventListener('click',async()=>{
  const label=$('#copy [role=status]');
  let ok=false;
  try {await navigator.clipboard.writeText(profile.email);ok=true}
  catch {
    const range=document.createRange(), sel=getSelection();
    range.selectNodeContents($('#copy span'));
    sel.removeAllRanges();sel.addRange(range);
    try {ok=document.execCommand('copy')} catch {}
    if(ok)sel.removeAllRanges();
  }
  label.textContent=ok?'Copied!':'Select and copy';
  if(ok) play([523,659,784]);
  clearTimeout(copyTimer);
  copyTimer=setTimeout(()=>label.textContent='Copy email',2300);
});

// Short synthesized feedback only after opt-in.
const sound=$('.sound');
let audio, enabled=false;
function play(notes) {
  if(!enabled || !audio) return;
  const start=audio.currentTime;
  notes.forEach((f,i)=>{
    const at=start+i*.065, gain=audio.createGain(), tone=audio.createOscillator();
    tone.type='triangle';
    tone.frequency.value=f;
    gain.gain.setValueAtTime(.001,at);
    gain.gain.linearRampToValueAtTime(.112,at+.009);
    gain.gain.exponentialRampToValueAtTime(.001,at+.13);
    tone.connect(gain).connect(audio.destination);tone.start(at);tone.stop(at+.15);
  });
}
sound.addEventListener('click',async()=>{
  if(!audio) audio=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended') await audio.resume();
  enabled=!enabled;
  sound.setAttribute('aria-pressed',String(enabled));
  $('#sound-state').textContent=enabled?'on':'off';
  play([330,494,659]);
});


// Motion orchestration. Native scrolling keeps anchors, touch and browser history intact.
const header=$('.header'), menu=$('.menu');
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  header.classList.toggle('expanded',open);
  header.classList.remove('away');
  if(open) $('.nav a').focus({preventScroll:true});
}
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',e=>{
  if(header.classList.contains('expanded') && !menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && header.classList.contains('expanded')){
    setMenu(false);menu.focus();
  }
});
header.addEventListener('focusout',e=>{
  if(!header.contains(e.relatedTarget)) setMenu(false);
});
const revealObserver=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(!e.isIntersecting)return;
    e.target.classList.add('revealed');
    revealObserver.unobserve(e.target);
  });
},{rootMargin:'0px 0px -3% 0px'});
$$('[data-reveal]').forEach(el=>revealObserver.observe(el));
document.body.classList.add('watch');

const hero=$('.hero'), slot=$('.console-slot'), lift=$('.lift'), machine=$('.machine');
const intro=$('.intro'), note=$('.note'), foot=$('.herofoot');
const quote=$('.manifesto p'), textNodes=[];
for(const node of [quote,$('em',quote)]){
  for(const part of [...node.childNodes]) {
    if(part.nodeType!==Node.TEXT_NODE)continue;
    const content=part.textContent.split(/(\s+)/).map(s=>{
      if(!s.trim())return s;
      const span=document.createElement('span');span.textContent=s;return span;
    });
    part.replaceWith(...content);
  }
}
textNodes.push(...$$('span',quote));
const menuLinks=$$('.nav a'), sections=menuLinks.map(a=>$(a.hash));

const rail=$('.rail'), scrubber=$('input',rail), card=$('.photo'), timeline=$('#timeline');
const finish=$('.finish'), finalPen=finish.getContext('2d');
let artWidth=0, artHeight=0;
let height=0, viewport=0, step=0, previous=scrollY, lastDirection=0;
let footerHeight=0, railHeight=0;
const railOutput=$('output',rail);
let px=0, py=0, mx=0, my=0, syncLayout=true, shownProgress=-1;
function requestTick(){
  dirty=true;
  schedulePaint();
}
function measure(){
  const oldStep=step, oldHeight=height;
  height=hero.offsetHeight;
  viewport=game.offsetHeight;
  step=Math.max(0,(travel.offsetHeight-viewport)/max);
  artWidth=Math.max(1,art.clientWidth);
  artHeight=Math.max(1,art.clientHeight);
  railHeight=rail.offsetHeight;
  footerHeight=$('footer').offsetHeight;
  launch.style.setProperty('--pin-top',Math.min(0,viewport-height)+'px');
  launch.style.setProperty('--intro-height',height+'px');
  const pixels=Math.max(300,Math.min(616,round(artWidth*270/artHeight)));
  if(canvas.width!==pixels)canvas.width=blend.width=pixels;
  finish.width=Math.max(210,Math.min(780,round(innerWidth/2.5)));
  paintFinish(0);
  // Preserve the active project through rotation and motion-preference changes.
  if(isPlaying && (oldStep!==step || oldHeight!==height)){
    const index=current(level-origin);
    place=index;
    const top=height+distanceTo(index);
    if(scroller){
      scroller.resize();
      scroller.scrollTo(top,{immediate:true});
    }else window.scrollTo({top,behavior:'instant'});
  }
  syncLayout=false;
}
function distanceTo(index) {
  return step*(index+(index>0?.45:0));
}
function paintFinish(p) {
  const w=finish.width, c=finalPen;
  c.clearRect(0,0,w,55);
  const {r,line}=brushes(c);
  // Finish flag and a run-up on top of the orange footer.
  r(w-20,15,2,40,'#171717');
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    r(w-38+i*3,16+j*3,3,3,(i+j)%2?'#1b1b19':'#ff570e');
  }
  const hops=3;
  for(let i=1;i<=hops;i++){
    const x=round((w-82)*((i-.5)/hops)+20);
    if(p<(i-.5)/hops){
      r(x,20,6,8,'#fa6017');r(x+2,20,2,6,'#ffc558');
    }
  }
  player(c,20+round(p*(w-82)),54,p>0&&p<1?p*w*.14:null,1,16*Math.abs(sin(p*PI*hops)));
}
function frame(t,dt){
  const reduce=motion.matches, vh=innerHeight;
  // Media styles can take effect a frame before the change event is delivered.
  if(syncLayout || reduce!==(step===0))measure();
  const y=Math.max(0,scroller?.isAnimating?scroller.animatedScroll:scrollY), delta=y-previous;
  const direction=Math.sign(delta);
  if(direction && direction!==Math.sign(lastDirection))lastDirection=0;
  lastDirection+=delta; previous=y;

  const slotBounds=slot.getBoundingClientRect(), bounds=hero.getBoundingClientRect();
  const sectionRects=sections.map(el=>el.getBoundingClientRect());
  const qr=quote.getBoundingClientRect(), pic=card.getBoundingClientRect(), lines=timeline.getBoundingClientRect();
  const end=finish.getBoundingClientRect();
  const total=Math.max(1,document.documentElement.scrollHeight-vh);
  phase=reduce?0:clamp((y-height+viewport)/viewport);
  isPlaying=reduce?(y>height-viewport*.45 && y<height+viewport*.68)
    :phase>.76 && y<height+step*max+viewport*.28;
  stageLive=reduce?game.getBoundingClientRect().top<vh&&game.getBoundingClientRect().bottom>0:
    phase>=.22 && y<height+step*max+viewport;
  lcdLive=bounds.bottom>0 && phase<.59;
  // The enlarged, shaded console is expensive even behind an opaque canvas.
  hero.classList.toggle('covered',phase>=.96);
  // Inert regions can't trap keyboard focus behind the active plane.
  game.toggleAttribute('inert',!reduce && !isPlaying);
  hero.toggleAttribute('inert',!reduce && phase>.76);
  if(pendingFocus && (pendingFocus===game?isPlaying:y<height*.25)){
    pendingFocus.focus({preventScroll:true});
    pendingFocus=null;
  }
  header.classList.toggle('playing',isPlaying);
  header.classList.toggle('compact',y>26);
  if(y<50||lastDirection< -8||reduce)header.classList.remove('away');
  else if(lastDirection>18 && !header.classList.contains('expanded')) header.classList.add('away');
  menuLinks.forEach((a,i)=>{
    const rect=sectionRects[i];
    if(i===0?isPlaying:rect.top<=vh*.35 && rect.bottom>vh*.35)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });

  // Project the physical LCD rectangle onto the large canvas during the camera move.
  if(lcdLive || phase<1 || shownProgress!==phase) {
    const p=phase, enter=smooth(clamp(p/.49)), fade=smooth(clamp(p/.34));
    const zoom=smooth(clamp((p-.34)/.66)), sw=slotBounds.width;
    const targetScale=Math.max(artWidth/(sw*.752),viewport/(sw*.545))*1.04;
    const scale=1+.18*enter+(targetScale-1.18)*zoom**1.45;
    const cx=slotBounds.left+sw/2, cy=slotBounds.top-bounds.top+slotBounds.height/2;
    const tx=(artWidth/2-cx)*enter;
    const ty=(height-viewport/2-cy+.284*sw*scale)*enter;
    if(!reduce){
      const follow=1-Math.exp(-dt/65);
      mx+=(px-mx)*follow; my+=(py-my)*follow;
      if(Math.abs(mx-px)+Math.abs(my-py)>.01)requestTick();
    }else mx=my=0;
    const tilt=1-enter, rot=innerWidth<=760?9:12;
    machine.style.transform='rotateZ('+rot*tilt+'deg) rotateX('+((13-my*6)*tilt)+'deg) rotateY('+((-13+mx*7)*tilt)+'deg)';
    lift.style.transform=p?'translate3d('+tx+'px,'+ty+'px,0) scale('+scale+')':'';
    intro.style.transform=p?'translate3d('+(-p*30)+'vw,'+(-p*40)+'vh,0)':'';
    intro.style.opacity=1-fade;
    foot.style.opacity=note.style.opacity=1-clamp(p*8);
    if(p>.46 && p<.99){
      const x=Math.max(0,(artWidth-.755*sw*scale)*.5);
      const yPad=Math.max(0,(viewport-.545*sw*scale)*.5);
      // Scale the composited viewport, avoiding a fresh full-screen mask every frame.
      const sx=1-2*x/artWidth, sy=1-2*yPad/viewport;
      game.style.transform='translate3d('+x+'px,'+yPad+'px,0) scale('+sx+','+sy+')';
      game.style.borderRadius=(sw*.022*(1-zoom))+'px';
      art.style.transform='scaleY('+Math.min(viewport/artHeight,1/sy)+')';
      const fit=Math.min(sx,sy);
      game.style.setProperty('--hud-scale',(fit/sx)+','+(fit/sy));
    }else{
      game.style.transform='';
      game.style.borderRadius='';
      art.style.transform='';
      game.style.removeProperty('--hud-scale');
    }
    game.style.opacity=reduce?1:smooth(clamp((p-.49)/.10));
    game.style.setProperty('--hud',smooth(clamp((p-.71)/.26)));
    shownProgress=p;
  }
  if(!reduce){
    const raw=clamp((y-height)/Math.max(1,step*max))*max;
    const center=Math.min(max-1,Math.max(0,raw-.45));
    const fraction=center-Math.floor(center);
    const target=Math.floor(center)+smooth(clamp((fraction-.13)/.74));
    // Track the user's gesture immediately, settle on one illustration at rest.
    if(delta){
      if(isPlaying)facing=direction;
      movingUntil=t+155;lastScroll=t;
    }
    miles=raw+phase;
    const resting=round(center);
    // Ease in and out of a pause without jumping back to a stale scroll position.
    const settle=smooth(clamp((t-lastScroll-90)/250));
    const goal=target+(resting-target)*settle;
    if(Math.abs(place-goal)>1 || !stageLive)place=goal;
    else place+=(goal-place)*(1-Math.exp(-dt/40));
    if(Math.abs(place-resting)<.0005)place=resting;
    else if(stageLive)requestTick();
    changeProject(current(origin+round(place)));
  }else changeProject(current(origin+round(place)));

  rail.classList.toggle('visible',y>vh*.25);
  rail.classList.toggle('in-world',isPlaying);
  const proportion=clamp(y/total);
  if(!scrubbing)scrubber.value=round(proportion*1000);
  rail.style.setProperty('--progress',proportion);
  rail.style.setProperty('--position',proportion*railHeight+'px');
  const chapter=end.top<vh*.65?'Contact':sectionRects[2].top<vh*.54?'About':
    sectionRects[1].top<vh*.54?'Stack':isPlaying?short(projects[level]):'Home';
  if(railOutput.textContent!==chapter)railOutput.textContent=chapter;
  const description=chapter+' '+round(proportion*100)+'%';
  if(scrubber.getAttribute('aria-valuetext')!==description)scrubber.setAttribute('aria-valuetext',description);

  if(pic.top<vh&&pic.bottom>0){
    const scan=reduce?1:smooth(clamp((vh*.95-pic.top)/Math.min(pic.height*.75,vh*.5)));
    card.style.setProperty('--scan',scan*100+'%');
    card.style.rotate=(reduce?-5:-10+scan*5)+'deg';
  }
  timeline.style.setProperty('--played',(reduce?100:100*clamp((vh*.66-lines.top)/lines.height))+'%');
  const fill=clamp((vh*.93-qr.top)/(vh*.55));
  textNodes.forEach((span,i)=>span.style.opacity=reduce?1:.2+clamp(fill*textNodes.length-i+.8)*.8);
  if(end.top<vh)paintFinish(reduce?1:clamp((vh-end.top)/Math.max(1,Math.min(vh*.72,footerHeight))));
}
scrubber.addEventListener('input',()=>{
  cancelNavigation();
  const top=+scrubber.value/1000*(document.documentElement.scrollHeight-innerHeight);
  if(scroller){
    scrubbing=true;
    scroller.scrollTo(top,{lerp:.32,onComplete:()=>{scrubbing=false;requestTick()}});
  }else window.scrollTo({top,behavior:'instant'});
  requestTick();
});
if(matchMedia('(hover:hover) and (pointer:fine)').matches) {
  hero.addEventListener('pointermove',e=>{
    if(motion.matches||e.pointerType==='touch')return;
    px=e.clientX/innerWidth*2-1;
    py=e.clientY/innerHeight*2-1;
    look=Math.round(px);
    requestTick();
  });
  hero.addEventListener('pointerleave',()=>{px=py=look=0;requestTick()});
}
addEventListener('scroll',requestTick,{passive:true});

function resize(){syncLayout=true;requestTick()}
addEventListener('resize',resize);
const observer=new ResizeObserver(resize);
[hero,game,document.body].forEach(el=>observer.observe(el));
motion.addEventListener('change',configureScroll);
$('.replay').addEventListener('click',()=>{
  cancelNavigation();
  if(scroller)scroller.scrollTo(0,{immediate:true});
  else window.scrollTo({top:0,behavior:'instant'});
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  $('.brand').focus({preventScroll:true});
  stars=skin=0;preview=toolsOpen=false;
  machine.dataset.skin='0';setOrder(0);refreshPocket();
  $$('.loot').forEach(span=>span.textContent='00');
  play([330,494,659]);
  if(!motion.matches) {
    document.documentElement.classList.add('booting');
    setTimeout(()=>document.documentElement.classList.remove('booting'),2200);
  }
  requestTick();
});
configureScroll();
warmScenes(max);


(() => {
  const grain=document.createElement('canvas');
  grain.width=grain.height=152;
  const c=grain.getContext('2d'), img=c.createImageData(152,152);
  for(let i=0;i<img.data.length;i+=4) {
    img.data[i]=img.data[i+1]=img.data[i+2]=Math.random()*255;
    img.data[i+3]=255;
  }
  c.putImageData(img,0,0);
  document.documentElement.style.setProperty('--noise','url('+grain.toDataURL()+')');
})();
const clock = new Intl.DateTimeFormat('en-US',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'});
function setTime(){ $('time').textContent=clock.format(new Date())+' IST' }
setTime();setInterval(setTime,10000);
