import Lenis from 'lenis';
import { levels, ground, surface, brushes, player, renderScene, floorTrack, warmScenes, crossWorlds } from './stage.js';
import { clamp, smooth, nameTransfer, fastTravel, developPrint, drawSeam } from './motion.js';
import { PORTFOLIO_DATA as portfolio } from '../data/portfolio';

const { round, sin, cos, PI } = Math;
const asset = path => path.replace(/^\//,'');


// Tiny raster display. Coordinates here are physical pixels of the 160 × 116 LCD.
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const {projects, profile, journey, skillsAndLibraries: skills} = portfolio;
const lcd = $('#lcd'), ctx = lcd.getContext('2d', {alpha:false});
const {r:box,poly}=brushes(ctx);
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
  ctx.drawImage(hills,0,0);
  if(skin===1) box(0,48,160,38,'#090e4d58');
  ctx.drawImage(grass,0,0);
}
// Rasterize the static parts once. Only the sky, portrait and cursor move.
const hills=surface(160,116), grass=surface(160,116), display=surface(160,116);
{
  const {poly}=brushes(hills.getContext('2d'));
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
  const {r:box}=brushes(grass.getContext('2d'));
  box(0,86,160,30,'#173446');
  for(let i=0;i<32;i++){
    const y=81+Math.round(Math.sin(i*3.6)*2);
    box(5*i,y,5,7,'#72c04c');box(i*5,y+4,5,6,'#34804b');box(i*5,y+8,5,4,'#234c40');
    box(i*5,y,3,2,'#b4df59');
    if(i%3===0)box(i*5,y-2,2,2,'#ffce66');
  }
  for(let i=0;i<60;i++)box((i*21)%160,94+(i*7)%22,4,2,'#234152');
}
function statusBar({r:box,poly}) {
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
function pixelType(text,x,y,colour,box) {
  for(const letter of text){
    const rows=glyphs[letter].match(/../g);
    rows.forEach((row,j)=>{
      for(let i=0;i<5;i++) if(parseInt(row,16)&(16>>i)) box(x+i,y+j,1,1,colour);
    });
    x+=6;
  }
}
{
  const pen=brushes(display.getContext('2d'));
  statusBar(pen);
  pen.r(33,96,94,15,night);pen.r(36,94,88,2,night);pen.r(36,111,88,1,'#ffa436');
  pixelType('PRESS START',51,100,'#fffbd3',pen.r);
}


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
function avatarTrack(c,w,x,t,miles,walk,mini=false,crossing=0){
  const dt=motion.matches?1:clamp((t-jumpAt)/690);
  const arc=dt*(1-dt)*4, jump=arc*(mini?27:42);
  const {r,glow,ellipse}=brushes(c);
  if(motion.matches)walk=false;
  const leap=sin(PI*crossing)**2;
  if(leap>.02){
    for(let i=0;i<9;i++){
      const tail=(i+1)*4;
      r(x-facing*(10+tail),ground-12-28*leap+i%3*5,round(leap*(11-i)),1,i%2?'#ffc766':'#fff4ce');
    }
  }
  player(c,x,ground-1,walk?miles*38:null,facing,Math.max(jump,leap*28),mini?1.65:1.06);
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
const shellImage=$('.console-skin');
shellImage.addEventListener('load',requestTick);
const photo=new Image();
photo.src='assets/pocket.png';
const demo=surface(365,270), demoPen=demo.getContext('2d');
const max=projects.length, current=n=>(n%max+max)%max;
const map=$('#map'), help=$('#help');
let level=0, preview=false, toolsOpen=false, origin=0, place=0, miles=0;
let phase=0, isPlaying=false, lcdLive=true, stageLive=false, look=0;
let paintJob=0, painted=-100, lastScroll=0;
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
  ctx.drawImage(display,0,0);
  if(t%1150<845)poly('#ff8937',40,99,46,103,40,107);
}
function renderPocket(t){
  // The portrait opens like a raster display. Both displays then share the camera.
  if(phase>=.22){
    const open=preview?1:smooth(clamp((phase-.22)/.18));
    const h=round(open*58);
    if(h<58){
      portrait(t);
      if(!h)return;
    }
    const w=canvas.width*cropX, half=135*cropY*h/58;
    ctx.drawImage(canvas,(canvas.width-w)/2,135-half,w,2*half,0,58-h,160,h*2);
    if(h<58){
      box(0,58-h,160,1,ivoryText);box(0,57+h,160,1,ivoryText);
    }else if(phase>straight){
      // Blend just the 160px preview into the same crop for a few frames.
      // Keeping the rounded viewport opaque avoids a second compositing pass.
      scene.save();
      scene.imageSmoothingEnabled=false;
      scene.globalAlpha=1-smooth((phase-straight)/(lcdEnd-straight));
      scene.drawImage(lcd,(canvas.width-w)/2,135-half,w,2*half);
      scene.restore();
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
  const travelX=w*.62, mix=smooth(center);
  // Leave space for the entire landmark on portrait screens.
  const offset=Math.min(0,(w*.29-130)/.86);
  // At the ends of the wipe even the longest streak is outside the canvas.
  const outgoing=mix<.94;
  if(outgoing){
    renderScene(scene,w,start,offset-center*travelX,t);
    floorTrack(scene,w,start,miles);
  }
  if(mix>.06){
    const pen=outgoing?blendPen:scene;
    renderScene(pen,w,next,offset+(1-center)*travelX,t);
    floorTrack(pen,w,next,miles);
    if(outgoing)crossWorlds(scene,blend,mix,start,next);
  }
  const runner=w<400?.21:.418;
  const crossing=clamp(center*1.3-.15-(.5-runner)*.45);
  avatarTrack(scene,w,w*runner,t,miles,t<movingUntil,false,crossing);
}
// Advance scrolling, layout and canvas in this order, once per display frame.
let dirty=true, lastFrame=0, scrollClock=0, slowFrames=0;
function paint(t){
  paintJob=0;
  if(document.hidden)return;
  if($('dialog[open]')){
    if(map.open && mapPreview && !motion.matches){
      if(t-painted>=32){
        const {pen,id,start}=mapPreview;
        const time=t-start;
        renderScene(pen,480,id,-95+sin(time*.00145)*35,time);
        floorTrack(pen,480,id,time*.0003);
        painted=t;
      }
      schedulePaint();
    }
    return;
  }
  const gap=t-lastFrame, dt=gap>1000?16.67:Math.max(0,Math.min(gap,50));
  // A sustained low frame rate is more useful than a device-name heuristic.
  // Drop decorative layers once per visit, without changing the scroll range.
  if(slowFrames<5 && (lcdLive || stageLive) && lastFrame && gap>0 && !motion.matches){
    slowFrames=gap>28?Math.min(5,slowFrames+(gap>100?2:1)):Math.max(0,slowFrames-1);
    if(slowFrames===5){
      document.documentElement.classList.add('light-effects');
      dirty=true;
    }
  }
  lastFrame=t;
  scrollClock+=dt;
  scroller?.raf(scrollClock);
  if(warp.draw(t))schedulePaint();
  const update=dirty || scroller?.isScrolling==='smooth' || scrollY!==previous;
  if(update){
    dirty=false;
    frame(t,dt);
  }
  // Camera, jumps and crossings follow the display refresh rate. The idle
  // pixel animation doesn't need to repaint just because the pointer moved.
  if(t-jumpAt<740 || t-painted>=(stageLive||preview?30:46) ||
    (update && (stageLive || preview || motion.matches || phase>0))){
    if(stageLive)paintLevel(motion.matches?0:t);
    if(lcdLive)renderPocket(motion.matches?0:t);
    painted=t;
  }
  if(scroller?.isScrolling==='smooth' || (!motion.matches && (lcdLive||stageLive)))schedulePaint();
}
function schedulePaint(){
  if(!paintJob)paintJob=requestAnimationFrame(paint);
}
photo.onload=()=>{painted=-100;requestTick()};
document.addEventListener('visibilitychange',requestTick);
function applySkin(){
  machine.dataset.skin=String(skin);
  const file='assets/console-'+['orange','graphite','blue'][skin];
  $('picture source',machine).srcset=file+'-hd.webp';
  shellImage.src=file+'.webp';
}
function switchShell(){
  skin=current(skin+1)%3;
  applySkin();
  $('#announcement').textContent=['Orange','Graphite','Blue'][skin]+' console';
  play([440,659,880]);
  if(!motion.matches) $('.sprite').animate([
    {transform:'scale(1)'},{transform:'scale(1.28) rotate(12deg)'},{transform:'scale(1)'}
  ],{duration:330});
  requestTick();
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
let mapPreview;
function stopMapPreview(){
  if(!mapPreview)return;
  const {pen,id}=mapPreview;
  renderScene(pen,480,id,-95,0,true);
  floorTrack(pen,480,id,0);
  mapPreview=null;
}
map.addEventListener('close',stopMapPreview);
motion.addEventListener('change',stopMapPreview);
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
      const animatePreview=()=>{
        if(motion.matches || mapPreview?.id===i)return;
        stopMapPreview();
        mapPreview={pen:c,id:i,start:performance.now()};
        schedulePaint();
      };
      const reset=()=>{if(mapPreview?.id===i)stopMapPreview()};
      button.onpointerenter=animatePreview;
      button.onfocus=animatePreview;
      button.onpointerleave=button.onblur=reset;
      button.onclick=()=>{map.close();goLevel(i)};
    });
  }
  $$('.map-grid button').forEach((button,i)=>{
    if(i===(isPlaying?level:origin))button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  });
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
    // The portrait sits between the last and first project previews.
    const next=preview?current(origin+facing):(facing===1?0:max-1);
    setOrder(next);preview=true;toolsOpen=false;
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
  if(motion.matches?inStaticWorld(scrollY):isPlaying){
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
const routeProgress=document.createElement('i');
const projectParts=$$('.typebar,#tagline,.game-actions');
let arrivals=[];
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
  stops.append(routeProgress);
  $$('button',stops).forEach(b=>b.onclick=()=>goLevel(Number(b.dataset.id)));
}
setOrder(0);
function changeProject(id,fast=false){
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
  const url=p.liveUrl || p.repoUrl;
  live.hidden=!url;
  $('span',live).textContent=p.liveUrl?'Live site':'GitHub';
  if(url)live.href=url;else live.removeAttribute('href');
  $$('.stops button').forEach(b=>{
    if(+b.dataset.id===id)b.setAttribute('aria-current','step');
    else b.removeAttribute('aria-current');
  });
  $('.forward').setAttribute('aria-label',id===current(origin-1)?'Continue to tech stack':'Next level');
  $('.prev').setAttribute('aria-label',id===origin?'Return to console':'Previous level');
  arrivals.forEach(animation=>animation.cancel());
  arrivals=[];
  if(motion.matches || !isPlaying || fast || (destination!==null && destination!==id))return;
  // The text remains readable throughout a swipe. A single move keeps the
  // metadata, title and actions together, including on touch laptops.
  if(compactMotion.matches || slowFrames===5){
    arrivals.push(copy.animate([
      {opacity:.78,translate:facing*9+'px 0'}, {opacity:1,translate:'0 0'}
    ],{duration:220,easing:'cubic-bezier(.2,.75,.25,1)'}));
    return;
  }
  $$('.word',name).forEach(word=>letters(word,word.textContent));
  $$('.type-glyph',name).forEach((el,i)=>arrivals.push(el.animate([
    {transform:'translate3d('+facing*32+'%,105%,0) rotate('+facing*10+'deg)'},
    {transform:'none'}
  ],{duration:360,delay:11*i,easing:'cubic-bezier(.16,.78,.13,1)',fill:'backwards'})));
  projectParts.forEach((el,i)=>arrivals.push(el.animate([
    {opacity:.25,transform:'translateX('+facing*(10+4*i)+'px)'},{opacity:1,transform:'none'}
  ],{duration:300,easing:'cubic-bezier(.2,.75,.25,1)',delay:24*i,fill:'backwards'})));
}
const shutter=$('.warp'), warp=fastTravel(shutter);
let scroller, destination=null, pendingFocus=null, scrubbing=false;
function cancelNavigation(){
  warp.cancel();
  destination=null;
  pendingFocus=null;
  scrubbing=false;
}
// Lenis normally installs non-passive listeners for touch as well as wheel,
// even with syncTouch off. Let the browser start pans without waiting for JS.
const wheelEvents={
  addEventListener(type,fn,options){
    if(type==='wheel')window.addEventListener(type,fn,options);
  },
  removeEventListener(type,fn,options){
    if(type==='wheel')window.removeEventListener(type,fn,options);
  }
};
addEventListener('touchmove',event=>{
  if(!scroller || scroller.isStopped || event.target===scrubber)return;
  if(scroller.isScrolling==='smooth')scroller.reset();
  if(destination!==null || pendingFocus || scrubbing || !shutter.hidden)cancelNavigation();
},{passive:true});
function configureScroll(){
  scroller?.destroy();
  cancelNavigation();
  // Touch momentum and reduced-motion scrolling stay under browser control.
  scroller=motion.matches ? null : new Lenis({lerp:.135, eventsTarget:wheelEvents});
  scroller?.on('virtual-scroll',({event,deltaY})=>{
    if(deltaY && !event.ctrlKey && !$('dialog[open]')){
      cancelNavigation();
      schedulePaint();
    }
  });
  resize();
}
function travelTo(top,complete,label){
  warp.cancel();
  scrubbing=false;
  const done=()=>{destination=null;complete?.();requestTick()};
  if(scroller){
    scroller.start();
    const screens=Math.abs(top-scrollY)/innerHeight;
    if(label && screens>1.75){
      scroller.stop();
      scroller.start();
      warp.start(label,Math.sign(top-scrollY),()=>{
        syncMotion=true;
        scroller.scrollTo(top,{immediate:true,onComplete:done});
      });
    }else{
      scroller.scrollTo(top,{
        duration:Math.min(1.26, .36+.46*Math.sqrt(screens)),
        easing:smooth,
        onComplete:done
      });
    }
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
  },{home:'Home',work:short(projects[origin]),stack:'Tech stack',about:'About me',contact:'Let’s talk'}[target.id]);
}));
addEventListener('popstate',()=>{
  syncMotion=true;
  cancelNavigation();
  scroller?.stop();
  scroller?.start();
  requestTick();
});
function goLevel(id) {
  if(!(motion.matches?inStaticWorld(scrollY):isPlaying)) {
    pendingFocus=game;
    preview=preview || origin!==id;
    setOrder(id);toolsOpen=false;refreshPocket();
  }
  destination=id;
  if(motion.matches){
    place=current(id-origin);
    miles=place;
    changeProject(id);
  }
  travelTo(height+(motion.matches?0:distanceTo(current(id-origin))),null,short(projects[id]));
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
  travelTo(0,null,'Home');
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
      ${p.hubUrl?ext(p.hubUrl,'Template hub'):''}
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
  <div class="key-row" data-reveal>
    <h3>${name}</h3>
    <div class="keys">${skills.filter(s=>s.category===name).map(s=>
      `<button class="key" data-skill="${s.id}" aria-pressed="false" aria-controls="matches">${s.name}</button>`
    ).join('')}</div>
  </div>`).join('');
function selectSkill(s) {
  $$('.key').forEach(k=>k.setAttribute('aria-pressed',String(k.dataset.skill===s.id)));
  const related=projects.flatMap((p,i)=>s.usedInProjectIds.includes(p.id)?[i]:[]);
  $('#matches').innerHTML=`
    <div class="readout"><strong>${s.name}</strong><span class="mono">${s.tier} · ${related.length} project${related.length===1?'':'s'}</span></div>
    <div id="related">${related.map((i,j)=>{
      return `<button data-project="${i}" style="animation-delay:${35*j}ms">${short(projects[i])}${icon('ne')}</button>`;
    }).join('')}</div>`;
}
$$('.keys').forEach((bank,row)=>{
  const caps=$$('.key',bank);
  caps.forEach((key,i)=>{
    const offset=i-(caps.length-1)/2;
    key.style.setProperty('--sx',offset*14+'px');
    key.style.setProperty('--delay',((row%2?caps.length-i-1:i)*36)+'ms');
  });
});
selectSkill(skills[0]);
$$('.key').forEach((k,i)=>k.addEventListener('click',()=>{
  selectSkill(skills.find(s=>s.id===k.dataset.skill));
  if(!motion.matches){
    const row=$$('.key',k.parentElement);
    const origin=row.indexOf(k);
    row.forEach((cap,index)=>{
      const distance=Math.abs(index-origin);
      if(!distance)return;
      cap.getAnimations().filter(a=>a.id==='ripple').forEach(a=>a.cancel());
      cap.animate([{transform:'none'},{transform:'translateY(-'+(5/distance+1)+'px)'},{transform:'none'}],
        {id:'ripple',duration:280,delay:distance*36,easing:'ease-in-out'});
    });
  }
  play([220*2**([0,2,4,7,9,12,14,16][i%8]/12)]);
  const bottom=$('#matches').getBoundingClientRect().bottom;
  if(bottom>innerHeight)travelTo(scrollY+bottom-innerHeight+20);
}));

$('.intro-copy').textContent=profile.heroIntro;
$('#bio').textContent=profile.studioPassBio;
$('.badge').innerHTML=$('.sprite svg').innerHTML;
function workLinks(work){
  if(!work)return '';
  return `<div class="work-links">${work.map(({project,contribution})=>{
    const id=projects.findIndex(p=>p.id===project);
    return `<button data-project="${id}" aria-haspopup="dialog">
      <canvas width="104" height="78" aria-hidden="true"></canvas>
      <span><strong>${short(projects[id])}</strong><small>${contribution}</small></span>${icon('ne')}
    </button>`;
  }).join('')}</div>`;
}
function milestone(item){
  return `<details data-reveal ${item.work || item.kind==='Experience'?'open':''}>
    <summary>
      <span class="entry-meta mono">${item.kind}<span>${item.period}</span></span>
      <strong>${item.title}<small>${item.organization}${item.location?' · '+item.location:''}</small></strong>
      <i aria-hidden="true" class="tick"></i>
    </summary>
    <div class="milestone"><p>${item.detail}</p>${workLinks(item.work)}</div>
  </details>`;
}
const years=[...new Set(journey.map(item=>item.year))].sort((a,b)=>a-b);
$('#timeline').innerHTML=years.map(year=>`
  <section class="year-group" aria-labelledby="year-${year}">
    <h4 id="year-${year}" class="year" data-reveal>${year}</h4>
    <div>${journey.filter(item=>item.year===year).map(milestone).join('')}</div>
  </section>`).join('');

// Small, still crops of the existing levels. Draw each once when it comes into view.
const thumbnailObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue;
    const tile=entry.target;
    const id=Number(tile.closest('button').dataset.project);
    const pen=tile.getContext('2d');
    pen.scale(.4,.4);
    pen.translate(0,-31);
    renderScene(pen,260,id,-63,0,true);
    thumbnailObserver.unobserve(tile);
  }
},{rootMargin:'220px'});
$$('.work-links canvas').forEach(tile=>thumbnailObserver.observe(tile));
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
},{rootMargin:'140px 0px'});
$$('[data-reveal]').forEach(el=>revealObserver.observe(el));
document.body.classList.add('watch');

const hero=$('.hero'), slot=$('.console-slot'), lift=$('.lift'), machine=$('.machine');
const cinema=$('.cinema'), gameTop=$('.game-top'), copy=$('.project-copy'), bar=$('.bar');
const intro=$('.intro'), note=$('.note'), foot=$('.herofoot');
const transfer=nameTransfer(hero);
const develop=developPrint($('.negative'),photo);
const seam=$('.seam');
const stacked=matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
const compactMotion=matchMedia('(max-width:1050px),(pointer:coarse)');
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
const menuLinks=$$('.nav a'), stack=$('#stack'), about=$('#about');

const rail=$('.rail'), scrubber=$('input',rail), card=$('.photo'), timeline=$('#timeline');
const finish=$('.finish'), finalPen=finish.getContext('2d');
const milestones=$$('details',timeline);
let finishReached=false;
let artWidth=0, artHeight=0;
const straight=.4, lcdEnd=.445, landing=.78;
let cx=0, cy=0, lcdWidth=0, lcdHeight=0, fullScale=1, cropX=1, cropY=1;
let syncMotion=true, settledAt=null, scan=0;
let height=0, viewport=0, step=0, previous=scrollY, lastDirection=0;
let footerHeight=0, railHeight=0, total=1, stackTop=0, aboutTop=0, aboutBottom=0;
const railOutput=$('output',rail), thumb=$('canvas',railOutput);
const thumbScene=surface(480,270), thumbPen=thumbScene.getContext('2d');
const thumbView=thumb.getContext('2d');
const handle=$('.sprite svg').cloneNode(true);
const railFill=$('.rail-track>i');
$('.rail-track').append(handle);
let hoverPosition=null, checkpoints=[], previewId;

// The native range and the miniature map use the same scroll coordinates.
function measureRail(){
  stackTop=stack.offsetTop;
  aboutTop=about.offsetTop;
  aboutBottom=aboutTop+about.offsetHeight;
  total=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  if(!railHeight)return;
  checkpoints=[{top:0,name:'Home'}];
  for(let i=0;i<(step?max:1);i++){
    checkpoints.push({top:height+distanceTo(i),index:i});
  }
  checkpoints.push(
    {top:stackTop,name:'Tech stack'},
    {top:aboutTop,name:'About me'},
    {top:total,name:'Contact'}
  );
  const ticks=$('.rail-ticks');
  if(ticks.childElementCount!==checkpoints.length){
    ticks.innerHTML=checkpoints.map(stop=>'<i class="'+(stop.name?'major':'')+'"></i>').join('');
  }
  checkpoints.forEach((stop,i)=>ticks.children[i].style.top=clamp(stop.top/total)*100+'%');
}
function showPreview(proportion,total){
  const pos=hoverPosition??(scrubbing?+scrubber.value/1000:proportion);
  const y=pos*total;
  let stop=checkpoints[0];
  for(const next of checkpoints.slice(1)){
    const boundary=next.index!=null
      ? next.index===0 ? height-viewport*.24 : height+(distanceTo(next.index)+distanceTo(next.index-1))/2
      : next.top-(next.name==='Contact'?.19:.54)*viewport;
    if(y>=boundary)stop=next;
  }
  const id=stop.index==null?-1:step?current(stop.index+origin):level;
  const title=id<0?stop.name:short(projects[id]);
  if(previewId!==id){
    previewId=id;
    thumb.hidden=id<0;
    if(id>=0){
      renderScene(thumbPen,480,id,-95,0,true);
      floorTrack(thumbPen,480,id,0);
      thumbView.imageSmoothingEnabled=false;
      thumbView.drawImage(thumbScene,0,14,480,231,0,0,320,154);
      railOutput.style.setProperty('--tint',levels[id][6]);
    }else railOutput.style.removeProperty('--tint');
  }
  const caption=$('b',railOutput), info=$('small',railOutput);
  const subtitle=id<0?round(pos*100)+'%':'LVL '+projects[id].index;
  if(caption.textContent!==title)caption.textContent=title;
  if(info.textContent!==subtitle)info.textContent=subtitle;
  railOutput.style.transform='translateY('+pos*railHeight+'px)';
}
rail.addEventListener('pointermove',e=>{
  const rect=rail.getBoundingClientRect();
  hoverPosition=clamp((e.clientY-rect.top)/rect.height);
  requestTick();
});
rail.addEventListener('pointerleave',()=>{hoverPosition=null;requestTick()});
scrubber.addEventListener('keydown',()=>{hoverPosition=null;requestTick()});
scrubber.addEventListener('focus',requestTick);
let px=0, py=0, mx=0, my=0, syncLayout=true, shownProgress=-1;
function requestTick(){
  dirty=true;
  schedulePaint();
}
function measure(){
  const oldStep=step, oldWidth=artWidth;
  height=hero.offsetHeight;
  viewport=game.offsetHeight;
  step=Math.max(0,(travel.offsetHeight-viewport)/max);
  artWidth=Math.max(1,art.clientWidth);
  artHeight=Math.max(1,art.clientHeight);
  // Offsets stay in the hero's coordinate system, even during the boot animation.
  const sw=parseFloat(getComputedStyle(slot).width);
  cx=slot.offsetParent.offsetLeft+slot.offsetLeft+sw/2;
  cy=slot.offsetParent.offsetTop+slot.offsetTop+sw*.3921375;
  lcdWidth=sw*.759;
  lcdHeight=lcdWidth*116/160;
  // Clear the rounded corners as well as both viewport edges.
  fullScale=Math.max(artWidth/lcdWidth,viewport/lcdHeight)*1.04;
  const sx=lcdWidth/artWidth, sy=lcdHeight/artHeight;
  cropX=sx/Math.max(sx,sy);
  cropY=sy/Math.max(sx,sy);
  railHeight=rail.offsetHeight;
  footerHeight=$('footer').offsetHeight;
  launch.style.setProperty('--pin-top',Math.min(0,viewport-height)+'px');
  const pixels=Math.max(300,Math.min(616,round(artWidth*270/artHeight)));
  if(canvas.width!==pixels)canvas.width=blend.width=pixels;
  const finishWidth=Math.max(210,Math.min(780,round(innerWidth/2.5)));
  const seamWidth=Math.max(160,Math.min(620,round(innerWidth/3.5)));
  if(finish.width!==finishWidth)finish.width=finishWidth;
  if(seam.width!==seamWidth)seam.width=seamWidth;
  measureRail();
  if(!motion.matches)transfer.measure();
  painted=-100;
  shownProgress=-1;
  // Preserve the active project through rotation and motion-preference changes.
  if(isPlaying && (oldStep!==step || oldWidth!==artWidth)){
    syncMotion=true;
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
// Instant scrolling can finish before the next paint or keypress.
function inStaticWorld(y) {
  return y>height-viewport*.45 && y<height+viewport*.68;
}
function paintFinish(p) {
  const w=finish.width, c=finalPen;
  c.clearRect(0,0,w,55);
  const {r}=brushes(c);
  const flagY=round(17-14*smooth(clamp((p-.82)/.18)));
  r(w-20,flagY,2,55-flagY,'#171717');
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    r(w-38+i*3,flagY+j*3,3,3,(i+j)%2?'#1b1b19':'#ff570e');
  }
  const hops=3;
  for(let i=1;i<=hops;i++){
    const stop=(i-.5)/hops, x=round((w-57)*stop+20);
    if(p<stop){
      r(x,15,6,8,'#fa6017');r(x+2,15,2,6,'#ffc558');
    }else if(p-stop<.1){
      const burst=(p-stop)*10;
      for(let k=0;k<8;k++){
        const angle=k*PI/4;
        r(x+cos(angle)*burst*17,17+sin(angle)*burst*17,3*(1-burst),3*(1-burst),k%2?'#fa6017':'#1b1b19');
      }
    }
  }
  player(c,20+round(p*(w-57)),54,p>0&&p<1?p*w*.14:null,1,16*Math.abs(sin(p*PI*hops)));
  if(!motion.matches && !finishReached && p===1){
    play([523,659,784,1047]);
    $('.talk svg').animate([
      {scale:'.75',rotate:'-20deg'},{scale:'1.08',rotate:'3deg'},{scale:'1',rotate:'0deg'}
    ],{duration:510,easing:'cubic-bezier(.2,.75,.25,1)'});
  }
  if(p===1 || p<.78)finishReached=p===1;
}
// Keep the stage in viewport coordinates. The bezel and its opening use
// the same scale, so the pixel art only gets sampled once through the zoom.
function frameDisplay(scale){
  const w=lcdWidth*scale, h=lcdHeight*scale;
  const radius=w*2.35/75.9;
  game.style.clipPath='inset('+((viewport-h)/2)+'px '+((artWidth-w)/2)+'px round '+radius+'px)';

  // Maintain the scene's proportions while the LCD reveals more of it.
  // On phones, the landscape rises into the upper part of the screen.
  const cover=Math.min(1,Math.max(w/artWidth,h/artHeight));
  const ease=clamp((cover-.78)/.22);
  const fit=cover+(1-cover)*ease*ease;
  const shift=(viewport-artHeight)*.5*(1-smooth(clamp((h/viewport-.36)/.64)));
  art.style.transform=fit===1 && !shift?'':'translate3d(0,'+shift+'px,0) scale('+fit+')';
}

function camera(p,dt,reduce){
  const enter=smooth(clamp((p-.035)/(straight-.035))), fade=smooth(clamp(p/(stacked.matches?.16:.19)));
  const zoom=smooth(clamp((p-.26)/.55));
  const scale=(1+.16*enter)*(fullScale/1.16)**zoom;
  const tx=(artWidth/2-cx)*enter;
  const ty=(height-viewport/2-cy)*enter;
  if(!reduce){
    const follow=1-Math.exp(-dt/65);
    mx+=(px-mx)*follow; my+=(py-my)*follow;
    if(Math.abs(mx-px)+Math.abs(my-py)>.01)requestTick();
  }else mx=my=0;
  // Keep the shell on the same compositing path as it straightens. Switching
  // to an axis-aligned texture mid-swipe can stall the first zoom on mobile.
  const tilt=1-enter, rot=(artWidth<=760?9:12)*tilt+.02*enter;
  // Use the cached shell from the first moving frame. The full desktop
  // controls would otherwise redraw their shadows at each new zoom level.
  machine.classList.toggle('printed',!!shellImage.naturalWidth && (compactMotion.matches || slowFrames===5 || enter>0));
  machine.style.transform=compactMotion.matches
    ? 'rotate('+rot+'deg) skewY('+(-2.9*tilt*tilt)+'deg) scale('+(1-.025*tilt*tilt)+')'
    : 'rotateZ('+rot+'deg) rotateX('+((13-my*6)*tilt)+'deg) rotateY('+((-13+mx*7)*tilt)+'deg)';
  lift.style.transform=p && p<landing?'translate3d('+tx+'px,'+ty+'px,0) scale('+scale+')':'';
  hero.style.visibility=p>=landing?'hidden':'';
  transfer.draw(p,cx+tx,cy+ty);
  intro.style.setProperty('--out',fade);
  intro.toggleAttribute('inert',fade===1);
  foot.toggleAttribute('inert',p>=.125);
  foot.style.opacity=note.style.opacity=1-clamp(p*8);

  if(p>straight && p<landing)frameDisplay(scale);
  else {
    game.style.clipPath='';
    art.style.transform='';
  }
  // Let the LCD supply the backing colour until the bezel clears the view.
  // This avoids compositing another viewport-sized fill under the artwork.
  screen.classList.toggle('zoomed',p>=lcdEnd);
  game.style.background=p<landing && !reduce?'transparent':'';
  game.style.opacity=reduce || p>straight?1:0;
  const reveal=reduce?1:smooth(clamp((p-.766)/.164));
  cinema.style.opacity=reveal;
  gameTop.style.translate='0 '+(reveal-1)*20+'px';
  copy.style.translate=(reveal-1)*22+'px 0';
  bar.style.translate='0 '+(1-reveal)*22+'px';
  shownProgress=p;
}

function updateRail(y,vh,atContact){
  rail.classList.toggle('visible',y>vh*.25);
  rail.classList.toggle('in-world',isPlaying);
  const proportion=clamp(y/total);
  if(!scrubbing && scrubber.valueAsNumber!==round(proportion*1000))scrubber.value=round(proportion*1000);
  railFill.style.transform='scaleY('+proportion+')';
  handle.style.translate='-50% calc(-50% + '+proportion*railHeight+'px)';
  const chapter=atContact?'Contact':aboutTop-y<vh*.54?'About':
    stackTop-y<vh*.54?'Stack':isPlaying?short(projects[level]):'Home';
  if(hoverPosition!=null || document.activeElement===scrubber)showPreview(proportion,total);
  const description=chapter+' '+round(proportion*100)+'%';
  if(scrubber.getAttribute('aria-valuetext')!==description)scrubber.setAttribute('aria-valuetext',description);
}

// Integrate between native scroll events, even when Safari batches them.
// Bound both the velocity and the final error, so the last frame is exact.
function follow(value,target,dt,time,limit){
  const gap=target-value;
  if(Math.abs(gap)<.0005)return target;
  return value+Math.sign(gap)*Math.min(limit,Math.abs(gap)*(1-Math.exp(-dt/time)));
}
function moveThroughLevels(t,dt,y,instant){
  const raw=clamp((y-height)/(step*max))*max;
  const center=Math.min(max-1,raw<1.45?raw/1.45:raw-.45);
  const before=place;
  const resting=round(center);
  let goal=center;
  if(instant || !stageLive){
    settledAt=stageLive?center:null;
    place=resting;
  }else{
    // At rest, centre the artwork without changing native scroll position.
    // Resume from that centre and interpolate to the next stop on either side.
    if(t-lastScroll>110 && !scrubbing)settledAt=center;
    if(settledAt!==null){
      const anchor=round(settledAt), dir=Math.sign(center-settledAt);
      const end=anchor+dir;
      if(!dir)goal=anchor;
      else if((center-end)*dir>=0)settledAt=null;
      else goal=anchor+(center-settledAt)/Math.abs(end-settledAt);
    }
    const gap=Math.abs(goal-place);
    const limit=Math.min(.18+clamp(gap-1)*.15,dt/Math.max(85,235/(1+2*gap)));
    place=follow(place,goal,dt,settledAt===center?66:44,limit);
    if(place!==goal || goal!==resting)requestTick();
  }
  const movement=place-before;
  if(movement && stageLive){
    if(Math.abs(movement)>.001)facing=Math.sign(movement);
    movingUntil=t+120;
  }
  miles=place+phase;
  // A small dead band prevents label churn when reversing across a seam.
  if(showing<0 || instant || Math.abs(current(level-origin)-place)>.54){
    changeProject(current(origin+round(place)),instant || Math.abs(movement)*300>dt);
  }
}

function frame(t,dt){
  const reduce=motion.matches, vh=innerHeight;
  // Media styles can take effect a frame before the change event is delivered.
  const layout=syncLayout || reduce!==(step===0);
  if(layout)measure();
  const y=Math.max(0,scroller?.isScrolling==='smooth'?scroller.animatedScroll:scrollY), delta=y-previous;
  const direction=Math.sign(delta);
  if(direction && direction!==Math.sign(lastDirection))lastDirection=0;
  lastDirection+=delta; previous=y;

  // No live layout reads from the lower page while the console is pinned.
  const nearAbout=y+vh>=aboutTop;
  const qr=nearAbout && quote.getBoundingClientRect();
  const pic=nearAbout && scan<1 && card.getBoundingClientRect();
  const lines=nearAbout && timeline.getBoundingClientRect();
  const inHistory=nearAbout && lines.top<vh && lines.bottom>0;
  const markerTops=inHistory?milestones.map(el=>el.getBoundingClientRect().top):[];
  const end=nearAbout && finish.getBoundingClientRect();
  const target=reduce?0:clamp((y-height+viewport)/viewport);
  const instant=syncMotion || reduce || !shutter.hidden || y>=stackTop-viewport;
  syncMotion=false;
  const smoothTravel=scroller?.isScrolling==='smooth';
  const limit=dt/430;
  phase=instant || (smoothTravel && Math.abs(target-phase)<=limit)
    ? target : follow(phase,target,dt,48,limit);
  if(phase!==target)requestTick();
  if(y>8 && document.documentElement.classList.contains('booting'))document.documentElement.classList.remove('booting');
  isPlaying=reduce?inStaticWorld(y)
    :phase>.8 && y<height+step*max+viewport*.28;
  stageLive=reduce?y+vh>height && y<height+viewport:
    phase>=.22 && y<height+step*max+viewport;
  lcdLive=reduce?y<height:phase<lcdEnd;
  game.toggleAttribute('inert',!reduce && !isPlaying);
  hero.toggleAttribute('inert',!reduce && phase>.8);
  if(pendingFocus && scroller?.isScrolling!=='smooth' && (pendingFocus===game?isPlaying:y<height*.25)){
    pendingFocus.focus({preventScroll:true});
    pendingFocus=null;
  }
  header.classList.toggle('playing',isPlaying);
  header.classList.toggle('compact',y>26);
  if(y<50||lastDirection< -8||reduce)header.classList.remove('away');
  else if(lastDirection>18 && !header.classList.contains('expanded')) header.classList.add('away');
  const probe=y+vh*.35;
  const active=isPlaying?0:probe>=aboutTop && probe<aboutBottom?2:
    probe>=stackTop && probe<aboutTop?1:-1;
  menuLinks.forEach((a,i)=>{
    if((i===active)===a.hasAttribute('aria-current'))return;
    if(i===active)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });

  if(lcdLive || shownProgress!==phase)camera(phase,dt,reduce);
  if(!reduce){
    if(delta){
      if(isPlaying)facing=direction;
      movingUntil=t+155;lastScroll=t;
    }
    moveThroughLevels(t,dt,y,instant);
  }else changeProject(current(origin+round(place)));

  routeProgress.style.transform='scaleX('+place/(max-1)+')';
  if(railHeight)updateRail(y,vh,nearAbout && end.top<vh*.65);

  const exit=clamp(1-(stackTop-y)/viewport);
  if(!reduce && exit>0 && exit<1)drawSeam(seam,exit,levels[current(origin-1)]);
  // On portrait layouts the artwork ends directly above the project text.
  art.style.translate=reduce || !exit || artHeight<viewport?'':'0 '+smooth(exit)*32+'svh';
  if(!nearAbout)return;
  if(pic && pic.top<vh){
    // Develop once, independently of toolbar changes and scroll reversals.
    scan=reduce || pic.bottom<=0?1:clamp(scan+dt/540);
    if(scan<1)requestTick();
    develop(scan);
    card.style.rotate=(-10+smooth(scan)*5)+'deg';
  }
  if(inHistory){
    const cursor=vh*.59;
    timeline.style.setProperty('--played',reduce?1:clamp((cursor-lines.top)/lines.height));
    milestones.forEach((el,i)=>el.classList.toggle('passed',reduce || markerTops[i]+24<cursor));
  }
  if(qr.top<vh && qr.bottom>0){
    const fill=reduce?1:clamp((vh*.93-qr.top)/Math.min(vh*.55,qr.height+vh*.24));
    textNodes.forEach((span,i)=>{
      const highlight=clamp(fill*textNodes.length-i);
      span.style.opacity=.24+.76*highlight;
      span.style.translate='0 '+.14*(1-highlight)+'em';
    });
    quote.style.setProperty('--line-fill',clamp((fill-.84)/.16));
  }
  if(end.top<vh)paintFinish(reduce?1:clamp((vh-end.bottom)/Math.max(1,Math.min(vh*.72,footerHeight-2))));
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
addEventListener('pageshow',()=>{syncMotion=true;requestTick()});

function resize(){syncLayout=true;requestTick()}
addEventListener('resize',()=>{
  // Address bar expansion changes innerHeight on phones without changing
  // the stable svh scene. ResizeObserver covers actual hero / stage changes.
  if(innerWidth===artWidth && matchMedia('(pointer:coarse)').matches)requestTick();
  else resize();
});
const observer=new ResizeObserver(resize);
[hero,game].forEach(el=>observer.observe(el));
document.fonts.ready.then(resize);
// Opening a timeline entry changes the page length, but the console, name
// particle mask and level canvases can all keep their current measurements.
new ResizeObserver(()=>{
  if(!syncLayout)measureRail();
  requestTick();
}).observe(document.body);
motion.addEventListener('change',configureScroll);
$('.replay').addEventListener('click',()=>{
  cancelNavigation();
  syncMotion=true;
  scan=0;
  if(scroller)scroller.scrollTo(0,{immediate:true});
  else window.scrollTo({top:0,behavior:'instant'});
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  $('.brand').focus({preventScroll:true});
  stars=skin=0;preview=toolsOpen=false;
  applySkin();setOrder(0);refreshPocket();
  $$('.loot').forEach(span=>span.textContent='00');
  play([330,494,659]);
  if(!motion.matches) {
    document.documentElement.classList.add('booting');
    setTimeout(()=>document.documentElement.classList.remove('booting'),2200);
  }
  requestTick();
});
configureScroll();
warmScenes();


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
