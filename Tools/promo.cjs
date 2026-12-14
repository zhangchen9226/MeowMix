const scoreShow=require('../Douyin/score.js')
'use strict'
// 120 bpm. Each half second is one beat, four beats per bar.
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas')
const fs=require('node:fs'),assert=require('node:assert/strict')
const M=require('../Douyin/mix.js'),painter=require('../Douyin/paint.js')
GlobalFonts.registerFromPath(process.env.HOME+'/Library/Fonts/AlimamaShuHeiTi-Bold.ttf','Party')
const path='.build/promo/',W=540,H=960,TAU=Math.PI*2,FPS=30,N=600
const out='Release/居中版/',cx=W/2
fs.mkdirSync(out,{recursive:true})
// The board, title, tap effects and the punch-in all use one optical axis.
const board={w:448,y:291,srcY:270,srcH:485}
board.x=(W-board.w)/2
board.scale=board.w/390
board.h=board.srcH*board.scale
const canvas=createCanvas(W*2,H*2),c=canvas.getContext('2d')
c.scale(2,2);c.lineJoin='round';c.lineCap='round'
const game=createCanvas(390*4,760*4),gc=game.getContext('2d')
gc.scale(4,4)
const art={},ink='#110927',violet='#5921ae',mist='#eadfff',paper='#fffcee',pink='#ff3075',sun='#ffdc24',cyan='#49ecff'
const col=[pink,cyan,sun,'#55ffba',paper]
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**3,pop=x=>1+(clamp(x)-1)**2*(2.7*clamp(x)-1)
const {sin,cos,abs,floor,PI}=Math
let t,beat,thud,draw,frames=[]
function withTx(x,y,scale,r,f){c.save();c.translate(x,y);c.rotate(r);c.scale(scale,scale);f();c.restore()}
function gradient(y,z,a,b){const f=c.createLinearGradient(0,y,0,z);f.addColorStop(0,a);f.addColorStop(1,b);return f}
function stroke(s,w){if(w){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function fill(f){if(f){c.fillStyle=f;c.fill()}}
function rect(x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);fill(f);stroke(s,l)}
function circle(x,y,r,f,s,l){c.beginPath();c.arc(x,y,r,0,TAU);fill(f);stroke(s,l)}
function poly(p,f,s,l){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();fill(f);stroke(s,l)}
function line(x,y,u,v,w,f){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);stroke(f,w)}
function flare(x,y,r,f,rot=0,n=4,a=.28,l=0){
 const p=[];for(let i=0;i<2*n;i++){let d=rot+i*PI/n,R=r*(i%2?a:1);p.push(x+R*cos(d),y+R*sin(d))}poly(p,f,ink,l)
}
function lettering(text,x,y,size,color,max=520,w=0,s=ink,base='Party'){
 const word=String(text);c.font=size+'px "'+base+'","PingFang SC","Helvetica Neue",sans-serif'
 c.textAlign='center';c.textBaseline='middle'
 const dim=c.measureText(word)
 const sc=Math.min(1,max/Math.max(1,dim.width))
 const dy=(dim.actualBoundingBoxAscent-dim.actualBoundingBoxDescent)*.5
 c.save();c.translate(x,y+dy);c.scale(sc,1)
 if(w){c.strokeStyle=s;c.lineWidth=w;c.strokeText(word,0,0)}
 c.fillStyle=color;c.fillText(word,0,0);c.restore()
}
function powText(text,x,y,sz,cap,fg=sun,scale=1){
 withTx(x,y,scale,0,()=>{
  lettering(text,0,sz*.114,sz,pink,cap,sz*.193)
  lettering(text,0,sz*.086,sz,'#f03584',cap,sz*.073,'#f03584')
  lettering(text,0,0,sz,fg,cap,sz*.144)
  lettering(text,0,0,sz,fg,cap,sz*.014,fg)
 })
}
function flash(u){if(u>=0&&u<.14){c.save();c.globalAlpha=.34*(1-u/.14)**2;c.fillStyle=paper;c.fillRect(0,0,W,H);c.restore()}}
function radial(hue,cy=430){
 c.fillStyle=gradient(0,H,'#1b0e4c',hue);c.fillRect(0,0,W,H)
 withTx(cx,cy,1,0,()=>{
 for(let j=0;j<32;j++){
  c.rotate(TAU/32)
  poly([-5,0,5,0,50,970,-75,970],j%2?'#ffc2eb13':'#bc75ff1e')
 }
 })
 for(let j=0;j<120;j++){
  let a=j*2.399963,s=(j*53+t*(50+j%6*10))%760
  let x=cx+cos(a)*s,y=cy+sin(a)*s
  if(s>167)line(x,y,x+cos(a)*s*.157,y+sin(a)*s*.157,1+j%2,j%5?'#e794ff33':'#ffc63e88')
 }
}
function sparks(restrict=false){
 for(let i=0;i<36;i++){
  const x=(i*293+15)%540,y=(i*171+137+14*sin(i+t*3))
  const py=y%942
  if(restrict&&Math.abs(x-cx)<237)continue
  const r=(i%4*2+5)*(.5+.46*sin(t*6.9+i*71))
  flare(x,py,r,col[i%5],.31*t+i,4)
 }
}
function disc(x,y,r){
 withTx(x,y,r/1000,.6*t,()=>{
  circle(0,0,1000,'#160d35',ink,26)
  for(let i=0;i<12;i++)circle(0,0,440+43*i,null,i%4?'#372660':'#6740a0',7)
  for(let j=0;j<4;j++){
   c.rotate(PI/2);poly([0,0,-229,-940,60,-968],'#a99aff19')
   for(let i=0;i<16;i++){
    c.rotate(PI/32)
    line(0,958,0,985+17*sin(t*12+i),20,col[j])
   }
  }
  circle(0,0,364,pink,ink,18);circle(0,0,88,sun,ink,14)
 })
}
function crowd(cy){
 for(let i=0;i<65;i++){
  const h=5+(1+sin(i*.56+beat*PI))*(9+6*cos(i*2+beat))+23*thud
  for(let j=0;j<h/6;j++)rect(i*8.5,cy-6*j,6.5,4,1,j<3?'#6551e6':j<6?pink:sun)
 }
 c.fillStyle=ink;c.fillRect(0,cy+25,W,H-cy)
 for(let i=0;i<22;i++){
  const x=i*26+7,y=cy+15+10*sin(t*8+i*5)-7*thud
  withTx(x+14,y,1,.6*sin(i*3+beat*PI),()=>{
   line(0,22,0,-40,12,ink);line(0,-16,0,-42,7,col[i%4]);line(0,-16,0,-41,2,paper)
  })
  circle(x,y,19,ink);circle(x,y+33,33,ink)
  if(!(i%2))poly([x-18,y,x-17,y-25,x,y-14,x+15,y-24,x+18,y],ink)
 }
}
function roof(y,h,zoom=1){
 withTx(cx,y,1,0,()=>{
  rect(-310,-h/2-10,620,h+20,0,pink,ink,6)
  c.save();rect(-309,-h/2,618,h,0);c.clip()
  let a=Math.max(620/h,art.roof.width/art.roof.height)*h*zoom
  c.drawImage(art.roof,-a/2,-h*zoom/2,a,h*zoom)
  c.restore()
  line(-308,h/2,308,h/2,3,paper)
 })
}
function badge(str,x,y,w,col=sun,fs=23){
 withTx(x,y,1,0,()=>{
 rect(-w/2,-20,w,43,12,ink,ink,4);rect(-w/2,-23,w,41,11,col,ink,3)
 lettering(str,0,-3,fs,ink,w-18,.45)
 })
}
function flareBurst(x,y,k,count=36,protectScore=false){
 if(k<0||k>1)return
 c.save();c.globalAlpha=1-k**2
 for(let i=0;i<count;i++){
  const a=i*2.399963,R=60+(i*113%315+75)*(k-.32*k*k)
  const X=x+cos(a)*R,Y=y+sin(a)*R-110*k+205*k*k
  if(protectScore&&Math.abs(X-cx)<228&&Y>406&&Y<816)continue
  if(i%3===0)flare(X,Y,5+8*(1-k),col[i%5],a+4*k,4,.32,1.5)
  else withTx(X,Y,1,i+7*k,()=>rect(-3,-8,6,15,1,col[i%5],ink,.8))
 }
 c.restore()
}
function brand(y=81){
 withTx(88,y,.78,0,()=>{
  const sz=33
  for(let j=0;j<4;j++){
   let x=(j-1.5)*sz
   powText('喵牌派对'[j],x,0,sz,sz,j<2?paper:sun)
  }
  for(let i of [-1,1]){flare(i*88,0,13,cyan,.28,4,.34,2)}
 })
}
const crop=[[24,38,329,319],[375,36,337,321],[728,39,340,317],[1083,38,335,324],[12,392,346,315],[381,390,328,321],[728,373,339,338],[1080,388,342,324],[20,729,339,340],[369,717,343,352],[729,752,335,326],[1075,736,360,334]]
function cat(id,x,y,S){
 const q=crop[id],k=S/Math.max(q[2],q[3]);c.drawImage(art.cats,...q,x-q[2]*k/2,y-q[3]*k/2,q[2]*k,q[3]*k)
}
function ui(g){return {g,pref:{high:0,wins:0},offer:null,newCards:[]}}
const clone=o=>JSON.parse(JSON.stringify(o))
const g=M.fresh(351,true)
const touches=[[2,0],[2.25,1],[3.5,1],[3.75,2],[4,3],[4.25,4],[4.5,5],[11.25,1],[11.5,2],[11.75,3],[12,4],[12.25,0]]
const events=[]
function move(at,idx){
 assert.ok(M.toggle(g,g.hand[idx]))
 frames.push([at,clone(ui(g))]);events.push([at,g.selected.includes(g.hand[idx])?'tap'+g.selected.length:'tick'])
}
function deal(at,value){
 const before=clone(g)
 assert.ok(M.act(g,'play'));assert.equal(g.last.value,value)
 let v=ui(clone(g));v.fx=scoreShow(before,g)
 frames.push([at,v])
}
frames.push([0,clone(ui(g))])
touches.slice(0,2).forEach(a=>move(...a));assert.equal(M.evaluate(g).value,60)
touches.slice(2,7).forEach(a=>move(...a));deal(5.5,600)
frames.push([8.5,clone(ui(g))],[9,{...clone(ui(g)),offer:4}])
assert.ok(M.recruit(g,4));frames.push([11,clone(ui(g))])
touches.slice(7).forEach(a=>move(...a));deal(13.5,2286)
assert.deepEqual(g.offers,[10,9,2])
fs.writeFileSync(path+'hits.json',JSON.stringify([...events,[8.5,'win'],[9,'tick'],[11,'swap'],[16.5,'win']]))
function initial(i,x,y,S,ang){
 withTx(x,y,S,ang,()=>{
  rect(-44,-55,88,114,14,ink,ink,6)
  rect(-44,-56,88,112,14,paper,ink,1.2)
  c.save();rect(-42,-53,84,106,12);c.clip()
  c.drawImage(game,(57+i*92-42)*4,(435-53)*4,84*4,106*4,-42,-53,84,106)
  c.restore()
  flare(-43,-26,6+3*thud,paper,.17)
 })
}
function opening(){
 radial('#bf17ad',440)
 disc(cx,467,264+8*thud)
 roof(155,316,1.05+.012*t)
 brand(81)
 const zip=ease((t-1.79)/.22)
 for(let i=0;i<2;i++){
  const a=i?1:-1
  const s=pop((t+.18)/.38)
  const x=cx+a*(108+4*sin(t*3.14))+a*(1-s)*54
  const y=374+4*sin(t*5)-thud*5
  const end=board.x+board.scale*(57+i*92)
  initial(i,x+(end-x)*zip,y+(board.y+board.scale*(426-board.srcY)-y)*zip,
          (1.96+.065*thud+.1*s)*(1-zip)+board.scale*zip,a*.25*sin(zip*PI))
 }
 const puff=1-zip
 if(puff>.02){
  withTx(cx,603+80*zip,puff,0,()=>{
   poly([-238,-29,-177,-34,-221,-89,-83,-67,-48,-117,13,-65,170,-94,156,-48,251,-67,196,-8,261,26,184,39,221,102,97,82,67,126,-39,86,-196,103,-151,61,-244,75,-201,10],pink,ink,6)
   powText('这对 9',0,-53,79,316,paper,1+.028*thud)
   powText('你拆吗？',0,43,109,444,sun,.89+.11*pop((t-.15)/.3)+.04*thud)
   flare(-188,-65,24,sun,.2,4,.32,3);flare(184,-64,28,cyan,-.17,4,.31,3)
  })
 }
 sparks(true);crowd(852)
 flareBurst(cx,434,t/.86,20)
}
function gameplay(u,part){
 const first=part===0,start=first?2:11
 radial(first?'#7332ad':'#4d35b5')
 roof(117,235,1.06)
 const b=t<3.5?'对子才 60':t<4.5?'拆！留一张 9':t<11?'连到 5，凑齐四色':t<12.25?'四张 8！':'再带一张 9'
 const s=t<3.5?2:t<4.5?3.5:t<11?4.5:t<12.25?11:12.25
 const {y:panelY,w:panelW,x:panelX,scale:ratio,h:panelH}=board
 rect(panelX-4,panelY+2,panelW+8,panelH+8,27,ink,ink,7)
 c.save();rect(panelX,panelY,panelW,panelH,24,ink,first?pink:cyan,7);c.clip()
 c.drawImage(game,0,board.srcY*4,390*4,board.srcH*4,panelX,panelY,panelW,panelH)
 c.restore()
 const show=pop((t-s+.04)/.245)
 powText(b,cx,241,60,424,t<3.5?paper:sun,.82+.18*show+.024*thud)
 badge(first?'第 1 场':'第 2 场',92,88,118,first?sun:cyan)
 sparks(true)
 for(let [start,idx] of [...touches,[5.34,9],[13.34,9]]){
  if(start>t||start<t-.34)continue
  const p=(t-start)/.34,x=panelX+ratio*(idx===9?275.5:57+idx%4*92),y=panelY+ratio*((idx===9?712:435+floor(idx/4)*116)-board.srcY)
  c.save();c.globalAlpha=(1-p)**.77
  circle(x,y,10+45*ease(p),'#fff8ae56',ink,6)
  circle(x,y,10+45*ease(p),null,paper,3)
  for(let i=0;i<5;i++){let a=i*TAU/5;flare(x+cos(a)*(14+53*p),y+sin(a)*(14+53*p),10*(1-p),sun,.29,4,.31,1.4)}
  c.restore()
 }
 crowd(902)
 const cue=first?5.28:13.28
 if(t>=cue){const q=ease((t-cue)/.22);withTx(cx,504,1+.05*q,0,()=>{for(let j=0;j<22;j++){c.rotate(TAU/22);poly([-2,470,0,445-q*188,22,486],'#fffbb6af')}})}
 flash(t-start)
}
function show(u,start){
 const dt=t-start
 const m=dt<1.5?dt*u.fx.drop/1.5:u.fx.drop+Math.min(1,dt-1.5)*(u.fx.duration*.93-u.fx.drop)
 // Expand the exact crop of the last hand. Hide the gameplay HUD until the stage is opaque.
 const zoom=(1-cos(PI*clamp(dt/.33)))/2
 if(zoom<1){
  draw(ui(u.fx.before),t*1000)
  gameplay(u,start<8?0:1)
  if(!dt)return
 }
 draw(u,m)
 const pulse=dt<1.5?0:sin(PI*clamp((dt-1.5)/.3))
 const sw=board.scale+(1.391+.043*pulse+.016*thud-board.scale)*zoom
 const sx=cx-195*sw,sy=(board.y-board.srcY*board.scale)*(1-zoom)+(-82-(sw-1.391)*437)*zoom
 c.save()
 if(zoom<1){
  const open=ease((dt-.155)/.175)
  rect(sx,(1-open)*(sy+board.srcY*sw),390*sw,(1-open)*board.srcH*sw+open*H,24*(1-open))
  c.clip()
 }
 c.fillStyle=ink;c.fillRect(0,0,W,H)
 c.drawImage(game,sx,sy,390*sw,760*sw)
 c.restore()
 if(dt>1.5){
  flareBurst(cx,668,(dt-1.5)/1.35,48,true)
  const p=pop((dt-1.55)/.24)
  if(p>0)withTx(cx,169,p,0,()=>{
   if(start<8)badge('60 变 600！',0,0,208,sun,30)
   else badge('一手过关！',0,0,200,cyan,30)
  })
 }
 flash(dt-1.52)
}
function audition(u){
 const dt=t-8.5
 radial('#8336ab')
 disc(cx,420,330+thud*6)
 powText('谁来当主唱？',cx,150,63,423,sun,1+.03*thud)
 const k=ease((dt-.78)/.36)
 const w=430+70*k,x=cx-w/2,y=212+k*25
 c.save();c.globalAlpha=1-k
 c.drawImage(game,14*4,108*4,362*4,544*4,x,y,w,w*544/362)
 c.restore()
 if(k){
  const p=pop((dt-.78)/.53)
  const catX=cx-(195-77)*w/362*(1-k),cy=430-12*k
  withTx(catX,cy,.34+.66*p,0,()=>{
   circle(0,0,165,sun,ink,10);circle(0,0,152,paper,pink,9)
   c.save();circle(0,0,146);c.clip();cat(4,0,0,247);c.restore()
   flare(-128,-102,26,cyan,.2,4,.36,4);flare(128,10,17,paper,.1,4,.36,3)
  })
  if(k>.12){
   const z=pop((dt-.806)/.28)
   powText('主唱桃',cx,598,80,370,paper,z)
   badge('每次出牌  倍率 +2',cx,696,334,sun,32)
  }
  flareBurst(catX,cy,(dt-.9)/1.25)
 }
 sparks(true);crowd(899);flash(dt)
}
function endCard(){
 const a=t-16.5
 radial('#8b1697')
 const scale=1+.008*sin(beat*1.57)
 withTx(cx,335,scale,0,()=>{
  c.drawImage(art.cover,-273,-277,546,682.5)
 })
 c.fillStyle=gradient(413,630,'#25135300','#251353');c.fillRect(0,413,W,357);c.fillStyle=gradient(768,941,'#251353','#4b0d64');c.fillRect(0,768,W,192)
 c.fillStyle=gradient(29,78,'#1d0d48','#1d0d4800');c.fillRect(0,0,W,78)
 powText('下一场，带谁？',cx,499,65,444,sun,.9+.1*pop(a/.28)+thud*.02)
 const cats=g.offers, effects=[['每剩一次换牌','倍率 +1'],['触发合拍','点数 +40'],['每张星星','倍率 +2']]
 cats.forEach((id,i)=>{
  const p=pop((a-.07-i*.10)/.33)
  if(!p)return
  const x=cx+(i-1)*151,y=666+3*sin(t*3.4)
  const clr=[sun,pink,cyan][i]
  withTx(x,y,p,0,()=>{
   rect(-71,-100,142,219,19,ink,ink,3)
   rect(-71,-107,142,219,19,clr,ink,4)
   rect(-66,-102,132,128,16,paper)
   cat(id,0,-51,99)
   circle(-49,-92,17,ink,paper,2)
   lettering('ABC'[i],-49,-92,23,sun,27)
   lettering(M.CATS[id][0],0,10,25,ink,115,1)
   lettering(effects[i][0],0,50,19,ink,128,.45)
   lettering(effects[i][1],0,82,24,ink,130,.5)
  })
 })
 sparks(true)
 lettering('开发中画面  ·  游戏插画由 AI 生成',cx,822,17,mist,380)
 crowd(904)
 flash(a)
}
function wipe(cut){
 if(abs(t-cut)>.16)return
 const a=(t-cut+.16)/.32
 withTx(-465+1470*a,480,1,0,()=>{
  rect(-112,-635,224,1270,0,ink)
  rect(-98,-635,48,1270,0,pink)
  rect(-33,-635,95,1270,0,sun)
  rect(73,-635,19,1270,0,cyan)
 })
}
function render(frame){
 t=frame/FPS;beat=t*2;thud=(1-beat%1)**4
 const [start,u]=frames.findLast(f=>f[0]<=t)
 if(t>=16.5)endCard()
 else if(t>=13.5||t>=5.5&&t<8.5)show(u,start)
 else{
  draw(u,t*1000)
  if(t<2)opening()
  else if(t<5.5)gameplay(u,0)
  else if(t<11)audition(u)
  else gameplay(u,1)
 }
 for(let cut of [2,8.5,11,16.5])wipe(cut)
}
// Render an alternate title frame for a 4:3 player without cropping the question.
function horizontal(){
 t=.9;beat=1.8;thud=0
 draw(frames[0][1],t*1000)
 canvas.width=1440;canvas.height=1080
 c.scale(2,2);c.lineJoin='round';c.lineCap='round'
 c.save();c.scale(4/3,.75);radial('#881791',402);c.restore()
 disc(191,347,223)
 withTx(162,138,1.34,0,()=>roof(0,209))
 brand(53)
 initial(0,102,327,1.74,0);initial(1,278,327,1.74,0)
 withTx(530,359,.72,0,()=>{
  poly([-234,-29,-172,-40,-219,-117,-88,-88,-60,-151,10,-93,188,-152,159,-49,245,-73,192,-10,242,44,184,51,225,126,83,90,65,157,-21,107,-205,135,-150,53,-230,75,-202,9],pink,ink,7)
  powText('这对 9',0,-66,105,309,paper)
  powText('你拆吗？',0,50,119,429,sun)
  flare(-177,-86,23,cyan,.3,4,.28,3)
 })
 withTx(-5,-395,1.12,0,()=>crowd(820))
 for(let [x,y] of [[50,224],[354,236],[206,430],[668,250],[371,446],[632,177]])flare(x,y,17,sun,.22,4,.31,2)
 fs.writeFileSync(out+'喵牌派对-横封面.jpg',canvas.toBuffer('image/jpeg',95))
}
async function main(){
 for(const key of ['cats','cover','roof','encore'])art[key]=await loadImage('Art/'+key+'.png')
 draw=painter(gc,art)
 if(process.argv.includes('--wide'))return horizontal()
 if(process.argv.includes('--frames')){
  for(let f=0;f<N;f++){
   render(f)
   const buf=canvas.toBuffer('image/jpeg',97)
   if(!process.stdout.write(buf))await new Promise(r=>process.stdout.once('drain',r))
  }
 }else{
  const sheet=createCanvas(270*5,480*4),ctx=sheet.getContext('2d')
  const marks=[0,.66,1.8,2.72,3.8,4.73,5.38,5.83,6.86,7.53,8.8,9.24,10.4,11.87,12.96,14.41,15.6,16.26,17.6,19.92]
  marks.forEach((sec,i)=>{
   render(Math.round(sec*FPS))
   ctx.drawImage(canvas,i%5*270,floor(i/5)*480,270,480)
  })
  fs.writeFileSync(path+'contact.jpg',sheet.toBuffer('image/jpeg',94))
  render(27)
  fs.writeFileSync(out+'喵牌派对-推广封面.jpg',canvas.toBuffer('image/jpeg',96))
  const thumb=createCanvas(1080,1440)
  thumb.getContext('2d').drawImage(canvas,0,-72)
  fs.writeFileSync(out+'喵牌派对-主页封面.jpg',thumb.toBuffer('image/jpeg',95))
  horizontal()
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
