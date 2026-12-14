'use strict'
// All layout and hit testing use the same 390 × 760 stage.
const M=require('./mix.js')
const lobby=require('./lobby.js')
const ink='#100c26',sky='#55e4ff',yellow='#ffe33e',pink='#ff4581',lilac='#bdb5eb',white='#fffdf4'
const color=['#ff406d','#3697fc','#ffb323','#16ce98'],tone=['#eb2655','#1975dd','#e37a03','#00a373']
const {fmt}=M
const clamp=t=>Math.min(1,Math.max(0,t))
const pi=Math.PI
module.exports=function painter(ctx,art){
 const c=ctx
 const front=lobby({c,art,ink,white,lilac,sky,yellow,pink,fmt,go,end,grad,box,poly,pen,star,dot,
  txt,icon,disc,bubble,button,avatar,hit,suit,flame,coin})
 let ui,g,T,frame,buttons,rules
 function fill(f){c.fillStyle=f;c.fill()}
 function line(s,w){if(w){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
 function path(x,y,w,h,r){
  r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y)
  c.lineTo(x+w-r,y);c.arcTo(x+w,y,x+w,y+r,r)
  c.lineTo(x+w,y+h-r);c.arcTo(x+w,y+h,x+w-r,y+h,r)
  c.lineTo(x+r,y+h);c.arcTo(x,y+h,x,y+h-r,r)
  c.lineTo(x,y+r);c.arcTo(x,y,x+r,y,r);c.closePath()
 }
 function box(x,y,w,h,r,f,s=ink,l=0){path(x,y,w,h,r);if(f)fill(f);line(s,l)}
 function dot(x,y,r,f,s=ink,l=0){c.beginPath();c.arc(x,y,r,0,2*pi);fill(f);line(s,l)}
 function poly(pts,f,s=ink,l=0,close=true){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  if(close)c.closePath()
  if(f)fill(f);line(s,l)
 }
 function pen(pts,s,w=2){poly(pts,null,s,w,false)}
 function go(x,y,s=1,r=0){c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1)c.scale(s,s)}
 function end(){c.restore()}
 function grad(x,y,a,b,p,q){const f=c.createLinearGradient(x,y,a,b);f.addColorStop(0,p);f.addColorStop(1,q);return f}
 function txt(t,x,y,size,f=white,align='center',weight=800,max=500,ol=0,s=ink){
  c.fillStyle=f;c.textAlign=align;c.textBaseline='middle'
  const digits=/^[\d +.,/×−-]+$/.test(String(t))
  c.font=(weight>=700?'bold ':'')+size+'px '+(digits?'"Arial Black", "Helvetica Neue", ':'')+'"PingFang SC","Microsoft YaHei",Arial,sans-serif'
  let w=c.measureText(String(t)).width, k=Math.min(1,max/Math.max(w,1))
  c.save();c.translate(x,y+size*.035);if(k<1)c.scale(k,1)
  if(ol){c.lineWidth=ol;c.strokeStyle=s;c.strokeText(String(t),0,0)}
  c.fillText(String(t),0,0);c.restore()
 }
 function hit(id,x,y,w,h){buttons.push({id,x,y,w,h})}
 function star(x,y,r,f,n=4,inner=.37,angle=0,edge=0){
  const a=[]
  for(let i=0;i<n*2;i++){
   const t=i*pi/n-pi*.5+angle,R=i%2?inner*r:r
   a.push(x+Math.cos(t)*R,y+Math.sin(t)*R)
  }
  poly(a,f,ink,edge)
 }
 function suit(i,x,y,s,f=color[i],border=0){
  go(x,y,s/24)
  if(i===0){
   c.beginPath();c.moveTo(0,11);c.bezierCurveTo(-20,-1,-10,-17,0,-7);c.bezierCurveTo(10,-17,20,-1,0,11);fill(f);line(ink,border)
  }else if(i===1)poly([-2,-12,10,-12,2,-2,10,-2,-6,13,-3,3,-10,3],f,ink,border)
  else if(i===2)star(0,0,12.5,f,5,.54,-.1,border)
  else{
   if(border){dot(-4,6,6.6,ink);poly([-1,6,-1,-11,10,-13,10,-5,3,-3,3,6],ink,ink,border)}
   dot(-4,6,6,f);poly([-1,6,-1,-10,10,-12,10,-5,3,-3,3,6],f)
  }
  end()
 }
 function coin(x,y,r){
  dot(x,y+r*.18,r,'#c97a12');dot(x,y,r,'#ffc928',ink,1.3)
  star(x,y,r*.56,'#fff6b8',4,.42,.2)
 }
 function flame(x,y,s){
  go(x,y,s);c.beginPath();c.moveTo(1,13);c.bezierCurveTo(-13,13,-12,0,-5,-5)
  c.lineTo(-5,0);c.bezierCurveTo(1,-4,1,-11,-1,-15)
  c.bezierCurveTo(6,-10,7,-6,7,-2);c.lineTo(10,-5);c.bezierCurveTo(15,4,9,13,1,13);fill('#ff5447')
  c.beginPath();c.moveTo(1,13);c.bezierCurveTo(-6,13,-4,6,2,1);c.bezierCurveTo(2,5,12,10,1,13);fill(yellow);end()
 }
 const crop=[[24,38,329,319],[375,36,337,321],[728,39,340,317],[1083,38,335,324],[12,392,346,315],[381,390,328,321],[728,373,339,338],[1080,388,342,324],[20,729,339,340],[369,717,343,352],[729,752,335,326],[1075,736,360,334]]
 function cat(i,x,y,w,h=w){
  const a=crop[i],q=Math.min(w/a[2],h/a[3])
  const dw=a[2]*q,dh=a[3]*q
  c.drawImage(art.cats,a[0],a[1],a[2],a[3],x-dw/2,y-dh/2,dw,dh)
 }
 function avatar(i,x,y,r,w,h=w,stroke=ink,edge=0){
  dot(x,y,r,white)
  c.save();c.beginPath();c.arc(x,y,r,0,2*pi);c.clip()
  cat(i,x,y,w,h)
  end()
  if(edge){c.beginPath();c.arc(x,y,r,0,2*pi);line(stroke,edge)}
 }
 function icon(id,x,y,f=white,scale=1){
  go(x,y,scale)
  if(id==='pause'){box(-7,-9,5,18,2,f);box(2,-9,5,18,2,f)}
  if(id==='sound'){
   poly([-11,-4,-7,-4,-1,-9,-1,9,-7,4,-11,4],f)
   if(ui.pref.mute){pen([4,-4,11,4],f,2.4);pen([4,4,11,-4],f,2.4)}
   else for(const r of [5,10]){c.beginPath();c.arc(0,0,r,-.81,.81);line(f,2.2)}
  }
  if(id==='book'){
   for(const sign of [1,-1])poly([sign*1,9,sign*6,7,sign*11,7,sign*11,-8,sign*6,-8,sign*1,-6],null,f,2)
  }
  if(id==='wand'){
   pen([-9,9,2,-2],f,4.6);star(4,-5,7,f);star(-6,-7,3,f);star(8,4,3.7,f)
  }
  if(id==='close'){pen([-6,-6,6,6],f,2.7);pen([-6,6,6,-6],f,2.7)}
  if(id==='next')pen([-3,-5,2,0,-3,5],f,2)
  if(id==='swap'){
   for(let k=0;k<2;k++){c.rotate(pi);pen([-10,-2,-10,-5,9,-5],f,2.5);poly([11,-5,5,-10,5,0],f)}
  }
  if(id==='go'){poly([-8,-10,11,0,-8,10,-5,0],f)}
  if(id==='check')pen([-6,0,-1,5,7,-5],f,3)
  end()
 }
 function disc(x,y,r,angle,gold=ui.pref.goldDisc){
  const face=gold?'#ffcb36':ink
  go(x,y,r/20,angle);dot(0,0,19.5,face,gold?ink:white,2)
  for(let i=10;i<18;i+=3){dot(0,0,i,face,gold?'#dc7818':'#6154a3',.8)}
  for(let i=0;i<2;i++){c.rotate(pi);poly([-17,-4,-11,-14,-5,-7,-8,-2],gold?'#fffabc':'#dce9ff')}
  dot(0,0,8,pink,ink,1.5);dot(0,0,3,yellow,ink,1.2);end()
 }
 function bubble(id,x,y,iconId=id){
  const down=ui.down===id
  dot(x,y+2,18,ink);dot(x,y+(down?2:0),17,down?'#7657bf':'#332865','#7666ab',1.4)
  icon(iconId,x,y+(down?2:0),white,.88);hit(id,x-20,y-21,40,42)
 }
 function button(id,x,y,w,h,label,f=yellow,style={}){
  const off=style.off,dy=ui.down===id&&!off?4:0
  const shade=f===yellow?'#ec8b21':f===sky?'#278ac9':f===pink?'#b62662':'#4a3e84'
  const fc=off?'#aca4d5':style.dark?white:ink
  box(x,y+5,w,h,15,off?'#282148':shade,ink,2.5)
  box(x,y+dy,w,h,15,off?'#423864':f,ink,2.5)
  if(!off){pen([x+13,y+dy+3,x+w-13,y+dy+3],'rgba(255,255,255,.45)',1.7)}
  const cx=x+w/2,cy=y+h/2+dy
  if(style.icon)icon(style.icon,cx-44,cy,fc,.93)
  txt(label,cx+(style.icon? -3:0),cy,style.size||18,fc,'center',900,w-22)
  if(style.num!==undefined){
   dot(cx+43,cy,13,off?'#31294f':ink)
   txt(style.num,cx+43,cy,16,off?lilac:f)
  }
  hit(id,x,y,w,h+6)
 }
 function backdrop(){
  c.fillStyle=grad(0,-100,260,740,'#281758','#15122e');c.fillRect(-320,-450,1050,1750)
  c.save();c.globalAlpha=.085
  for(let i=-5;i<11;i++)poly([i*90-150,-140,i*90-116,-140,i*90-500,930,i*90-534,930],'#8669f7')
  c.restore()
  for(let i=0;i<16;i++){
   const x=(i*241+70)%398,y=(i*91+18)%760
   star(x,y,3+i%6,'#5a478c',4,.31,.2)
  }
 }
 function header(){
  go(99,29)
  disc(-61,0,20,T*.0008);star(-79,-14,8,yellow,4,.42,.3,1.5)
  for(let k=0;k<3;k++){
   for(let j=0;j<4;j++){
    const x=-31+j*30,y=k===0?4:0
    txt('喵牌派对'[j],x,y,31,k===0?'#ed4380':j<2?white:yellow,'center',900,31,k===0?6:k===1?5:1,k===2?(j<2?white:yellow):ink)
   }
  }
  star(80,-10,10,sky,4,.44,.22,2);star(88,4,5,pink)
  end()
  bubble('sound',266,29);bubble('book',310,29);bubble('pause',354,29)
 }
 function stage(){
  const name=rules.SHOWS[g.stage][0],goal=M.goal(g)
  const fx=ui.fx,sc=fx&&fx.kind==='play'&&g!==fx.before?fx.m.value:0
  const shown=fx?g.score-sc*(1-clamp((frame-.17)/.52)):g.score
  box(14,60,362,210,19,ink,ink,3)
  box(14,57,362,209,18,'#241c4b','#7562ac',1.6)
  c.save();path(15,58,360,206,17);c.clip()
  landscape(15,58,360,139)
  for(let k=0;k<8;k++){
   const a=Math.pow(Math.max(0,Math.sin(T*.004+k*8)),4)
   star([96,286,178,154,306,228,46,352][k],[102,76,91,138,120,88,157,130][k],a*(k===2?9:5),white)
  }
  for(const x of [23,330]){
   for(let j=0;j<9;j++){
    let h=3+Math.abs(Math.sin(T*.005+j*9+x))*(j%2?9:15)
    box(x+j*4,193-h,2.7,h,1,j%3?sky:yellow)
   }
  }
  end()
  go(67,81);box(-44,-13,88,27,7,ink)
  box(-45,-16,88,27,7,yellow,ink,2)
  txt('第 '+(g.stage+1)+' / 6 场',-1,-2,14,ink)
  end()
  let px=117
  if(g.level){
   box(px+1,68,56,24,7,ink);box(px,65,56,24,7,pink,ink,2)
   txt('安可 '+g.level,px+28,77,13,white,'center',900,48)
   px+=63
  }
  box(px+1,68,56,24,7,ink);box(px,65,56,24,7,'#2b1f55','#ffc928',1.6)
  coin(px+14,77,7.5)
  txt(String(g.coins||0),px+37,77,14,yellow,'center',900,30)
  if(g.stage===3&&g.last){
   box(250,66,116,28,9,ink,'#bb91ef',1.5)
   txt('上手 · '+g.last.name,308,80,14,white,'center',800,105)
  }
  pen([15,197,375,197],ink,3)
  const v=String(fmt(shown)),s=v.length>=5?24:27
  flame(36,220,.79)
  txt('热度',54,220,14,white,'left')
  txt(v,91,219,s,yellow,'left',900,82)
  const w=Math.min(82,c.measureText(v).width)
  txt('/ '+fmt(goal),96+w,221,15,lilac,'left',800,68)
  const x=358
  txt(name,x-10,220,14,white,'right')
  icon('next',x,220,lilac,.85)
  box(29,240,332,12,6,'#0d0a21','#524477',1)
  let ww=Math.max(5,330*clamp(shown/goal))
  c.save();path(30,241,ww,10,5);c.clip()
  c.fillStyle=grad(30,240,330,240,'#ff356b','#ffc626');c.fillRect(30,241,331,10)
  for(let i=26;i<365;i+=14)pen([i,253,i+8,238],'rgba(255,255,255,.23)',4)
  end()
  hit('stage',14,57,362,207)
 }
 function band(m){
  const mask=m?m.mask:g.mask
  const up=m&&m.boom
  box(14,278,245,48,14,up?'#4c285d':'#251d4a',up?pink:'#51427e',1.4)
  txt('合拍',26,302,14,white,'left')
  for(let i=0;i<4;i++){
   const x=76+i*33,on=mask&(1<<i),pending=on&&!(g.mask&(1<<i))
   box(x-14,288,28,28,8,on?color[i]:'#130e31',pending?white:on?color[i]:'#544477',pending?1.7:1)
   suit(i,x,302,19,on?white:color[i])
   if(on)star(x+11,290,4.6,white)
  }
  txt((m&&m.assisted?'莓莓':m&&m.relay?'接力':up?'合拍':'集齐')+' ×'+(g.stage===5?3:2),222,302,13,yellow,'center',800,57)
  hit('band',14,278,245,48)
  box(268,278,108,48,14,ui.down==='team'?'#6f4eb6':'#39286b','#8063ae',1.4)
  avatar(g.team.length?g.team[g.team.length-1]:2,292,302,15,23,23,ink,1.3)
  txt('助演 '+g.team.length,334,302,14,white)
  icon('next',364,302,lilac,.8);hit('team',268,278,108,48)
 }
 function strip(){
  box(18,347,13,16,2,lilac);box(22,344,13,16,2,'#766acf',ink,1)
  star(28,352,4,white)
  txt('手牌',45,353,16,white,'left')
  txt('余牌 '+g.deck.length,87,354,13,lilac,'left',500)
  icon('next',147,354,lilac,.72)
  hit('pack',14,332,159,42)
  box(220,338,156,30,10,'#110e2b','#4d406d',1)
  for(let k=0;k<2;k++){
   const on=Number(g.bySuit)===k,x=222+k*76
   if(on)box(x,340,76,26,8,'#674ec2')
   txt(k?'按花色':'按点数',x+38,353,13,on?white:lilac)
   hit('sort'+k,x,334,76,39)
  }
 }
 function card(card,x,y,sel,w=82,h=103){
  const suitId=M.suit(card),r=M.rank(card),f=color[suitId]
  go(x,y)
  box(-w/2,-h/2+4,w,h,12,ink,ink,3)
  if(sel)box(-w/2-3,-h/2-3,w+6,h+7,14,yellow,ink,1.7)
  box(-w/2,-h/2,w,h,11,sel?yellow:f,ink,2.2)
  box(-w/2+2.6,-h/2+2.6,w-5.2,h-7.4,9,'#ffffff')
  txt(r,-34,-30,r===10?31:35,tone[suitId],'left',900,38,.75,tone[suitId])
  suit(suitId,23,-30,25,f,1.4)
  cat(suitId+(r>=8?0:r>=5?4:8),0,16.7,60,57)
  star(-31,6,4.1,f);star(32,26,3.6,f,4,.33,.14)
  star(33,16,2.1,ink)
  if(sel){
   dot(33,-44,11,yellow,ink,2)
   icon('check',33,-44,ink,.81)
  }
  end()
 }
 function hand(lesson){
  for(let i=0;i<8;i++){
   const k=g.hand[i],sel=g.selected.includes(k)
   if(ui.fx&&ui.fx.before===g&&sel)continue
   const x=57+(i%4)*92,y=435+Math.floor(i/4)*116
   let y0=y-(sel?9:0)
   const moving=g===ui.g&&ui.newCards.includes(k)
   const target=lesson&&lesson.targets.includes(k)
   if(target&&!sel&&!ui.fx)box(x-44,y0-54,88,111,14,null,yellow,2.7+.9*Math.sin(T*.007))
   const p=clamp((T-ui.dealAt-(i%4)*28)/275)
   if(moving&&p<1){
    c.save();c.globalAlpha=p
    y0+=35*(1-p)*(1-p)
    go(x,y0,.85+.15*p,-.18*(1-p));card(k,0,0,sel);end();end()
   }else card(k,x,y0,sel)
   if(lesson&&!target)box(x-43,y0-53,86,111,12,'rgba(17,10,46,.64)')
   hit('card'+k,x-45,y0-54,90,110)
  }
 }
 function preview(m){
  const penalty=m&&m.details.find(([name])=>name==='重复牌型')
  box(14,616,362,59,15,penalty?'#53253e':m&&m.boom?'#482650':'#281e50',penalty?'#ff906b':m&&m.boom?'#fe6197':'#55447d',1.5)
  if(!m){
   txt(g.tutorial&&!g.turns&&g.swaps===3?'找出 5 到 9 的四色顺子':'选 1–5 张，凑出高分牌型',28,636,15,white,'left',800,230)
   txt(g.stage?M.showNote(g):'可滑动选牌，集齐四色分数翻倍',28,657,12.5,lilac,'left',500,226)
  }else{
   txt(m.name,27,634,18,white,'left')
   if(penalty||m.boom){
    const x=m.name.length>2?88:70
    box(x,624,62,20,6,penalty?'#ff966c':pink)
    txt(penalty?'重复 '+penalty[2]:(m.assisted?'莓莓':m.relay?'接力':'合拍')+' ×'+m.factor,x+31,634,12,penalty?ink:white)
   }
   // Independent columns. The equation ends at 152, the total begins at 162 or later.
   txt('+'+fmt(m.value),264,644,25,yellow,'right',900,102)
   txt(m.chips+' 点 × '+m.mult+' 倍率'+(m.boom?' × '+m.factor:''),27,657,13,penalty?'#ffbf98':sky,'left',800,125)
   hit('math',14,616,251,59)
  }
  const clear=!!m
  const bg=clear?'#514574':g.hint?'#60419f':'#3a315f'
  box(277,625,90,41,12,bg,clear?'#746998':g.hint?'#af8ffa':'#635586',1)
  const fg=clear?white:g.hint?yellow:lilac
  icon(clear?'close':'wand',296,645,fg,.84)
  txt(clear?'撤选':g.hint?'提示 1':'已用完',331,645,14,fg)
  hit(clear?'clear':'hint',271,616,105,59)
  button('swap',15,688,151,51,'换牌',sky,{icon:'swap',num:g.swaps,off:!m||g.swaps===0,size:20})
  button('play',176,688,199,51,'出牌',yellow,{icon:'go',num:g.plays,off:!m,size:21})
 }
 function panel(title,h,close=true){
  c.fillStyle='rgba(10,6,31,.82)';c.fillRect(-320,-500,1050,1800)
  const y=(760-h)/2
  hit(close?'dismiss':'veil',-300,-400,1000,1600)
  hit('inside',19,y,352,h)
  box(19,y+6,352,h,23,'#160f36',ink,3)
  box(19,y,352,h,23,grad(0,y,340,y+h,'#392966','#201942'),'#8c70c7',2)
  star(46,y+27,10,yellow,4,.39,.14)
  txt(title,64,y+30,21,white,'left',900,241)
  if(close)bubble('close',341,y+30)
  return y
 }
 function help(){
  const y=panel('玩法和牌型',631)
  txt('每场用有限的出牌次数，凑够目标热度。',40,y+71,14,white,'left',600,310)
  txt('每次选 1–5 张，仅命中牌型的牌计入点数。',40,y+94,14,white,'left',600,310)
  box(37,y+116,316,43,10,'#181537')
  txt('（牌型底分 + 命中牌点数） × 倍率 = 热度',195,y+137,15,yellow,'center',800,294)
  txt('牌型',43,y+185,13,lilac,'left');txt('底分 × 倍率',153,y+185,13,lilac)
  txt('怎样凑牌',216,y+185,13,lilac,'left')
  for(let i=0;i<9;i++){
   const [name,base,mult,desc]=rules.TYPES[i],cy=y+214+i*31
   if(!(i%2))box(36,cy-15,318,30,6,'#ffffff0c')
   txt(name,43,cy,15,M.highHand(i)?yellow:white,'left')
   txt(base+' × '+mult,154,cy,15,sky)
   txt(desc,216,cy,13,white,'left',500,135)
  }
  txt('集齐四色翻倍，终场翻三倍。换牌不点亮花色。',39,y+501,13,white,'left',600,314)
  if(rules.version===2)txt('第 2 场起，借前手花色集齐四色，倍率再加 3。',39,y+523,13,sky,'left',600,314)
  else txt('可以分几手点亮。点预计热度看明细。',39,y+523,13,lilac,'left',500,312)
  coin(46,y+546,7)
  txt('过关时剩余的出牌和换牌换成应援币，招募时使用。',59,y+546,13,yellow,'left',600,294)
  button('close',38,y+573,314,39,ui.home?'返回首页':ui.practice?'回到教学':'回到牌桌',yellow,{size:16})
 }
 function gift(){
  const y=panel('首页侧边栏奖励',356)
  const got=ui.pref.goldDisc,ready=ui.sidebar.returned
  box(37,y+59,316,86,14,'#181136','#6a4b92',1.3)
  disc(94,y+102,33,-.3,true)
  star(65,y+79,9,white);star(125,y+116,7,yellow)
  txt(got?'金唱片已装备':'金唱片外观',150,y+87,21,yellow,'left')
  txt('首页与牌桌永久生效',150,y+116,14,lilac,'left',600)
  const steps=got?['唱片已经换上金色外观。','本机存档会保留这份奖励。']:
   ready?['已从首页侧边栏进入。','点下方按钮领取并自动装备。']:
   ['打开首页侧边栏','点「喵牌派对」回到游戏','在这里领取金唱片']
  steps.forEach((s,i)=>{
   const cy=y+176+i*32+(steps.length===2?13:0)
   if(steps.length===3){
    dot(64,cy,11,sky);txt(i+1,64,cy,14,ink)
    txt(s,88,cy,16,white,'left',700,250)
   }else txt(s,195,cy,16,white)
  })
  button('redeem',37,y+275,316,48,got?'返回首页':ready?'领取金唱片':'去首页侧边栏')
 }
 function shop(id,x,y,label,cost,state){
  const off=state!=='ok',dy=ui.down===id&&!off?3:0
  box(x,y+4,153,38,12,off?'#282148':'#278ac9',ink,2.2)
  box(x,y+dy,153,38,12,off?'#423864':sky,ink,2.2)
  txt(label,x+13,y+19+dy,15,off?'#aca4d5':ink,'left',900,92)
  if(state==='done')icon('check',x+131,y+19+dy,lilac,.8)
  else{
   coin(x+118,y+19+dy,8)
   txt(String(cost),x+137,y+19+dy,15,off?lilac:ink,'center',900,22)
  }
  hit(id,x,y,153,44)
 }
 function offer(){
  if(ui.practice)return rehearsalOffer()
  const y=panel('演出成功',620,false)
  txt('+'+fmt(g.score)+' 热度',340,y+31,16,yellow,'right',800,137)
  // What the clear was worth, then what can be spent.
  box(36,y+54,318,48,12,'#181336','#5f4d96',1.2)
  if(g.payout){
   const [plays,swaps,over]=g.payout,earned=M.PAY.play*plays+M.PAY.swap*swaps+over
   txt('结余应援币  +'+earned,50,y+69,15,white,'left',900,170)
   const parts=['剩 '+plays+' 次出牌 +'+M.PAY.play*plays,'剩 '+swaps+' 次换牌 +'+M.PAY.swap*swaps]
   if(over)parts.push('爆场 +'+over)
   txt(parts.join('  ·  '),50,y+89,12,lilac,'left',600,228)
  }else{
   txt('旧存档续玩',50,y+69,15,white,'left')
   txt(g.stage===4?'下次巡演开始结算应援币':'从下一场过关开始结算应援币',50,y+89,12,lilac,'left',600,228)
  }
  coin(301,y+78,11)
  txt(String(g.coins),330,y+78,20,yellow,'center',900,40)
  txt('挑一只助演猫',195,y+126,22,white)
  candidates(y+186,84)
  const cost=M.rerollCost(g)
  shop('reroll',37,y+404,'换一批候选',cost,g.coins>=cost?'ok':'off')
  shop('boost',200,y+404,'下场换牌 +1',M.SWAP_COST,g.extra?'done':g.coins>=M.SWAP_COST?'ok':'off')
  txt('下一场  ·  '+rules.SHOWS[g.stage+1][0]+'   /   '+fmt(M.goal(g,g.stage+1))+' 热度',195,y+464,14,white)
  txt(M.showNote(g,g.stage+1),195,y+486,13,sky)
  button('hire',37,y+504,316,46,ui.offer===null?'先选一位助演':'带上'+rules.CATS[ui.offer][0]+'，继续',yellow,{off:ui.offer===null})
  button('home',115,y+566,160,40,'保存并回首页','#513e86',{dark:true,size:15})
 }
 // The rehearsal keeps its original layout and has no shop.
 function rehearsalOffer(){
  const y=panel('第 4 步 · 招募助演',533,false)
  txt('+'+fmt(g.score)+' 热度',340,y+31,16,yellow,'right',800,137)
  txt('挑一只助演猫',195,y+85,26,white)
  txt('每次过关都能三选一，助演效果可以叠加',195,y+114,14,lilac,'center',500)
  candidates(y+177,88)
  txt('先选喜欢的助演，再点下方按钮确认',195,y+419,14,white)
  txt('练习阵容不会影响正式巡演',195,y+442,13,sky)
  button('hire',37,y+465,316,46,ui.offer===null?'先选一位助演':'招募'+rules.CATS[ui.offer][0]+'，完成教学',yellow,{off:ui.offer===null})
  button('home',115,y+551,160,40,'退出教学','#513e86',{dark:true,size:15})
 }
 function candidates(top,gap){
  for(let i=0;i<3;i++){
   const k=g.offers[i],sel=ui.offer===k,cy=top+i*gap
   box(36,cy-37,318,78,15,ink)
   box(36,cy-39,318,76,15,sel?'#fff2a1':white,sel?yellow:ink,2.2)
   box(45,cy-32,65,63,11,'white',color[k%4],2)
   cat(k,77,cy,60,59)
   txt(rules.CATS[k][0],122,cy-13,18,ink,'left')
   txt(rules.CATS[k][1],122,cy+12,14,'#534176','left',700,189)
   dot(329,cy,11,sel?yellow:'white',sel?ink:'#bdb5cb',2)
   if(sel)icon('check',329,cy,ink,.88)
   hit('pick'+k,36,cy-41,318,82)
  }
 }
 function crew(){
  const y=panel('我的助演  '+g.team.length+' / 5',488)
  txt('每次过关招募一位，所有效果都能叠加。',40,y+74,14,white,'left',500)
  if(!g.team.length){
   for(let j=0;j<3;j++){
    const x=195+(j-1)*103
    go(x,y+216)
    box(-47,-60,94,120,13,white,ink,3)
    cat([5,6,8][j],0,-11,83,81)
    txt(rules.CATS[[5,6,8][j]][0],0,41,14,ink)
    end()
   }
   txt('通过第一场，就能三选一',195,y+335,18,yellow)
  }
  g.team.forEach((i,j)=>{
   const cy=y+125+j*64
   box(37,cy-28,316,57,10,'#181136')
   avatar(i,68,cy,22,36,34)
   txt(rules.CATS[i][0],98,cy,15,yellow,'left')
   txt(rules.CATS[i][1],341,cy,13,white,'right',600,183)
  })
  button('close',38,y+421,314,46,'回到牌桌')
 }
 function info(){
  const y=panel('第 '+(g.stage+1)+' 场  ·  '+rules.SHOWS[g.stage][0],468)
  txt(M.showNote(g),195,y+77,17,yellow)
  const p=frame>=0&&ui.fx?null:M.evaluate(g)
  for(let i=0;i<4;i++){
   const x=81+i*76,on=g.mask&(1<<i),soon=p&&p.mask&(1<<i)
   box(x-33,y+109,66,74,14,on?color[i]:'#161232',soon?color[i]:'#55447a',1.5)
   suit(i,x,y+132,28,on?white:color[i])
   txt(on?'已点亮':soon?'待点亮':M.SUITS[i],x,y+166,12,on?ink:soon?yellow:white)
  }
  txt('合拍  ×'+(g.stage===5?3:2),195,y+219,22,sky)
  txt(g.version===2&&g.stage>0?'借用前手的花色补齐四色，接力加 3 倍率。':'出过的花色会亮起，可以跨手累积。',195,y+255,15)
  txt('集齐四色时，整手热度翻'+(g.stage===5?'三':'两')+'倍，随后重置。',195,y+283,14.5)
  if(g.version===2&&g.team.includes(8))txt('莓莓在场，出 1–3 张时集齐三色也算合拍。',195,y+306,13,sky)
  txt('本场还可出牌 '+g.plays+' 次，换牌 '+g.swaps+' 次。',195,y+331,14,lilac)
  if(g.stage===5){
   txt('最后一场，通关后结束巡演。',195,y+365,14,yellow)
  }else{
   coin(70,y+361,7)
   txt('过关时每剩 1 次出牌 +'+M.PAY.play+' 币，换牌 +'+M.PAY.swap+' 币',204,y+361,13,yellow,'center',700,262)
   txt('热度达到目标 1.5 倍，再加 '+M.PAY.over+' 币',195,y+382,13,yellow,'center',700,300)
  }
  button('close',38,y+402,314,47,'知道了')
 }
 function pack(){
  const y=panel('剩余牌组  ·  '+g.deck.length+' 张',423)
  txt(g.deck.length<5?'余牌不够时，洗回之前用过的牌。':'每种花色各有 1 到 10，每场重新洗牌。',195,y+77,14,lilac)
  for(let i=0;i<4;i++){
   const yy=y+128+i*46
   suit(i,49,yy,22)
   for(let j=0;j<10;j++){
    const x=81+j*28.6,id=10*i+j,available=g.deck.includes(id),inHand=g.hand.includes(id)
    box(x-12.5,yy-17,25,34,5,available?white:inHand?sky:'#171232')
    txt(j+1,x,yy,14,available?ink:inHand?ink:'#736892')
   }
  }
  ;[[white,'可抽取'],[sky,'在手中'],['#171232','已用掉']].forEach(([f,title],i)=>{
    box(53+i*100,y+307,13,15,3,f);txt(title,73+i*100,y+315,13,white,'left')
  })
  button('close',38,y+354,314,46,'继续选牌')
 }
 function math(){
  const m=M.evaluate(g)
  if(!m)return
  const y=panel('预计热度',329+m.details.length*36)
  const row=(i,title,value,f=white)=>{
   txt(title,42,y+83+36*i,15,white,'left')
   txt(value,346,y+83+36*i,16,f,'right')
  }
  row(0,m.name+'底分',m.base+' 点  ×  '+m.normal+' 倍率',sky)
  row(1,'命中牌点数','+'+m.sum+' 点',yellow)
  m.details.forEach(([who,a,b],i)=>row(i+2,who,a?'+'+a+' 点':(b>0?'+':'')+b+' 倍率',b?pink:yellow))
  const yy=y+151+36*m.details.length
  pen([43,yy,348,yy],'#604f8c',1)
  txt(m.chips+' × '+m.mult+(m.boom?' × '+m.factor+(m.assisted?' 莓莓合拍':' 合拍'):''),195,yy+28,17,white)
  txt('+'+fmt(m.value),195,yy+70,36,yellow)
  button('close',38,yy+110,314,46,'继续选牌')
 }
 function menu(){
  const y=panel('演出暂停',435)
  const on=!ui.pref.noBuzz
  box(218,y+13,91,33,16,ink,on?sky:lilac,1.3)
  txt('震动',245,y+30,14,on?sky:lilac)
  box(268,y+20,33,19,10,on?sky:'#635586')
  dot(on?291:278,y+29.5,7,on?ink:white)
  hit('haptics',213,y+7,100,46)
  txt((g.day?'每日同局  ·  '+g.day:'自由演出  ·  第 '+(g.stage+1)+' 场')+(g.level?'  ·  安可 '+g.level:''),195,y+78,17,yellow,'center',800,310)
  txt('最高单手 '+fmt(ui.pref.high)+'   通关 '+ui.pref.wins+' 次   应援币 '+(g.coins||0),195,y+108,14,lilac,'center',800,310)
  button('close',38,y+144,314,46,'继续游戏')
  button('daily',38,y+207,314,46,'每日同局',sky)
  button('restart',38,y+270,314,46,'重新开局','#65549f',{dark:true})
  button('home',38,y+333,314,46,'保存并回首页','#513e86',{dark:true})
  txt(ui.pref.daily===ui.today?'今日最佳总热度  '+fmt(ui.pref.dailyHigh):'每天一副新牌，挑战每日同局',195,y+408,13,lilac)
 }
 function confirm(){
  const daily=ui.page==='checkDaily',y=panel(daily?'开始每日同局？':'重新开局？',251)
  txt('现在的进度会被替换，历史纪录会保留。',195,y+85,14,white)
  txt(daily?'同一天的开局和牌序相同。':'新的演出将从第一场开始。',195,y+120,14,lilac)
  button('cancel',38,y+176,141,48,'返回','#625593',{dark:true})
  button(daily?'startDay':'new',190,y+176,162,48,'确定',yellow)
 }
 function result(){
  const win=g.phase==='won',lv=g.level||0,next=win&&lv<M.ENCORE.length-1
  const y=panel((win?'六场全通关':'演出结束')+(lv?'  ·  安可 '+lv:''),512,false)
  box(37,y+58,316,136,14,white,ink,2.5)
  c.save();path(39,y+60,312,132,12);c.clip()
  landscape(22,y+58,351,136)
  c.fillStyle=grad(0,y+88,0,y+189,'rgba(12,6,28,0)','rgba(12,6,28,.92)');c.fillRect(37,y+58,316,136)
  txt(win?'全场炸翻！':'第 '+(g.stage+1)+' 场  ·  '+rules.SHOWS[g.stage][0],195,y+163,24,yellow,'center',900,282,4)
  end()
  txt(win?'六场累计热度':'距离目标还差 '+fmt(M.goal(g)-g.score)+' 热度',195,y+224,16,white)
  txt(fmt(g.points),195,y+267,39,yellow)
  if(!win)txt('累计热度',195,y+298,12,lilac)
  txt('最高单手  '+fmt(g.highest)+'   /   合拍  '+g.combos+' 次',195,y+334,15,sky)
  if(next){
   // A win unlocks the next encore level, which becomes the main way forward.
   txt('已解锁安可 '+(lv+1)+'  ·  '+M.encoreNote(lv+1),195,y+363,14,yellow,'center',800,310)
   button('encore',37,y+393,316,44,'挑战安可 '+(lv+1),yellow)
   button('retry',37,y+452,100,40,'再战同一局','#634da5',{dark:true,size:14})
   button('new',145,y+452,100,40,'换一副牌','#634da5',{dark:true,size:14})
   button('home',253,y+452,100,40,'返回首页',sky,{size:14})
   return
  }
  txt(g.day?'每日同局  '+g.day:'历史最高单手  '+fmt(ui.pref.high),195,y+363,14,lilac)
  button('retry',37,y+393,316,44,'再战同一局',yellow)
  button('new',37,y+452,152,40,'换一副牌','#634da5',{dark:true,size:16})
  button('home',201,y+452,152,40,'返回首页',sky,{size:16})
 }
 // Scores resolve immediately in the rules. This independent animation can be skipped safely.
 const ease=t=>1-Math.pow(1-clamp(t),3)
 const bloom=t=>{const p=clamp(t)-1;return 1+2.6*p*p*p+1.6*p*p}
 function landscape(x,y,w,h){
  if(g.stage<2)c.drawImage(art.roof,x,y,w,h)
  else c.drawImage(art.encore,1,g.stage<4?2:551,1427,546,x,y,w,h)
 }
 function beam(x,y,angle,len,width,tint){
  go(x,y,1,angle)
  const f=grad(0,0,0,len,tint,'rgba(71,69,197,0)')
  poly([-3,0,3,0,width,len,-width,len],f)
  dot(0,0,5,white);end()
 }
 function flyingCard(id,index,n,fx,t,kick){
  const slot=fx.before.hand.indexOf(id),startX=57+slot%4*92,startY=426+Math.floor(slot/4)*116
  const u=index-(n-1)/2,ratio=clamp((t-50-index*39)/325)
  // The arc belongs to the flight. At rest all cards share a baseline and clear their neighbours.
  const p=ease(ratio),dx=n===5?75:n===4?88:103
  const flight=ratio===1?0:Math.sin(ratio*pi)
  const x=startX+(195+u*dx-startX)*p
  const beat=fx.beats.find(b=>b.kind==='card'&&b.index===index)
  const dt=beat?t-beat.time:-1
  const wave=t-fx.drop-index*43
  const lift=dt>=0&&dt<303?Math.sin(pi*dt/303):beat&&wave>0&&wave<266?.55*Math.sin(pi*wave/266):0
  const y=startY+(293-startY)*p-49*flight-22*lift-kick*4*p
  const rot=.38*flight*(u<=0?-1:1)
  const target=n===5?.78:n===4?.92:1.07
  const s=1+(target-1)*p+.13*flight+kick*.018*p+.047*lift
  const f=color[M.suit(id)]
  if(ratio>.02&&ratio<1){
   go(x,y,s,rot)
   const streak=grad(0,0,0,150,f,'rgba(12,14,44,0)')
   poly([-38,0,38,0,22,145,-22,145],streak)
   end()
  }
  go(x,y,s,rot)
  if(p>.89){
   if(lift>0){
    c.save();c.globalAlpha*=Math.min(1,lift*3)
    box(-48,-59,96,122,16,yellow,white,2)
    const light=grad(0,-160,0,-40,'rgba(255,244,152,0)','#fff5a6')
    poly([-42,-49,-68,-155,68,-155,42,-49],light)
    end()
   }
   box(-44,-55,88,114,15,f,dt>=0?yellow:white,dt>=0?3:1.6)
   if(beat&&kick>.05)star(37,-49,12*kick,yellow,4,.37,0,1)
  }
  card(id,0,0,false)
  if(dt<0&&t>520){
   c.globalAlpha*=clamp((t-520)/120)
   box(-41,-51,82,103,11,'#160d3a66')
  }else if(dt>=0&&dt<242){
   c.save();path(-40,-51,80,102,10);c.clip()
   const a=170*dt/242-92
   poly([a,-54,a+22,-54,a-15,54,a-37,54],'#ffffff88')
   end()
  }
  end()
  if(dt>=0&&dt<315)cardHit(x,y,dt,f,M.rank(id))
 }
 // A point flies from each card into the blue register. The label stays over its source.
 function cardHit(x,y,dt,f,rank){
  const p=clamp(dt/315),pop=Math.sin(pi*clamp(dt/265))
  if(p>=1)return
  go(x,y)
  c.globalAlpha*=1-clamp((p-.73)/.27)
  for(let j=0;j<10;j++){
   const a=pi*2*j/10+.3,r=36+ease(p)*(22+j%3*8)
   star(Math.cos(a)*r,Math.sin(a)*r,2+pop*5,j%2?yellow:white,4,.31,p+j,1)
  }
  const u=Math.max(.01,bloom((dt+20)/135))
  go(0,-73-ease(p)*16,u)
  txt('+'+rank,0,3,32,f,'center',900,58,7)
  txt('+'+rank,0,0,32,white,'center',900,58,3,ink)
  end();end()
  for(let j=4;j>=0;j--){
   const t=clamp((dt-14*j)/218)
   if(t<=0||t>=1)continue
   const px=x+(110-x)*t,py=y+38+(449-y-38)*t*t
   star(px,py,10-j*1.5,j?sky:white,4,.44,t*3,1.2)
  }
 }
 function registers(fx,b,dt,t){
  const m=fx.m,n=fx.cards.length
  const bonus=b.kind==='bonus',hit=b.kind==='card',drop=t>=fx.drop
  const detail=bonus?m.details[b.index]:null
  const punch=Math.sin(pi*clamp(dt/218))
  const combo=b.kind==='resonance'?bloom(dt/225):drop&&m.boom?1:0
  if(t<315)return
  go(195,384,bloom((t-315)/232))
  box(-108,-17,216,40,11,ink,ink,3)
  box(-108,-21,216,39,10,yellow,ink,3)
  for(let s of [-1,1])for(let i=0;i<3;i++){
   const x=s*(87+17*i)
   poly([x,-14,x+s*12,-2,x,10,x+s*8,10,x+s*20,-2,x+s*8,-14],i?pink:ink)
  }
  txt(m.name,0,-2,27,ink,'center',900,145,.6,ink)
  end()
  if(t<405)return
  go(195,451,bloom((t-405)/208))
  for(const sign of [-1,1]){
   const pts=sign<0,pulse=pts?hit||bonus&&detail[1]:bonus&&detail[2]
   const tint=pts?sky:'#ff78a1',base=pts?'#163892':'#aa1853'
   go(sign*85,0,1+(pulse?.078*punch:0))
   box(-67,-26,134,61,13,ink,ink,3)
   box(-67,-30,134,60,13,grad(0,-30,0,30,pts?'#1584eb':'#f22b63',base),pulse?white:tint,2.4)
   pen([-54,-24,-30,-24],tint,2)
   txt(pts?'点数':'倍率',-42,1,13,white)
   go(15,0,1+(pulse?.16*punch:0))
   txt(pts?b.pts:b.power,0,1,37,white,'center',900,71,3,base)
   end();end()
  }
  txt('×',0,1,30,yellow,'center',900,30,4)
  end()
  if(combo>0){
   go(195,513,combo)
   const label=m.assisted?'莓莓合拍':m.relay?'接力合拍':'四色合拍'
   box(-93,-18,186,36,18,ink,yellow,2)
   txt(label,-24,0,18,yellow)
   txt('×'+m.factor,47,0,26,white)
   for(const sign of [-1,1]){
    star(sign*107,0,10+4*punch,yellow,4,.34,t*.007,1)
    star(sign*125,0,5,white)
   }
   end()
  }else if(drop){
   txt(b.pts+' × '+b.power,195,510,19,white,'center',900,210,4)
  }
  if(drop)return
  const cardBeats=fx.beats.filter(x=>x.kind==='card'),cardCount=cardBeats.length
  if(!combo){
   const scored=hit?cardBeats.indexOf(b)+1:b.kind==='base'?0:cardCount
   const title=bonus?detail[0]:hit?'第 '+scored+' / '+cardCount+' 张':'牌型底分'
   const catId=bonus?rules.CATS.findIndex(a=>a[0]===title):-1
   const amount=bonus?detail[1]||detail[2]:hit?M.rank(fx.cards[b.index]):m.base
   const gain=(amount>0?'+':'')+amount+(bonus&&detail[2]?' 倍率':' 点')
   const tint=bonus&&detail[2]?'#ff84b7':sky
   if(bonus){
    for(const sign of [-1,1])for(let j=0;j<3;j++){
     const x=sign*(142+13*j+6*punch)
     poly([195+x,541,195+x+sign*9,550,195+x,559,195+x+sign*6,559,195+x+sign*15,550,195+x+sign*6,541],j===0?tint:yellow)
    }
   }
   go(195,550,(1+.035*punch)*bloom((t-405)/185))
   box(-134,-31,268,62,19,ink,tint,1.7)
   if(catId>=0)avatar(catId,-100,0,23+3*punch,40,40,yellow,2)
   else if(hit)suit(M.suit(fx.cards[b.index]),-100,0,29+6*punch)
   else star(-100,0,16,yellow,5,.53,t*.003)
   txt(title,-32,0,18,white,'center',900,83)
   txt(gain,71,0,23,tint,'center',900,102)
   end()
  }else{
   const p=clamp(dt/(fx.drop-b.time))
   for(let j=0;j<20;j++){
    const a=j*pi/10+.56*p,r=(1-p)*204
    star(195+Math.cos(a)*r,572+Math.sin(a)*r*.21,2+5*p,j%2?yellow:white,4,.34,a)
   }
   star(195,572,32*p,white)
  }
  const steps=cardCount+m.details.length
  for(let i=0;i<steps;i++){
   const beat=fx.beats[i+1],on=t>=beat.time
   box(195+(i-(steps-1)/2)*23-9,605,18,6,3,on?i<cardCount?color[M.suit(fx.cards[beat.index])]:yellow:'#655395')
  }
 }
 function scoreNumber(value,x,y,p,big){
  const word='+'+fmt(value),size=Math.min(big?87:78,485/word.length)
  const u=bloom(p/.29)*(1+Math.sin(clamp(p)*pi*3)*.022)
  if(u<=0)return
  go(x,y,u)
  txt(word,0,7,size,'#b32272','center',900,310,13,ink)
  txt(word,0,6,size,'#ff5381','center',900,310,5,'#ff5381')
  txt(word,0,0,size,'#ffe33e','center',900,310,9,ink)
  txt(word,0,0,size,grad(0,-30,0,30,'#fffde3','#ffcd07'),'center',900,310,1,'#fff396')
  end()
 }
 function showStage(){
  const fx=ui.fx,m=fx.m,t=Math.max(0,T-fx.at)
  let b=fx.beats[0]
  for(const beat of fx.beats){if(beat.time>t)break;b=beat}
  const dt=t-b.time
  const impact=clamp((t-fx.drop)/(fx.duration-fx.drop)),full=fx.big
  const strength=full?1:.72
  const kick=Math.pow(Math.max(0,1-dt/270),3)
  const shock=Math.sin(Math.min(1,impact*3.5)*pi)*strength
  const accent=g.stage<2?pink:g.stage<4?sky:yellow
  const last=clamp((frame-.94)/.06)
  const baseY=585
  c.save()
  c.globalAlpha=(1-last)*clamp(t/140)
  c.fillStyle=grad(0,32,0,726,'#15123b',full?'#3b146e':'#251955')
  c.fillRect(-310,-410,1060,1700)
  // Angled luminaires and a gridded perspective dance floor.
  for(let j=0;j<24;j++){
   go(195,baseY,1,j*pi/12+t*.00013)
   poly([-6,0,-58,-755,51,-755,7,0],j%2?'#f453e01f':'#484ce02c')
   end()
  }
  for(let side of [-1,1]){
   for(let j=0;j<3;j++)beam(195+193*side,141+j*25,side*(.12+j*.43+.24*Math.sin(t*.003+j)),580,56,j===0?'#fb4ef290':j===1?'#57e6ff99':'#fddf568a')
  }
  c.fillStyle=grad(0,558,0,759,'#391773','#170f39')
  c.fillRect(-300,558,1000,450)
  for(let j=-8;j<9;j++)pen([195+j*16,558,195+j*168,835],'#994af866',1.3)
  for(let j=0;j<12;j++){
   const yy=558+Math.pow((j+t*.003)%12/12,2)*304
   pen([-90,yy,490,yy],'#a558cf70',1)
  }
  // The record rotates independently of the level stage and text.
  go(195,314,1+.035*kick,t*.0017)
  dot(0,0,147,ink,'#6d41dd',5)
  for(let i=1;i<=7;i++){c.beginPath();c.arc(0,0,70+i*10,0,2*pi);line('#463370',1)}
  for(let k=0;k<80;k++){
   c.rotate(pi/40)
   pen([0,143,0,150+Math.sin(k+t*.01)*4],color[Math.floor(k/20)],3)
  }
  end()
  const scale=1+.035*kick
  go(195,134)
  box(-262,-92,524,184,0,accent,ink,6)
  c.save();path(-260,-86,520,172,0);c.clip()
  landscape(-234*scale,-90*scale,468*scale,180*scale)
  end()
  pen([-260,87,260,87],white,2)
  end()
  for(let i=0;i<44;i++){
   const yy=704,hh=(i%5+2)*9+Math.sin(i*47+t*.009)*18+kick*20
   for(let j=0;j<hh/7;j++)box(-2+i*9,yy-j*7,7,4,1,j>7?yellow:j>4?pink:'#6952da')
  }
  for(let j=0;j<16;j++){
   const x=(j*177+97)%390,y=(j*263+81)%486
   star(x,y,Math.max(0,Math.sin(t*.007+j*93))*6+1,j%3?white:yellow)
  }
  // Fire two fans of sparks from the decks. Keep the centre clear for the card row.
  if(full&&impact>0&&impact<.88){
   for(const side of [-1,1]){
    for(let j=0;j<31;j++){
     const p=clamp((impact-(j%7)*.034)/.64)
     if(!p||p===1)continue
     const dx=(j*59%221)-47,dy=205+(j*41%232)
     const x=195+side*(157-p*dx),y=220-p*dy+226*p*p
     if(y<48||y>223)continue
     go(x,y);c.globalAlpha*=1-p*p
     const f=[sky,yellow,pink,white][j%4]
     pen([0,0,side*dx*.052,(dy-p*452)*.052],f,2.6)
     if(j%3===0)star(0,0,6,f,4,.3,j+p*4,1)
     else dot(0,0,2,white)
     end()
    }
   }
  }
  if(shock>0){
   for(let i=0;i<2;i++){
    const a=clamp(1-impact*2.3-i*.11)
    c.save();c.globalAlpha*=a
    c.beginPath();c.arc(195,baseY,35+impact*(550+i*320),0,pi*2);line(i?sky:yellow,4+5*a);end()
   }
  }
  end()
  c.save();c.globalAlpha=1-last
  registers(fx,b,dt,t)
  for(let i=0;i<fx.cards.length;i++)flyingCard(fx.cards[i],i,fx.cards.length,fx,t,kick)
  if(t>=fx.drop){
   go(195,baseY+9)
   const pulse=ease(impact*8)
   c.scale(pulse,pulse)
   const tint=full?'#ff2984':'#623abb'
   // Keep the burst below the bottom edge of the bonus row.
   poly([-198,32,-158,-6,-204,-46,-97,-37,-70,-49,-13,-43,71,-47,85,-43,208,-49,156,-16,209,34,110,31,125,62,30,39,-17,59,-102,42,-174,57,-139,27],tint,ink,4)
   end()
   for(let sign of [-1,1]){
    star(195+sign*168,baseY-14,13+5*shock,yellow,4,.38,.2*sign,2.3)
    star(195+sign*160,baseY+25,8+5*shock,white,4,.38,.04,1.7)
   }
   scoreNumber(m.value,195,baseY+6,impact,full)
   for(let j=0;j<(full?94:42);j++){
    const a=j*2.39996,speed=140+(j*79)%386
    const k=clamp(impact-(j%5)*.023),r=speed*(k-.34*k*k)
    const x=195+Math.cos(a)*r,y=baseY+Math.sin(a)*r-220*k+340*k*k
    if(x<0||x>390||y<355)continue
    if(y>=476&&y<=530)continue
    if(Math.abs(x-195)<165&&y>360&&y<637)continue
    if(Math.abs(x-195)<85&&y>=637&&y<684)continue
    if(j%4===0)star(x,y,4+j%8,j%3?white:yellow,4,.35,j+k*4,1)
    else{go(x,y,1,j+k*8);box(-2,-6,4,11,1,color[j%4]);end()}
   }
  }
  // Layered crowd: sticks have a delayed swing relative to the bouncing silhouettes.
  for(let j=0;j<15;j++){
   const x=j*29-6,y=702+Math.sin(j*42+t*.009)*9+(j%3)*6-kick*11
   const a=.42*Math.sin(t*.006+j*4.4)
   go(x+14,y+14,1,a)
   pen([0,28,0,-18],ink,9);pen([0,-19,0,-42],color[j%4],6);pen([0,-20,0,-41],white,2)
   end()
   dot(x,y,17,ink);dot(x,y+38,30,ink)
   if(j%2===0)poly([x-17,y,x-16,y-24,x,y-12,x+16,y-24,x+17,y],ink)
  }
  c.fillStyle=ink;c.fillRect(-80,737,550,280)
  if(t>=fx.drop){
   const beat=g.phase==='won'?'巅峰谢幕！':g.phase==='recruit'?'热度达标！':m.value>fx.before.highest?'单手新高！':'热度上升'
   go(195,657,bloom((impact-.12)/.22))
   box(-74,-16,148,32,9,ink,full?yellow:sky,1.7)
   txt(beat,0,0,18,full?yellow:sky)
   end()
  }
  // Keep the score readable even when a sparkle or shock wave crosses the top edge.
  const total=M.goal(g)
  box(13,8,172,31,10,ink,'#9e68d8',1.6)
  flame(30,24,.63)
  txt(fmt(fx.before.score+m.value*ease(impact*2.9))+' / '+fmt(total),48,24,15,yellow,'left',900,126)
  txt('轻触跳过  ››',372,18,13,'#e4daff','right',600)
  end()
 }
 return function draw(state,time){
  ui=state;g=ui.g;T=time;buttons=[];rules=M.rules(ui.home&&!ui.hasRun?{}:g)
  frame=ui.fx?(time-ui.fx.at)/ui.fx.duration:-1
  c.lineCap='round';c.lineJoin='round'
  if(ui.fx&&ui.fx.kind==='play'){
   if(time-ui.fx.at>150&&frame<=.94){showStage();return []}
   if(time-ui.fx.at<=150)g=ui.fx.before
  }
  backdrop()
  if(ui.home)front.home(ui,T)
  else if(ui.practice){
   const l=M.lesson(g)
   if(l.step===4)front.complete(ui,g,T)
   else if(l.step<3){front.coach(ui,g,T,l);hand(l);front.guidedControls(ui,g,T,l)}
  }else{
   header();stage()
   const m=M.evaluate(g)
   band(m);strip();hand();preview(m)
  }
  // The same destination is painted under the fade and after it. Keep input locked until settle.
  g=ui.g
  if(!ui.home&&(!ui.fx||frame>.94)){
   if(g.phase==='recruit')offer()
   else if(g.phase==='won'||g.phase==='lost')result()
  }
  if(ui.fx){
   if(ui.fx.kind==='play')showStage()
   return []
  }
  if(ui.page==='help')help()
  else if(ui.page==='gift')gift()
  else if(ui.page==='team')crew()
  else if(ui.page==='pack')pack()
  else if(ui.page==='info')info()
  else if(ui.page==='math')math()
  else if(ui.page==='menu')menu()
  else if(ui.page==='checkNew'||ui.page==='checkDaily')confirm()
  if(ui.tip&&time<ui.tip.until){
   const w=Math.max(164,Math.min(340,ui.tip.text.length*15+40))
   const y=ui.practice?74:ui.home?356:195
   box(195-w/2,y,w,41,12,ink,sky,1.5)
   txt(ui.tip.text,195,y+20,14,white,'center',800,w-18)
  }
  return buttons
 }
}
