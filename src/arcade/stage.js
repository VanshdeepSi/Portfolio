import { PORTFOLIO_DATA } from '../data/portfolio';
import SceneWorker from './scene-worker.js?worker';
import { sceneByProject, palettes, anchor, vergeTop, surface, brushes, buildLandscape } from './scenes.js';

const sceneIds=PORTFOLIO_DATA.projects.map(project=>sceneByProject[project.id]);
const levels=sceneIds.map(id=>palettes[id]);
const ground=232;
const { round, sin, cos, PI }=Math;

// Character animation is tied to distance travelled, not the duration of the scroll.
const runnerFrames=[
  // A small side profile with a red turban and a school blazer.
  '       kkkkkk     ',
  '     kkrrrorikk   ',
  '    krrooorrroik  ',
  '   krrroorrrroork ',
  '   krroorribbbrik ',
  '   kiiorribppppk  ',
  '   kiirrbppsbbpk  ',
  '    kibpppppbppk  ',
  '    kbbpspppkspkk ',
  '     kbbppppppspk ',
  '      kbbsppbbbk  ',
  '      kbbbbbsppk  ',
  '       kbkbbbbk   ',
  '     kknnwwskk    ',
  '    knlnnnwkwk    ',
  '    knnnnnlknnk   ',
  '    knllnnnknnk   ',
  '    knnnlnnknnk   ',
  '    klnnnlnknnk   ',
  '    knnnnnnknnk   ',
  '    kkkknnnnkkk   '
];
const dyes={k:'#0f0b1e',r:'#e51438',i:'#920d32',o:'#ff5052',p:'#ffb670',s:'#da714c',b:'#2a1527',n:'#292c47',l:'#495077',w:'#fff4e1'};
const playerImage=surface(18,21);
const pen=playerImage.getContext('2d');
runnerFrames.forEach((row,y)=>[...row].forEach((colour,x)=>{
  if(dyes[colour]){pen.fillStyle=dyes[colour];pen.fillRect(x,y,1,1)}
}));
function player(c,x,y,phase,facing,jump,scale=1) {
  const {r,line,ellipse}=brushes(c), step=phase===null?0:sin(phase);
  const stride=jump>0?.8:step, bounce=Math.floor(Math.abs(stride)*2);
  c.save();c.translate(round(x),round(y));c.scale(facing*scale,scale);
  ellipse(0,0,13,2,'#00000070');
  c.translate(-9,-28-bounce-round(jump));
  for(const dir of [-1,1]){
    const end=round(8+stride*dir*8+dir*3), foot=25-round(Math.abs(stride)*2)+(stride*dir<0?-2:0);
    line(7,18,end,foot,dyes.k,5);line(8,18,end+1,foot,dir>0?dyes.l:dyes.n,3);
    r(end,foot+1,7,3,dyes.k);r(end+1,foot+3,6,1,dyes.w);
  }
  if(jump>0){line(13,15,19,10,dyes.k,4);r(20,9,3,3,dyes.p)}
  c.drawImage(playerImage,0,0);
  const elbow=round(5-5*stride);
  line(5,14,elbow,18,dyes.k,4);line(6,14,elbow+1,17,dyes.l,2);
  r(elbow+2,18,4,3,dyes.k);r(elbow+2,18,3,2,dyes.p);
  c.restore();
}

// Rain moves as a single tiling field. Reuse the same drops for both storms.
let rain;
function drawRain(c,w,t){
  if(rain?.width!==w){
    rain=surface(w,233);
    const {line}=brushes(rain.getContext('2d'));
    for(let i=0;i<115;i++){
      const x=i*79%w, y=i*11%233;
      line(x,y,x-2,y+6,'#b2ecff66');
    }
  }
  const x=round(t*.014)%w, y=round(t*.09)%233;
  for(const left of [-x,w-x]){
    c.drawImage(rain,left,y-233);
    c.drawImage(rain,left,y);
  }
}
function weather(c,id,x,t,w) {
  const {r,glow}=brushes(c), glowColor=palettes[id][6];
  if(id===2||id===4){
    drawRain(c,w,t);
    if(id===4){
      const k=(t*.025)%67;
      for(let a=0;a<PI*2;a+=.025)r(x+4+k*cos(a),63+k*sin(a),1,1,'#91ffbf60');
    }
  } else if(id===3) {
    for(let j=0;j<4;j++){
      const u=(t*.00057+j*.27)%1;
      c.globalAlpha=1-u;
      for(let i=0;i<24;i++){
        const a=i*PI/12,rad=u*47;
        r(x-123+j*76+cos(a)*rad,32+j%2*44+sin(a)*rad+u*u*12,2,2,j%2?'#ffb145':'#adffed');
      }
    }
    c.globalAlpha=1;
  } else if(id===0){
    for(const s of [-1,1]){
      const j=Math.floor(t/460)%5, a=52+j*8;
      const px=x+s*(35+((t%460)/460)*(a-33));
      glow(px,55+j*10,7,'#fff9a5bb');r(px-1,54+j*10,3,3,'#fffffe');
    }
  } else if(id===5||id===7){
    for(let i=0;i<62;i++){
      const age=(t*.001+i*.053)%1;
      r(x+(i*13%137)-62+age*17,195-age*105,1,id===5?3:1,age<.74?glowColor:'#ffffff88');
    }
  } else if(id===6){
    const s=(t*.022)%66;
    for(let a=0;a<PI*2;a+=.02)r(x+cos(a)*s,192+sin(a)*s*.18,1,1,'#ffcdedbb');
  } else if(id===9){
    for(let i=0;i<17;i++){
      const h=1+round((1+sin(t*.005-i*.63))*8*(.6+.4*cos(i*2+t*.003)));
      for(const dir of [-1,1])r(x+dir*(52+i*5)-1,99-h,3,2*h+1,i%3?'#92ffd2':'#dcfff6');
    }
  } else if(id===10){
    for(let i=0;i<16;i++){
      const h=3+round((1+sin(t*.004+i*.71))*6*(1+.6*cos(i*3+t*.002)));
      r(x+13+i*5,103-h,3,2*h,i<7?'#8ceaff':'#ff83da');
    }
    const a=t*.0018;
    r(x-52+cos(a)*12,113+sin(a)*12,3,3,'#fff6bb');
  } else {
    for(let i=0;i<19;i++)r((w*2-((t*.18+i*53)%w))%w,180+i*13%40,10+i*7%21,1,'#ffd39c60');
  }
}
const worlds=[];
function renderScene(c,w,index,drift,t,still=false){
  const id=sceneIds[index];
  // A deep link or a very early interaction can beat the background painter.
  const planes=worlds[id] ??= buildLandscape(id);
  const dx=round(w*.71), wind=still?0:sin(t*.00028)*12;
  // Static planes are wider than the camera to allow generous parallax at the edges.
  const draw=(el,x,y=0)=>c.drawImage(el,round(x)-anchor,y);
  c.save();
  draw(planes.heavens,w*.55+drift*.045);
  draw(planes.clouds,w*.55+drift*.13+wind);
  draw(planes.backdrop,w*.51+drift*.26);
  draw(planes.hero,dx+drift*.86);
  draw(planes.verge,w*.5+drift*.5,vergeTop);
  c.restore();
  if(!still) weather(c,id,dx+drift*.86,t,w);
}
// One extra tile lets the scrolling floor wrap without repainting each brick.
const tracks=[];
function track(id,w){
  const strip=surface(w+26,38);
  const {r}=brushes(strip.getContext('2d'));
  const [,,,rock,shadow,base,accent]=levels[id];
  r(0,0,strip.width,38,base);r(0,0,strip.width,2,accent);r(0,2,strip.width,4,shadow);
  for(let x=0;x<strip.width;x+=26){
    r(x,0,2,6,base);r(x+5,3,11,1,rock);
    r(x,7,19,1,shadow);r(x+9,9,2,1,rock);
  }
  return strip;
}
function floorTrack(c,w,id,miles) {
  if(!tracks[id] || tracks[id].width<w+26)tracks[id]=track(id,w);
  c.drawImage(tracks[id],-round(miles*245)%26,ground);
}

// The streaks vary in length from 0 to 26px. Reuse their painted rows
// instead of changing colours hundreds of times per crossing frame.
const streaks=[];
function streakSheet(from,to){
  const sheet=surface(64,27*3), {r}=brushes(sheet.getContext('2d'));
  const light=levels[to][6], trail=levels[from][6];
  for(let length=0;length<=26;length++){
    const y=length*3;
    r(32-length,y,length,3,trail+'77');
    r(29,y,4,3,trail);
    r(33,y,5,3,light);
    r(31,y,3,3,'#fffad9');
    r(38,y,length,3,light+'55');
  }
  return sheet;
}

// The two cameras meet along a pixel-stepped front. Copy complete scan strips
// so the silhouettes stay opaque even at the midpoint of a slow crossing.
export function crossWorlds(c, incoming, mix, from, to) {
  const w=incoming.width, edge=w*(1.18-1.36*mix);
  const {r}=brushes(c);
  const flare=sin(PI*mix), light=levels[to][6];
  const sheet=streaks[from] ??= streakSheet(from,to);
  for(let y=0; y<270; y+=3){
    const row=y/3, jitter=sin(row*76.1)*.5+cos(row*23.4)*.5;
    const bend=(y-135)*.19+sin(y*.055+mix*7)*6;
    const x=round(edge+flare*(bend+jitter*13));
    if(x>w+32)continue;
    const left=Math.max(0,x);
    if(left<w)c.drawImage(incoming,left,y,w-left,3,left,y,w-left,3);
    if(x< -36)continue;
    const length=round((jitter+1)*13*flare);
    c.drawImage(sheet,0,length*3,64,3,x-32,y,64,3);
    if(row%3===0)r(x+length+9,y,3,3,light);
    if(row%4===0)r(x-length-11,y,6,1,'#fff6cd');
  }
}

// Keep only one set of planes in flight. The worker transfers the finished
// bitmaps to the same cache used by the LCD, stage, map and timeline.
export function warmScenes() {
  let index = 0;
  let worker;
  const idle = window.requestIdleCallback
    ? callback => window.requestIdleCallback(callback, {timeout: 1000})
    : callback => setTimeout(callback, 100);
  function warm() {
    if (document.hidden) {
      document.addEventListener('visibilitychange', () => idle(warm), {once: true});
      return;
    }
    while (index < sceneIds.length && worlds[sceneIds[index]]) index++;
    if (index === sceneIds.length) {
      worker?.terminate();
      return;
    }
    const id=sceneIds[index];
    if(worker)worker.postMessage(id);
    else {
      worlds[id]=buildLandscape(id);
      idle(warm);
    }
  }
  if(window.OffscreenCanvas && OffscreenCanvas.prototype.transferToImageBitmap){
    try {
      worker=new SceneWorker();
    } catch { /* Use idle slots if workers are unavailable. */ }
  }
  if(!worker)return idle(warm);
  worker.onerror=()=>{
    worker.terminate();
    worker=null;
    idle(warm);
  };
  worker.onmessage=({data:{id,planes}})=>{
    if(worlds[id])Object.values(planes).forEach(bitmap=>bitmap.close());
    else worlds[id]=planes;
    warm();
  };
  warm();
}

export { levels, ground, surface, brushes, player, renderScene, floorTrack };
