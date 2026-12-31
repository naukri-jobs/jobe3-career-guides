// The poster is drawn with local fonts and paths so the same canvas can be
// previewed, shared and downloaded without waiting for images or network I/O.
window.typingPoster=(()=>{
'use strict';
const pine='#103f38',rust='#a03c13',orange='#e96324',paper='#fff4df',rule='#d8b899';
const face='"Arial Black",Arial,sans-serif',mono='Consolas,"Courier New",monospace';
const formats={
 story:{width:1080,height:1920,panel:1080,pad:72,header:147,rule:218,kicker:323,title:402,
   speed:656,number:395,unit:899,stats:1016,badges:1280,footer:1378,qr:[837,1587,344]},
 square:{width:1080,height:1080,panel:1080,pad:60,header:62,rule:109,kicker:160,title:218,
   speed:371,number:255,unit:523,stats:584,badges:748,footer:799,qr:[902,940,248]},
 wide:{width:1200,height:675,panel:822,pad:46,header:52,rule:95,kicker:137,title:181,
   speed:304,number:212,unit:434,stats:479,badges:620,footer:0,qr:[1011,342,310]}
};

function drawCode(g,url,cx,cy,box){
 const code=window.qrcode(0,'M');
 code.addData(url);code.make();
 const n=code.getModuleCount(),unit=Math.floor(box/(n+8));
 // Four full modules of quiet space on all sides. Keep every edge on the pixel grid.
 const x=cx-Math.floor(n*unit/2),y=cy-Math.floor(n*unit/2);
 g.fillStyle='#fff';g.fillRect(cx-box/2,cy-box/2,box,box);
 g.fillStyle='#061d1a';
 for(let r=0;r<n;r++)for(let c=0;c<n;c++){
  if(code.isDark(r,c))g.fillRect(x+c*unit,y+r*unit,unit,unit);
 }
}

function render(canvas,data,shape='story'){
 const f=formats[shape],{width,height,panel,pad}=f;
 const wide=shape==='wide',story=shape==='story',mid=panel/2,inner=panel-2*pad;
 canvas.width=width;canvas.height=height;
 const g=canvas.getContext('2d');
 function rect(x,y,w,h,colour){
  g.fillStyle=colour;g.fillRect(x,y,w,h);
 }
 function polygon(points,colour){
  g.beginPath();
  for(const [x,y] of points)g.lineTo(x,y);
  g.closePath();g.fillStyle=colour;g.fill();
 }
 // Align the visible ink instead of the line box, including on devices without Arial Black.
 function text(value,x,y,size,max,colour,weight=900,font=face,align=0,tilt=0){
  g.save();g.font=weight+' '+size+'px '+font;
  const m=g.measureText(value),h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
  const w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
  const scale=Math.min(1,max/(w+Math.abs(tilt)*h));
  g.translate(x,y);g.scale(scale,scale);g.transform(1,0,-tilt,1,0,0);
  const left=m.actualBoundingBoxLeft-(1+align)*w/2,baseline=m.actualBoundingBoxAscent-h/2;
  g.fillStyle=colour;
  if(tilt){
   g.strokeStyle=colour;g.lineWidth=size*.022;g.lineJoin='round';
   g.strokeText(value,left,baseline);
  }
  g.fillText(value,left,baseline);g.restore();
 }
 function brand(){
  const size=wide?32:story?48:37,y=f.header;
  g.save();g.translate(pad,y);g.scale(size/40,size/40);
  for(let i=0;i<6;i++){
   const x=34-i*2,t=-18+i*7;
   polygon([[x-24,t+2],[x,t],[x-2,t+5]],rust);
  }
  text('B',50,0,57,44,rust,900,face,0,.22);
  text('BIG',82,0,40,80,'#33231c',900,face,-1);
  text('WINNER',170,0,40,190,rust,900,face,-1);
  g.restore();
  text('Practice score',panel-pad,y,size*.83,inner*.42,rust,700,mono,1);
  rect(pad,f.rule,inner,2,rule);
  rect(pad,f.rule,inner*.13,3,rust);
 }
 function motion(){
  // Graduated halftone dots and rising lines frame the score on both sides.
  const s=story?1.2:wide?0.78:1;
  for(const dir of [1,-1]){
   g.save();g.translate(dir===1?0:panel,f.speed);g.scale(s*dir,s);
   g.fillStyle='#edc19b';
   for(let c=0;c<8;c++)for(let r=-8;r<=8;r++){
    const radius=4-c*.44-Math.abs(r)*.14;
    if(radius<=0)continue;
    g.beginPath();g.arc(7+c*14,r*14,radius,0,Math.PI*2);g.fill();
   }
   for(let i=0;i<3;i++){
    const y=i*23+15;
    polygon([[0,y],[112-20*i,y-26],[0,y+12]],i===1?orange:rust);
   }
   g.restore();
  }
 }
 function ribbon(){
  const s=story?1.55:wide?0.83:1;
  g.save();g.translate(mid,f.unit);g.scale(s,s);
  for(const dir of [-1,1]){
   for(let i=0;i<3;i++){
    const y=i*16-21,x=dir*131-y*.315;
    polygon([[x,y],[dir*(315-i*46),y],[x-3,y+10]],i===1?orange:rust);
   }
  }
  polygon([[-110,-35],[132,-35],[110,35],[-132,35]],rust);
  text('WPM',0,0,58,184,paper,900,face,0,.15);
  g.restore();
 }
 function stats(){
  const awards=data.badges.filter(Boolean).slice(0,2);
  const top=f.stats+(awards.length?0:(f.badges-f.stats)*.21);
  const high=story?184:wide?99:125;
  // Keep a near miss below the passing mark even after decimal formatting.
  const a=data.accuracy;
  const accuracy=a>=94.95&&a<95?Math.min(94.999,a).toFixed(3):a.toFixed(1);
  const row=[['ACCURACY',accuracy+'%',.36],['TIME',data.seconds+' s',.22],['LEVEL',data.level,.42]];
  rect(pad,top,inner,2,rule);
  let start=pad;
  for(const [label,value,fraction] of row){
   const width=inner*fraction,x=start+width/2;
   if(start!==pad)rect(start,top+high*.2,2,high*.6,rule);
   text(value,x,top+.37*high,story?68:wide?43:52,width-34,pine);
   text(label,x,top+.75*high,story?34:wide?21:26,width-24,rust,700,mono);
   start+=width;
  }
  rect(pad,top+high,inner,2,rule);
  if(!awards.length)return;
  const size=story?41:wide?27:33;
  const caption=awards.join('   /   ');
  g.font='700 '+size+'px Arial,sans-serif';
  const span=Math.min(g.measureText(caption).width,inner-2*size);
  g.save();g.translate(mid-span/2-size*.84,f.badges);
  const points=[];
  for(let i=0;i<10;i++){
   const r=size*(i%2?0.27:0.58),a=i*Math.PI/5;
   points.push([Math.sin(a)*r,-Math.cos(a)*r]);
  }
  polygon(points,orange);g.restore();
  text(caption,mid+size*.39,f.badges,size,inner-2*size,pine,700,'Arial,sans-serif');
 }
 function invite(){
  const x=wide?panel:0,y=f.footer;
  rect(x,y,width-x,height-y,pine);
  rect(x,y,width-x,story?12:7,orange);
  // Finish-line pattern in the bleed, outside the story controls and QR code.
  if(story||wide){
   const step=story?45:24;
   for(let i=0;i<(width-x)/step;i++)for(let j=0;j<(story?2:1);j++){
    if((i+j)%2===0)rect(x+i*step,height-(j+1)*step,step,step,'#205149');
   }
  }
  if(wide){
   text('Can you',1011,76,58,314,paper);
   text('beat me?',1011,143,64,314,'#ffb06f',900,face,0,.10);
   text('Scan to try',1011,530,32,306,paper,700,'Arial,sans-serif');
   text('jobe3.com',1011,588,40,310,'#ffb06f',700,mono);
  }else if(story){
   text('Can you',pad,1494,101,566,paper,900,face,-1);
   text('beat me?',pad+4,1608,112,546,'#ffb06f',900,face,-1,.10);
   text('Scan to try',f.qr[0],1796,37,326,paper,700,'Arial,sans-serif');
   text('jobe3.com',pad,1730,53,534,paper,700,mono,-1);
  }else{
   text('Can you beat me?',pad,897,74,672,paper,900,face,-1);
   text('Scan to try',pad,989,38,286,paper,700,'Arial,sans-serif',-1);
   text('jobe3.com',716,989,39,300,'#ffb06f',700,mono,1);
  }
  drawCode(g,data.url,...f.qr);
 }
 rect(0,0,width,height,paper);
 brand();motion();
 const kind=data.drill==='practice'?'TYPING PRACTICE':'TYPING CHALLENGE';
 const goal=data.goal>0&&data.drill!=='speed'?'  /  GOAL '+data.goal+' WPM':'';
 text(kind+goal,mid,f.kicker,story?40:wide?24:28,inner,rust,700,mono);
 text(data.title,mid,f.title,story?82:wide?46:56,inner,pine);
 text(data.wpm.toFixed(1),mid,f.speed,f.number,panel*.72,pine,900,face,0,.10);
 ribbon();stats();invite();
 return canvas;
}
return {render};
})();
