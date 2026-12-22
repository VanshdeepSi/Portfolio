import { PORTFOLIO_DATA } from '../data/portfolio';

// Scene numbers select the landmark, weather and random seed, independent of rank.
const sceneByProject={
  'thapar-elc': 0,
  'car-planet': 1,
  'the-mentalist': 2,
  meridian: 3,
  bhurakshak: 4,
  'tata-steel-crack-detection': 5,
  areavibe: 6,
  'prism-web': 7,
  routemind: 8,
  airfall: 9,
  meniq: 10
};
const sceneIds=PORTFOLIO_DATA.projects.map(project=>sceneByProject[project.id]);

// Each level is painted once into separate depth planes. A scene moves through
// the LCD, the project stage and the level map with the same camera coordinates.
const palettes=[
  // sky, horizon, rim light, far ridge, midground, shadows, action colour
  ['#225bb2','#74ceee','#ffe5ac','#6576ad','#344979','#12213b','#ffbb51'],
  ['#341964','#ea5262','#ffca64','#90456e','#522f60','#1b1837','#ff9650'],
  ['#090f21','#35516b','#ff6460','#203349','#172739','#090f20','#ff6a66'],
  ['#130f40','#5a48ae','#ffa597','#372776','#241c51','#100f2c','#b5ff55'],
  ['#044952','#75cac1','#ffdf8a','#307478','#185454','#0b242f','#71f9ca'],
  ['#311532','#b53b37','#ffae39','#793838','#461f2a','#201623','#ffb437'],
  ['#3245ab','#ed76b0','#ffce83','#965586','#563b7f','#221941','#ffadca'],
  ['#090c28','#303277','#9252ff','#262056','#141436','#0c0b24','#81f2ff'],
  ['#1e4798','#fb8b6a','#fce57e','#9a4b65','#633550','#25182e','#ffb650'],
  ['#062344','#209da3','#a7ffd7','#307985','#165261','#081e32','#70f9cc'],
  ['#140d37','#994790','#ff9da5','#6254a2','#362861','#171330','#ff98cd']
];
const levels=sceneIds.map(id=>palettes[id]);
const ground=232, anchor=440;
const round=Math.round, {sin,cos,PI}=Math;
function seeded(seed) {
  let n=seed;
  return (max=1)=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296*max};
}
function surface(w,h){
  const el=document.createElement('canvas');el.width=w;el.height=h;return el;
}
function brushes(c){
  c.imageSmoothingEnabled=false;
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))};
  function line(x,y,X,Y,col,w=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
    for(let j=0;j<=n;j++) r(x+(X-x)*j/n,y+(Y-y)*j/n,w,w,col);
  }
  function ellipse(x,y,rx,ry,col){
    for(let j=-ry;j<=ry;j++){
      const a=round(rx*Math.sqrt(1-j*j/(ry*ry)));
      r(x-a,y+j,a*2+1,1,col);
    }
  }
  function poly(col,...pts){
    const ys=pts.filter((v,i)=>i%2);
    for(let y=Math.min(...ys);y<Math.max(...ys);y++){
      const xs=[];
      for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
        const a=pts[i+1], b=pts[j+1];
        if((a<=y && b>y)||(b<=y && a>y))
          xs.push(round(pts[i]+(y-a)*(pts[j]-pts[i])/(b-a)));
      }
      xs.sort((a,b)=>a-b);
      for(let i=0;i<xs.length;i+=2)r(xs[i],y,xs[i+1]-xs[i],1,col);
    }
  }
  function glow(x,y,size,col){
    const g=c.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    r(x-size,y-size,size*2,size*2,g);
  }
  function textAt(str,x,y,size,col,align='center'){
    c.textAlign=align;c.textBaseline='middle';c.font='bold '+size+'px monospace';c.fillStyle=col;
    c.fillText(str,x,y);
  }
  return {r,line,ellipse,poly,glow,textAt};
}
const worlds=[];
function landscape(id) {
  if(worlds[id]) return worlds[id];
  const [sky,haze,rim,hills,mid,ink,accent]=palettes[id],rand=seeded(id+293);
  const plane=paint=>{
    const el=surface(2*anchor,270), c=el.getContext('2d');
    c.translate(anchor,0);
    paint(brushes(c),c);
    return el;
  };
  const night=[2,3,7,9,10].includes(id);
  const heavens=plane(({r,ellipse,glow,line},c)=>{
    const g=c.createLinearGradient(0,0,0,196);
    g.addColorStop(0,sky);g.addColorStop(.64,haze);g.addColorStop(1,rim);
    r(-anchor,0,anchor*2,270,g);
    for(let i=0;i<1500;i++) r(rand(880)-440,rand(200),rand(4),1,'#ffffff0d');
    if(id!==7){
      const sx=[-75,-18,65,30,54,-54,-42,0,58,-50,-75][id], sy=[83,112,76,78,79,115,96,0,89,79,65][id];
      const radius=[23,62,24,12,26,48,38,0,36,27,38][id];
      glow(sx,sy,radius*3.5,rim+'ba');
      ellipse(sx,sy,radius,radius,night?'#e2e7fa':id===1?'#ffde75':'#fff6be');
      if(id===2)ellipse(sx-7,sy-5,21,21,'#375369');
      if(id===1||id===8){
        for(let j=0;j<10;j++)r(sx-radius,sy-13+j*9,2*radius,1+Math.floor(j*.75),haze);
      }
    }
    for(let i=0;i<(night?380:80);i++){
      const x=rand(880)-440, y=rand(132);
      r(x,y,1,1,i%4?'#fffce599':'#fffce5');
      if(i%27===0){r(x-1,y,3,1,'#fff8da');r(x,y-2,1,5,'#fff8da');glow(x,y,6,'#ffdeba55')}
    }
    if(id===7)for(let j=0;j<3;j++){
      for(let x=-370;x<370;x++){
        const y=88+sin(x*.024+j)*26+cos(x*.051)*7;
        const a=c.createLinearGradient(0,y-38,0,y+3);
        const tone=['#ef42ff','#3c73ff','#31e9ee'][j];
        a.addColorStop(0,tone+'00');a.addColorStop(.9,tone+'45');a.addColorStop(1,tone+'00');
        r(x,y-38,1,41,a);
      }
    }
  });
  const clouds=plane(({r,ellipse})=>{
    for(let i=0;i<65;i++){
      const x=rand(840)-420,y=30+rand(98);
      const width=12+rand(65);
      const bright=night?'#9397cf35':rim+'a3';
      const shadow=night?'#454d7b65':sky+'52';
      for(let j=0;j<5;j++){
        const half=width/4-rand(5);
        const height=Math.max(1,round(rand(width/9)));
        ellipse(x+rand(width*.65),y-height*.5,Math.max(1,half),height,bright);
      }
      r(x-width*.42,y,width*1.5,2,bright);r(x-width*.45,y+2,width,2,shadow);
      r(x,y+5,width*.72,1,bright);
    }
  });
  const backdrop=plane(({r,poly,line,ellipse,glow})=>{
    // Two ridges followed by a skyline whose density follows the project setting.
    for(let row=0;row<2;row++){
      const tone=row?mid:hills;
      for(let x=-490;x<440;x+=28+rand(48)){
        const peak=round((id===4?69:108)+rand(52)+row*37);
        const w=45+rand(65);
        poly(tone,x-w,223,x,peak,x+w,223);
        poly(ink+'33',x,peak,x+w,223,x+7,223,x+18,peak+56,x+6,peak+39);
        if([0,4,7,8,9].includes(id)){
          poly(id===4?'#ccf5e7':rim+'94',x-w*.26,peak+(223-peak)*.26,x,peak,x+w*.21,peak+(223-peak)*.21,x+3,peak+9,x-5,peak+17,x-7,peak+12);
        }
      }
    }
    if([1,2,3,5,6,8,10].includes(id)){
      for(let row=0;row<2;row++) for(let x=-410;x<410;){
        const w=round(8+rand(18)),y=round(([2,6].includes(id)?72:117)+rand(57)+row*31);
        const tone=row?ink:mid;
        r(x,y,w,220-y,tone);
        r(x,y,3,220-y,hills+'95');r(x+3,y-4,w/2,4,tone);
        if(rand()>.6){r(x+w/2,y-18,1,20,tone);r(x+w/2,y-18,1,1,'#ff785b')}
        for(let k=y+3;k<210;k+=5)for(let a=x+3;a<x+w-1;a+=4)
          if(rand()>.62)r(a,k,2,2,rand()>.4?rim+'ac':'#a7dbff88');
        x+=w+round(rand(7));
      }
    }
    if(id===3)for(let i=-3;i<=3;i++)
      poly('#edeaff24',i*26,158,i*55-12,0,i*55+13,0);
    for(let y=192;y<234;y++) r(-440,y,880,1,ink+'88');
    if([0,6,7,9,10].includes(id)){
      r(-440,187,880,44,mid);
      for(let i=0;i<860;i++){
        const y=rand(44)+187;
        r(rand(880)-440,y,rand(18),1,rand()>.4?haze+'8a':ink+'8c');
      }
    }
  });
  const hero=plane((b,c)=>paintLandmark(id,b,c,rand,palettes[id]));
  const verge=plane(({r,line,poly,ellipse})=>{
    if([0,4,7,9].includes(id)) {
      for(let i=0;i<160;i++){
        const x=round(rand(880)-440), h=round(Math.min(id===9?12:72,Math.abs(x)*.49)*rand()+7);
        const y=232-h;
        const tone=rand()>.5?ink:mid;
        for(let j=0;j<4;j++){
          const w=(j+3)*h/29;
          poly(tone,x,y+j*h/5,x-w,y+(j+2)*h/5,x+w,y+(j+2)*h/5);
        }
        r(x-1,227,3,7,tone);
      }
    }else{
      r(-440,213,880,2,ink);r(-440,220,880,1,ink);
      for(let x=-432;x<440;x+=18){
        r(x,212,2,21,ink);r(x,212,2,1,rim);
        if(x%72===0){r(x,226,9,3,accent);r(x+2,226,4,2,'#fff2cd')}
      }
    }
    for(let j=0;j<350;j++){
      const x=rand(880)-440,y=rand(6);
      r(x,232-y,rand(10),y,rand()>.5?ink:mid);
      if(j%5===0)r(x,231-y,rand(3),1,rim);
    }
  });
  return worlds[id]={heavens,clouds,backdrop,hero,verge};
}


// Original pixel illustrations. All landmarks use a common ground line,
// leaving the left of the stage clear for project typography.
function paintLandmark(id,{r,line,ellipse,poly,glow,textAt},c,random,palette) {
  const [sky,haze,rim,hills,mid,ink,accent]=palette;
  const ivory='#fff2bd', black='#100e23';
  const windowGrid=(x,y,n,m,dx,dy,w,h,col)=>{
    for(let j=0;j<m;j++) for(let i=0;i<n;i++){
      r(x+i*dx,y+j*dy,w,h,ink);
      if(random()>.2)r(x+i*dx+1,y+j*dy+1,w-2,h-2,random()>.5?col:col+'ae');
    }
  };
  const lamp=(x,y)=>{
    r(x,y,2,230-y,ink);r(x-3,y-3,8,4,ink);r(x-2,y,6,2,ivory);glow(x,y,18,rim+'d9');
  };
  function wheel(x,y,k) {
    ellipse(x,y,k+2,k+2,black);ellipse(x,y,k-1,k-1,'#202039');
    ellipse(x,y,k-4,k-4,'#91b2cf');ellipse(x,y,k-6,k-6,'#212039');
    for(let i=0;i<8;i++){
      const a=i*PI/4+.18;
      line(x,y,x+cos(a)*(k-5),y+sin(a)*(k-5),'#bcc3d8',2);
    }
    ellipse(x,y,3,3,mid);r(x-1,y-2,3,3,ivory);
  }
  if(id===0){
    // ELC's brick campus as a maker lab, with a floating, wired processor.
    r(-109,148,220,56,'#904338');r(-109,146,222,4,'#e47c44');
    for(let x=-108;x<108;x+=18){
      r(x,150,4,54,'#fcaa60');r(x+4,150,2,54,'#bd6038');
      windowGrid(x+7,154,1,3,10,16,9,12,ivory);
    }
    r(-49,118,98,89,'#b45735');r(-49,118,98,5,'#fb9953');
    r(-52,112,104,6,ink);r(-56,110,112,3,ivory);
    for(let x=-46;x<50;x+=11){
      r(x,122,5,81,'#eb8542');r(x,122,2,81,'#ffb25d');
    }
    r(-30,124,60,79,ink);
    windowGrid(-27,130,5,4,11,17,10,15,'#a0eff8');
    r(-33,137,66,23,ink);
    textAt('ELC',0,149,19,ivory);
    r(-36,159,72,2,'#ffb142');r(-23,178,46,25,ink);
    windowGrid(-20,181,4,1,10,20,10,22,ivory);
    for(let i=0;i<5;i++)r(-31-i*3,202+i*2,62+i*6,2,i%2?'#a3534a':'#ffc58a');
    for(const side of [-1,1]){
      lamp(side*80,143);
      for(let j=0;j<5;j++){
        const y=55+j*10,x=(52+j*8)*side;
        line(side*34,y,x,y,'#beefff',1);
        line(x,y,x+side*12,y+12,ivory,1);line(x+side*12,y+12,x+side*12,y+25,ivory);
        ellipse(x+side*12,y+26,2,2,'#fffadc');
      }
    }
    glow(0,71,73,'#fff0a5d0');
    for(let x=-25;x<=25;x+=8){
      r(x,32,4,78,'#f7ad4b');r(x,34,2,74,ivory);
      r(-40,70+x,80,4,'#fcad42');r(-39,70+x,77,2,ivory);
    }
    r(-33,39,66,65,ink);r(-31,41,62,60,'#345184');r(-30,41,60,2,'#ceefff');
    r(-25,47,50,48,'#14223f');r(-24,48,48,45,'#203059');
    for(let i=0;i<6;i++){
      r(-19,54+6*i,round(random(20)+12),2,i===2?accent:'#4d77a2');
    }
    textAt('</>',0,72,23,'#b2fffe');
    for(let x of [-28,27])for(let y of [44,97])r(x,y,2,2,ivory);
  } else if(id===1){
    // Red wedge coupe, warm reflections and twin headlamps.
    for(let x=-200;x<240;x+=98)lamp(x,142);
    r(-300,190,600,40,'#472946');
    for(let j=0;j<120;j++)r(random(420)-210,190+random(43),random(40),1,'#ec608066');
    ellipse(-4,204,128,8,black);
    poly('#450e2a',-121,189,-119,151,-73,141,-35,117,29,117,70,146,110,155,123,166,117,194,88,200,-106,198);
    poly('#ed3626',-119,183,-119,150,-76,143,-36,118,27,118,69,146,106,155,120,165,115,187,-114,191);
    poly('#fc7b40',-116,164,-116,150,-73,142,68,145,114,160,60,155,-51,157);
    poly(ink,-70,144,-34,121,23,121,60,145);
    poly('#65749a',-9,123,22,123,54,143,11,141);
    poly('#ffba89',-48,131,-35,123,-17,123,-51,141,-62,142);
    line(-11,122,-15,144,'#ef4b22',3);line(13,122,41,143,ivory,2);
    line(-76,142,-35,117,ivory,2);r(-34,117,61,2,ivory);
    r(-120,161,232,2,'#ff8c44');r(-114,178,224,6,'#9a1032');r(-112,189,227,5,black);
    r(-44,183,85,3,'#ff6e36');r(-27,161,13,3,'#531228');
    line(-43,150,-37,181,'#8b1b27');line(31,154,27,182,'#8b1b27');
    r(-128,138,44,4,ink);r(-113,141,9,10,'#ad2831');
    r(-121,154,21,7,ink);r(-122,155,16,4,'#ff3152');
    r(91,158,26,10,ink);r(93,159,22,6,'#ffdc81');r(95,159,19,4,'#fffeda');
    poly('#ffd69a47',110,160,195,151,182,181,109,164);glow(107,162,39,'#fff3aabf');
    r(94,175,25,7,ink);r(91,184,28,3,'#fb6123');r(104,176,12,3,ivory);
    wheel(-71,188,20);wheel(66,188,20);
    for(const x of [-71,66]){
      line(x-24,185,x-17,171,'#ffb372',2);line(x-17,171,x+10,165,'#ffb372');
    }
    glow(-119,157,33,'#ff253da1');
  } else if(id===2){
    // A flickering neon eye on a rainy rooftop.
    for(let x of [-81,75]){
      line(x,114,x,223,ink,5);line(x-6,211,x>0?50:-50,147,ink,4);
      line(x-2,120,x-2,212,'#aa4358');
    }
    r(-95,55,190,109,ink);r(-93,57,186,105,'#752b45');
    r(-92,58,184,103,'#0d1527');
    for(let y=60;y<160;y+=4)r(-91,y,182,1,'#2a1b32');
    glow(0,105,91,'#ff124a68');
    for(const dir of [-1,1])for(let x=-72;x<72;x++){
      const y=104+dir*round(29*cos(x*PI/144));
      r(x,y-2,1,5,'#ed224a');r(x,y-1,1,2,'#ffd3ac');
    }
    ellipse(0,104,26,26,'#ee2749');ellipse(0,104,24,24,'#ffbbaa');
    ellipse(0,104,22,22,'#551636');ellipse(0,104,13,13,'#10142a');
    ellipse(9,96,6,6,'#ffead2');ellipse(-8,110,2,2,'#ffd0a3');
    for(const x of [-88,73])for(const y of [62,142]){
      r(x,x===73?y:y,15,2,accent);r(x===73?x+13:x,y===62?y:y-12,2,14,accent);
    }
    r(-121,207,242,26,ink);r(-120,207,242,2,'#ff4059');
    for(let j=0;j<16;j++)r(random(180)-90,213+random(15),random(20),1,'#cd2650a5');
    for(let x of [-65,65]){
      r(x-4,50,8,4,black);glow(x,52,13,'#f94956b0');
      poly('#ff8d762b',x-4,53,x+4,53,x+21,98,x-23,98);
    }
    lamp(-123,122);
  } else if(id===3){
    // Night stadium. Layered ellipses form the bowl, crowd and floodlight gantry.
    for(let x of [-99,-61,55,98]){
      const y=x%2?71:58;
      line(x,y,x*.85,159,ink,4);
      r(x-12,y-8,26,16,'#7377c1');
      for(let j=-9;j<=9;j+=6)for(let k=-5;k<=6;k+=5) r(x+j,y+k,4,3,'#fffee6');
      glow(x,y,44,'#e0e2ffa9');
      poly('#e7ffff29',x-9,y,x+6,y,x>0?-15:40,178,x>0?-59:-20,174);
    }
    ellipse(0,148,114,44,'#d4d1ff');ellipse(0,148,110,41,ink);
    for(let i=0;i<1660;i++){
      const a=random(PI*2),s=random(.27)+.71;
      r(102*s*cos(a),148+38*s*sin(a),1,1,random()>.5?accent:'#bbb0fd');
    }
    ellipse(0,156,81,22,'#42986a');ellipse(0,156,77,20,'#82bb4d');
    for(let j=-5;j<=5;j+=2)r(j*11,143,10,26,'#439949');
    r(-55,144,110,1,ivory);r(0,144,1,24,ivory);ellipse(0,156,11,4,ivory);ellipse(0,156,10,3,'#75ac47');
    for(let x=-113;x<=113;x++){
      const y=149+round(44*Math.sqrt(1-(x/114)**2));
      r(x,y,1,223-y,ink);r(x,y,1,4,ivory);r(x,y+6,1,3,accent);r(x,y+11,1,6,mid);
      if((x+120)%10<3)r(x,y+17,1,224-y-17,'#7867b9');
    }
    r(-25,87,50,28,ink);r(-23,89,46,2,accent);
    textAt('2:1',0,103,16,'#e8ff96');
    glow(0,178,80,'#bcff7637');
  } else if(id===4){
    // Weather station on a monitored slope, telemetry and contour lines.
    poly('#124e54',-132,225,-67,195,-33,142,-1,108,16,101,38,121,73,134,108,187,155,227);
    poly('#4ba477',-128,222,-66,191,-31,140,0,105,16,100,35,115,45,143,15,128,-24,169,-54,201);
    poly('#9fc864',-56,177,-16,121,0,101,18,98,31,111,13,108,1,116,-22,139);
    for(let i=0;i<9;i++){
      const yy=128+i*10;
      line(-i*8,yy,19,yy-7,'#80dc8b99');line(19,yy-7,22+i*9,yy,'#80dc8b99');
    }
    r(2,66,3,39,ink);r(-5,91,16,14,ivory);r(-3,93,10,8,mid);
    r(5,74,13,4,ivory);ellipse(4,63,4,4,'#ff7845');glow(4,63,21,'#ffe35aca');
    for(let j=1;j<=3;j++)for(let i=0;i<55;i++){
      const a=i/55*1.48-.74;
      for(let s of [-1,1])r(4+s*cos(a)*j*13,63+sin(a)*j*13,2,2,accent);
    }
    for(let [x,y] of [[-43,162],[56,137],[-83,194],[101,185]]){
      line(4,63,x,y,'#c2ffe480');
      ellipse(x,y,9,9,'#baffab77');ellipse(x,y,5,5,ink);ellipse(x,y,3,3,'#caff7a');glow(x,y,18,'#c6ff8b77');
    }
    for(let j=0;j<21;j++){
      const x=random(193)-95,y=198+random(30);
      poly(ink,x-8,y,x,y-30,x+8,y);
    }
  } else if(id===5){
    // Rolling mill and a glowing strip of hot steel under the inspection bridge.
    for(let x of [-93,-68,68,94]){
      const y=57+round(random(44));
      r(x-6,y,14,160-y,ink);r(x+2,y,4,160-y,'#93433e');
      for(let i=0;i<3;i++)r(x-7,y+4+i*13,16,6,'#d85f3b');
      for(let j=0;j<14;j++)ellipse(x-j+sin(j)*2,y-3-j*3,j+1,j+1,'#32223b73');
    }
    r(-127,146,252,62,ink);windowGrid(-124,150,18,2,14,13,11,8,'#ff8d39');
    r(-61,87,122,118,black);r(-52,99,103,88,'#804034');r(-46,105,94,83,ink);
    r(-36,118,74,63,'#c04b22');r(-32,121,66,59,'#531f1a');r(-25,130,53,47,'#ffc03e');
    glow(0,155,66,'#ffac27f2');
    poly('#ff5312',-22,147,26,147,122,211,-101,211);
    poly('#fff16b',-19,147,25,147,106,203,-90,203);
    for(let j=0;j<6;j++)r(-103,205+4*j,217,2,j%2?'#993530':'#2f2134');
    r(-87,125,8,79,ink);r(83,125,8,79,ink);r(-87,122,178,9,black);
    for(let x=-82;x<83;x+=14)line(x,123,x+5,128,accent,2);
    r(-11,130,22,12,mid);r(-9,141,18,3,'#c5efff');
    poly('#8aeaff55',-9,142,9,142,67,189,-65,189);r(-62,187,126,2,'#eeffff');
    for(let j=0;j<75;j++)r(random(200)-100,random(85)+100,1,random(4),ivory);
  } else if(id===6){
    // Delhi skyline, metro viaduct and a map pin.
    for(let x=-144;x<=144;x+=43){r(x,164,8,57,ink);r(x-4,172,16,9,ink)}
    r(-260,165,520,8,ink);r(-260,166,520,2,accent);
    for(let x=-107;x<108;x+=43){
      r(x,148,41,16,ivory);r(x,160,41,3,'#fb6445');
      windowGrid(x+2,150,5,1,8,10,7,8,'#69abeb');
    }
    ellipse(0,192,71,7,'#ffa4d4');ellipse(0,192,69,6,mid);
    ellipse(0,192,44,4,'#ff93a7');ellipse(0,192,40,3,ink);
    glow(1,100,79,'#ff8d70b9');
    poly('#ca274c',-37,105,37,105,0,173);
    ellipse(0,90,40,40,'#e2274b');
    ellipse(-2,88,38,38,'#ff4b57');ellipse(-2,88,23,23,'#a7234c');ellipse(-1,90,21,21,ivory);
    for(let a=-3;a<-.8;a+=.04)r(-1+cos(a)*35,89+sin(a)*35,3,2,'#ffac94');
    r(-8,83,14,15,mid);r(-3,88,4,10,ivory);poly(mid,-13,85,-1,74,11,85);
  } else if(id===7){
    // Chromatic rays converge on a floating, faceted optical prism.
    for(let j=0;j<5;j++)line(-195,163+j,-20,127+j,j===1?'#fffefa':'#a2d6ff99');
    glow(0,135,100,'#c73fff75');
    const spectrum=['#ff355c','#ff7e43','#ffe46e','#51ffa9','#2adbff','#8068fe','#bd5aff'];
    spectrum.forEach((col,i)=>{
      const y=10+i*31;
      poly(col+'c0',2,121,200,y,203,y+14,2,128);
    });
    poly('#5762ae',-63,182,2,51,69,182);
    poly('#b1f5ffaf',-61,179,2,55,-9,147);
    poly('#8247edd9',-8,147,2,53,67,181);
    poly('#36a4ee',-60,181,-8,147,66,181);
    line(-63,182,2,51,'#e8ffff',2);line(2,51,69,182,'#fc7aff',2);
    line(2,51,-8,147,'#ddf6ff');line(-8,147,-63,182,'#f6f1ff');line(-63,182,69,182,'#78eeff',2);
    glow(-9,128,49,'#c3faffcf');glow(2,53,21,'#fffbffff');
    for(let i=0;i<80;i++)r(random(200)-100,190+random(24),random(19),1,spectrum[i%7]+'99');
  } else if(id===9){
    // Airfall. A broadcast microphone hangs between two live signal traces.
    const mint='#89ffcc', pearl='#defff5', teal='#146e75';
    glow(0,107,111,'#46fac378');
    for(const side of [-1,1]){
      for(const k of [63,75]){
        for(let j=-38;j<39;j++){
          const a=j*.017;
          r(side*cos(a)*k,100+sin(a)*k,2,2,j%4===0?pearl:mint+'86');
        }
      }
      const x=side*119;
      r(x,47,2,15,mint);r(x,47,-14*side,2,mint);
      r(x,140,2,15,mint);r(x,154,-14*side,2,mint);
      r(side*42-3,106,6,19,ink);ellipse(side*42,111,5,5,pearl);
      ellipse(side*42,111,3,3,teal);
    }
    // Chrome stand, shock mount and shaded capsule.
    ellipse(0,210,70,7,ink);ellipse(0,207,48,5,mint);
    r(-41,201,82,6,ink);r(-34,199,68,3,pearl);r(-23,203,62,2,teal);
    r(-10,160,20,40,ink);r(-7,163,6,36,mint);r(-6,167,2,32,pearl);
    for(let i=0;i<=140;i++){
      const a=i/140*PI;
      r(42*cos(a)-4,123+42*sin(a)-4,9,9,ink);
      r(42*cos(a)-2,123+42*sin(a)-2,4,4,pearl);
    }
    for(const [k,tone] of [[36,ink],[33,pearl],[30,'#49c7af'],[27,'#164258'],[24,ink]]){
      ellipse(0,78,k,k,tone);ellipse(0,115,k,k,tone);r(-k,78,k*2+1,37,tone);
    }
    for(let j=-8;j<=8;j++){
      const y=96+j*5,w=round(21-Math.max(0,Math.abs(j)-4)**2*.82);
      r(-w,y,w*2,2,teal);r(-w,y,round(w*.65),2,mint);
    }
    r(-34,97,69,18,ink);r(-32,97,65,2,mint);
    ellipse(0,106,5,5,'#39f2a0');glow(0,106,22,'#36ff8da6');
    // Desktop pointer beside the active control.
    poly(ink,64,132,95,158,83,160,91,176,82,181,73,164,64,172);
    poly(pearl,67,139,88,156,78,157,87,175,83,177,74,159,67,166);
    for(const [x,y] of [[56,127],[76,129],[62,119]])r(x,y,3,3,pearl);
  } else if(id===10){
    // meniq. A glass media player set against the city and reflected in the water.
    const pink='#ff83da', blue='#8ceaff', lilac='#c5bcff';
    glow(0,116,128,'#a061ff92');
    const panel=(x,y,w,h,col)=>{
      r(x+6,y,w-12,h,col);r(x,y+6,w,h-12,col);r(x+2,y+2,w-4,h-4,col);
    };
    panel(-114,48,228,137,ink);
    panel(-112,50,224,131,lilac);
    panel(-110,52,220,127,'#281d4e');
    poly('#473471',-108,56,31,56,-42,176,-108,176);
    r(-97,52,191,1,ivory);
    // Album record with pixel grooves and a contrasting paper label.
    const x=-51,y=114;
    ellipse(x,y,49,49,ink);ellipse(x,y,46,46,pink);ellipse(x,y,45,45,black);
    for(let k=22;k<45;k+=4){
      for(let i=0;i<140;i++){
        const a=i*PI/70;
        r(x+cos(a)*k,y+sin(a)*k,1,1,cos(2*a-2)>.52?'#9366b7':'#352a53');
      }
    }
    ellipse(x,y,20,20,pink);ellipse(x,y,17,17,'#e64b91');
    ellipse(x,y,6,6,ivory);ellipse(x,y,3,3,ink);glow(x,y,39,'#fc399841');
    panel(-34,42,68,15,black);r(-10,48,19,3,'#736999');r(19,48,3,3,blue);
    r(13,72,67,3,lilac);r(13,78,43,2,'#a288c9');
    r(14,125,76,2,'#796698');r(14,125,44,2,pink);ellipse(58,126,3,3,ivory);
    ellipse(52,150,14,14,blue);r(47,144,3,12,ink);r(54,144,3,12,ink);
    for(const s of [-1,1]){
      const tx=52+s*32;
      poly(blue,tx-s*4,144,tx+s*4,150,tx-s*4,157);r(tx+s*5,144,2,12,blue);
    }
    panel(-83,195,166,23,black);r(-74,195,148,1,lilac);
    for(let i=0;i<9;i++){
      const dx=-72+i*16;
      r(dx,201,12,11,[pink,blue,lilac,'#ffbd6d'][i%4]);
      r(dx+2,203,6,2,ivory);r(dx+4,207,5,3,mid);
    }
    for(let i=0;i<32;i++)r(random(250)-125,218+random(10),random(16),1,pink+'75');
  } else {
    // Parcel truck, road markers and a routed path.
    let last;
    for(const [x,y] of [[-139,112],[-96,73],[-51,86],[4,51],[59,70],[85,54],[120,80]]){
      if(last)line(...last,x,y,ivory,2);
      ellipse(x,y,6,6,ink);ellipse(x,y,4,4,accent);glow(x,y,14,'#ffb23e8c');last=[x,y];
    }
    r(-300,195,600,30,'#362138');ellipse(0,205,130,8,black);
    r(-115,105,145,83,ink);r(-112,107,139,77,'#e06824');
    for(let x=-110;x<28;x+=7){
      r(x,110,4,70,'#ff9235');r(x,110,1,71,'#ffc157');
    }
    r(-114,106,140,3,ivory);
    for(let x of [-75,-57,-39]){line(x,131,x+12,145,ivory,5);line(x+12,145,x,159,ivory,5)}
    poly(ink,33,193,33,120,82,120,104,155,122,162,122,196);
    poly('#ffeabe',36,182,36,124,79,124,101,157,116,162,116,183);
    poly(mid,56,130,76,130,94,155,56,155);poly('#8bd5e1',58,132,74,132,83,146,58,151);
    r(40,170,76,8,'#fa5626');r(99,159,13,5,black);r(109,166,12,6,ivory);glow(117,170,23,'#ffe8a8b0');
    r(-117,184,239,10,ink);
    for(const x of [-89,-55,17,82])wheel(x,193,14);
  }
}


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

function weather(c,id,x,t,w) {
  const {r,line,glow,ellipse}=brushes(c), glowColor=palettes[id][6];
  if(id===2||id===4){
    for(let i=0;i<115;i++){
      const xx=(i*79-t*.014)%w, yy=(i*11+t*.09)%233;
      line((xx+w)%w,yy,(xx+w)%w-2,yy+6,'#b2ecff66');
    }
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
function renderScene(c,w,index,drift,t,still=false){
  const id=sceneIds[index];
  const planes=landscape(id);
  const dx=round(w*.71), wind=still?0:sin(t*.00028)*12;
  // Static planes are wider than the camera to allow generous parallax at the edges.
  const draw=(el,x)=>c.drawImage(el,round(x)-anchor,0);
  c.save();
  draw(planes.heavens,w*.55+drift*.045);
  draw(planes.clouds,w*.55+drift*.13+wind);
  draw(planes.backdrop,w*.51+drift*.26);
  draw(planes.hero,dx+drift*.86);
  draw(planes.verge,w*.5+drift*.5);
  c.restore();
  if(!still) weather(c,id,dx+drift*.86,t,w);
}
function floorTrack(c,w,id,miles) {
  const {r}=brushes(c);
  const [,,,rock,shadow,base,accent]=levels[id];
  r(0,ground,w,38,base);r(0,ground,w,2,accent);r(0,ground+2,w,4,shadow);
  for(let x=-round(miles*245)%26;x<w;x+=26){
    r(x,ground,2,6,base);r(x+5,ground+3,11,1,rock);
    r(x,ground+7,19,1,shadow);r(x+9,ground+9,2,1,rock);
  }
}

// The two cameras meet along a pixel-stepped front. Copy complete scan strips
// so the silhouettes stay opaque even at the midpoint of a slow crossing.
export function crossWorlds(c, incoming, mix, from, to) {
  const w=incoming.width, edge=w*(1.18-1.36*mix);
  const {r}=brushes(c);
  const flare=sin(PI*mix), light=levels[to][6], trail=levels[from][6];
  for(let y=0; y<270; y+=3){
    const row=y/3, jitter=sin(row*76.1)*.5+cos(row*23.4)*.5;
    const bend=(y-135)*.19+sin(y*.055+mix*7)*6;
    const x=round(edge+flare*(bend+jitter*13));
    if(x>w+32)continue;
    const left=Math.max(0,x);
    if(left<w)c.drawImage(incoming,left,y,w-left,3,left,y,w-left,3);
    if(x< -36)continue;
    const length=round((jitter+1)*13*flare);
    r(x-length,y,length,3,trail+'77');
    r(x-3,y,4,3,trail);
    r(x+1,y,5,3,light);
    r(x-1,y,3,3,'#fffad9');
    r(x+6,y,length,3,light+'55');
    if(row%3===0)r(x+length+9,y,3,3,light);
    if(row%4===0)r(x-length-11,y,6,1,'#fff6cd');
  }
}

// Prime the illustration cache in small idle slots, outside the scroll handler.
export function warmScenes(count) {
  let index = 0;
  const idle = window.requestIdleCallback
    ? callback => window.requestIdleCallback(callback, {timeout: 1000})
    : callback => setTimeout(callback, 100);
  function warm() {
    if (document.hidden) {
      document.addEventListener('visibilitychange', () => idle(warm), {once: true});
      return;
    }
    while (index < count && worlds[sceneIds[index]]) index++;
    if (index < count) landscape(sceneIds[index++]);
    if (index < count) idle(warm);
  }
  idle(warm);
}

export { levels, ground, surface, brushes, player, renderScene, floorTrack };
