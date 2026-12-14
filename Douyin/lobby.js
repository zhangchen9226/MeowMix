'use strict'

const M=require('./mix.js')

// Home, rehearsal and success share the board's drawing and hit-test primitives.
module.exports=function lobby(p){
 const {c,art,ink,white,lilac,sky,yellow,pink,fmt,go,end,grad,box,poly,pen,star,dot,
  txt,icon,disc,bubble,button,avatar,hit,suit,flame,coin}=p
 function calendar(x,y){
  box(x-11,y-9,22,20,4,white,ink,2)
  box(x-10,y-8,20,5,2,pink)
  for(let i of [-1,1])pen([x+6*i,y-12,x+6*i,y-7],ink,2.4)
  star(x,y+3,5.4,'#7447ca',5,.5)
 }
 function home(ui,t){
  const g=ui.g,live=ui.hasRun,unlocked=ui.pref.unlocked||0,lv=Math.min(ui.pref.level||0,unlocked)
  const saved=live?[g.day?'每日同局':'第 '+(g.stage+1)+' 场'].concat(g.level?['安可 '+g.level]:[],
   [g.phase==='recruit'?'待选助演':M.SHOWS[g.stage][0]]).join('  ·  '):lv?'安可 '+lv+'  ·  '+M.encoreNote(lv):''
  c.fillStyle=grad(0,404,0,764,'#2b1967','#151131')
  c.fillRect(-340,-450,1060,1750)
  for(let i=-40;i<490;i+=32)pen([i,449,i-157,803],'#9485ff09',14)
  c.drawImage(art.cover,0,0,390,487.5)
  c.fillStyle=grad(0,394,0,488,'rgba(30,17,64,0)','#251753')
  c.fillRect(0,394,390,95)
  for(const [i,[x,y]] of [[33,73],[167,48],[246,111],[328,39],[68,134],[272,237],[105,301],[351,157],[15,318]].entries()){
   const s=Math.max(0,Math.sin(t*.0037+i*78))
   if(s>.06)star(x,y,s*s*(i===5?15:7),white,4,.23,.18)
  }
  // Equalizer on both sides of the record.
  for(const side of [-1,1]){
   for(let j=0;j<16;j++){
    const h=5+Math.abs(11*Math.sin(t*.005+j*.68))*(1+Math.sin(j*6.89))
    box(193+(114+j*5)*side,488-h,3,h,1.5,j%2?pink:sky)
   }
  }
  if(ui.sidebar&&ui.sidebar.available){
   const got=ui.pref.goldDisc,y=ui.down==='gift'?427:424
   box(258,407,119,39,18,ink)
   box(258,y-20,119,38,18,'#241749',got?yellow:sky,1.8)
   const dy=2*Math.sin(t*.004)
   if(got)disc(279,y-1,13,t*.001,true)
   else{
    go(279,y+dy)
    box(-10,-4,20,13,2,pink);box(-12,-8,24,6,2,'#ff709d')
    box(-2,-8,4,17,1,yellow)
    for(const sign of [-1,1])dot(4*sign,-11,3.5,'#241749',yellow,2)
    end()
   }
   txt(got?'金唱片':'侧边栏有礼',330,y-1,14,got?yellow:white,'center',900,76)
   hit('gift',253,399,129,48)
  }
  box(94,459,202,39,19.5,'#171035','#6146a0',1.7)
  flame(117,478,.71)
  txt('最高单手',133,479,14,'#ded6ff','left')
  txt(fmt(ui.pref.high),271,478,19,yellow,'right',900,71)
  const push=ui.down==='enter'?4:0
  box(24,521,342,71,20,ink,ink,3)
  box(24,517,342,70,19,'#f89427',ink,3)
  go(0,push)
  box(24,512,342,69,19,grad(0,510,0,590,'#fff86d','#ffd328'),ink,3)
  pen([43,516,345,516],'#fffbb1',2.5)
  disc(63,546,21,t*.0016)
  txt(live?'继续巡演':'开始巡演',196,saved?536:545,saved?24:27,ink,'center',900,190,.7,ink)
  if(saved)txt(saved,196,561,13,'#5e3109','center',800,200)
  const dx=3*Math.sin(t*.005)
  for(let j=0;j<2;j++){
   const x=310+dx+12*j
   poly([x,535,x+9,535,x+17,546,x+9,557,x,557,x+8,546],j===0?'#f48219':ink)
  }
  star(35,514,10,white,4,.38,0,1.6)
  end()
  hit('enter',18,507,353,87)
  for(let i=0;i<2;i++){
   const id=i?'daily':'practice',x=i?201:24,y=610+(ui.down===id?4:0)
   box(x,615,165,65,16,i?'#5821a2':'#257acd',ink,2.5)
   box(x,y,165,64,16,i?'#8c58ed':sky,ink,2.5)
   pen([x+14,y+4,x+150,y+4],i?'#b798fe':'#baffff',2)
   if(i)calendar(x+28,y+31)
   else avatar(2,x+28,y+32,16,25,25,ink,1.7)
   txt(i?'每日同局':'新手教学',x+99,y+24,19,i?white:ink)
   const record=ui.pref.daily===ui.today
   const help=i?(record?'最佳 '+fmt(ui.pref.dailyHigh):'每天一副新牌'):(ui.pref.trained?'再练一次':'跟着打两手')
   txt(help,x+99,y+46,12.5,i?'#f8ecff':'#1c446a','center',600,115)
   hit(id,x,y-3,165,71)
  }
  if(!ui.pref.trained){
   go(53,610)
   box(-25,-11,50,21,7,pink,ink,2)
   txt('推荐',0,0,12,white)
   end()
  }
  bubble('sound',44,720)
  bubble('book',346,720)
  if(live){
   icon('swap',147,720,lilac,.76)
   txt('重新开局',206,720,15,ui.down==='restart'?white:'#dcd6ff')
   hit('restart',122,698,146,45)
  }else if(unlocked){
   // Encore levels unlock one at a time. New tours start at the level picked here.
   for(const side of [-1,1]){
    const id=side<0?'lv-':'lv+',on=side<0?lv>0:lv<unlocked,x=195+side*78
    dot(x,722,16,ink);dot(x,720+(ui.down===id&&on?2:0),15,on?'#5a3fa8':'#2a2150',on?'#8f72e0':'#463a70',1.3)
    go(x+side*1.5,720+(ui.down===id&&on?2:0),1.15,side<0?Math.PI:0);icon('next',0,0,on?white:'#5d5287',1);end()
    hit(id,x-24,698,48,46)
   }
   txt(lv?'安可 '+lv:'标准难度',195,712,16,lv?yellow:white,'center',900,104)
   txt('已解锁 '+unlocked+' / '+(M.ENCORE.length-1),195,732,11,lilac,'center',600,104)
  }else{
   txt('六场巡演  ·  十二只助演猫',195,720,13,lilac)
  }
 }
 function ribbon(ui,step){
  txt('新手教学',15,27,17,white,'left')
  for(let i=0;i<4;i++)box(94+i*21,24,16,6,3,i<=step?yellow:'#594884')
  bubble('sound',210,27)
  bubble('book',254,27)
  box(282,10,94,34,12,ui.down==='home'?'#59439c':'#39296a','#7865b4',1.3)
  txt('退出教学',329,27,14,white)
  hit('home',279,4,103,46)
 }
 function coach(ui,g,t,l){
  const {step,ready,targets}=l
  ribbon(ui,step)
  box(14,57,362,103,16,ink,'#705397',1.5)
  c.save()
  c.beginPath();c.rect(16,59,358,99);c.clip()
  c.drawImage(art.roof,16,60,358,137)
  c.fillStyle=grad(0,89,0,158,'rgba(12,10,32,0)','#140e31')
  c.fillRect(16,89,358,69)
  end()
  box(14,136,362,38,12,'#171235','#665393',1.3)
  flame(34,155,.66)
  txt('热度',51,155,14,white,'left')
  txt(g.score+' / 360',96,155,16,yellow,'left')
  txt('可出 '+g.plays+' 手',358,155,14,white,'right')
  const selected=g.selected.length
  const lines=step===0?ready?
    ['对子能拿 60 热度','底分 12 加上两张 9，再乘 2。','点「出牌」，点亮爱心和闪电。']:
    ['先凑一个对子','目标是 360 热度。选两张相同数字的牌。',selected?'再点另一张 9，就能凑成对子。':'点亮起的两张 9，也可以一划全选。']
   :step===1?ready?
    ['用换牌找一张 4','换牌只扣换牌次数，不消耗出牌机会。','点左下角的「换牌」。']:
    ['还差一张 4','已有 5、6、7、8，差一张 4 就是顺子。','选中两张 3，试着换出一张 4。']
   :ready?['四色合拍，热度翻倍！','70 点 × 4 倍率 × 2 合拍，能拿 560 热度。','点「出牌」，看看这手顺子。']
    :['五个连续数字就是顺子','上手已经点亮两色，再补星星和音符。','选出 8、7、6、5、4，凑齐四色。']
  box(14,188,362,86,15,ink)
  box(14,184,362,86,15,white,ink,2.3)
  avatar([2,1,4][step],52,227,28,49,46,step===1?sky:pink,2.5)
  txt(lines[0],92,202,17,ink,'left',900,234)
  txt((step+1)+' / 4',361,202,12,'#7653b4','right')
  txt(lines[1],92,228,13.5,'#392d60','left',500,271)
  txt(lines[2],92,251,13.5,'#6b39b2','left',800,272)
  const m=M.evaluate(g),mask=step===1?g.mask:m?m.mask:g.mask
  txt('合拍',21,304,15,white,'left')
  for(let i=0;i<4;i++){
   const x=81+i*38,on=mask&(1<<i)
   box(x-15,289,30,30,8,on?['#ff406d','#3697fc','#ffb323','#16ce98'][i]:'#130e31',on?white:'#5b4985',1.5)
   suit(i,x,304,19,on?white:undefined)
   if(g.mask&(1<<i)){dot(x+11,292,6,yellow,ink,1);icon('check',x+11,292,ink,.48)}
  }
  const how=step===1?'已点亮两色':mask===15?'集齐四色 ×2':'集齐四色翻倍'
  txt(how,365,304,15,yellow,'right')
  box(16,337,358,29,10,'#443179')
  txt(ready?(step===1?'准备换牌':'准备出牌'):['选两张 9','选两张 3','选 4 至 8'][step],29,351,14,white,'left')
  txt('已选 '+selected+' / '+targets.length,360,351,14,sky,'right')
 }
 function guidedControls(ui,g,t,l){
  const {step,targets,ready}=l,swap=step===1
  const m=M.evaluate(g)
  const pulse=.52+.48*Math.sin(t*.007)
  box(14,616,362,59,15,'#291e50','#594a82',1.5)
  if(swap){
   txt('换掉 '+g.selected.length+' 张',28,635,16,sky,'left')
   txt('换牌不计分，已点亮的花色保留',28,657,13,lilac,'left')
  }else if(m){
   txt(ready?m.name:'已选 '+g.selected.length+' 张',28,635,16,white,'left')
   txt(m.chips+' 点  ×  '+m.mult+' 倍率'+(m.boom?'  ×  2 合拍':''),28,657,13,sky,'left')
   txt('+'+fmt(m.value),264,644,24,yellow,'right',900,85)
  }else{
   txt(step?'凑齐五张顺子':'每手可出 1 至 5 张',28,635,16,white,'left')
   txt('选牌后，这里会预估热度',28,657,13,lilac,'left')
  }
  if(m){
   box(278,625,88,41,12,'#534678','#8476a8',1)
   icon('close',297,645,white,.8)
   txt('撤选',332,645,14,white)
   hit('clear',273,617,100,56)
  }
  if(ready)box(swap?11:172,684,swap?159:207,64,18,null,white,1.4+2*pulse)
  button('swap',15,688,151,51,'换牌',sky,{icon:'swap',num:g.swaps,off:!swap||!ready,size:20})
  button('play',176,688,199,51,'出牌',yellow,{icon:'go',num:g.plays,off:swap||!ready,size:21})
  if(!ready&&!ui.fx){
   const next=targets.find(k=>!g.selected.includes(k)),i=g.hand.indexOf(next)
   const x=57+i%4*92,y=435+Math.floor(i/4)*116
   go(x,y-52-3*pulse,1)
   poly([-12,-6,12,-6,0,7],yellow,ink,2.2)
   end()
  }
 }
 function complete(ui,g,t){
  const k=g.team[0]
  ribbon(ui,3)
  for(let j=0;j<16;j++){
   const x=(j*59+49)%354+18,y=75+j*20
   star(x,y,4+3*Math.sin(t*.004+j),j%2?yellow:pink)
  }
  disc(195,171,89,t*.0008)
  avatar(k,195,171,70,104,102,yellow,4)
  txt('排练成功！',195,300,34,yellow,'center',900,300,5)
  txt('两手拿到 '+fmt(g.points)+' 热度，超过目标 360',195,349,17,white)
  box(33,388,324,118,18,'#342658','#7864a5',1.5)
  txt(M.CATS[k][0]+' 已加入练习阵容',195,416,18,white)
  txt(M.CATS[k][1],195,450,16,sky)
  txt('正式巡演中，助演会一直陪你到最后。',195,482,14,lilac,'center',600,298)
  txt('教学不计入纪录，正式进度不受影响',195,542,14,lilac)
  button('enter',32,577,326,55,ui.hasRun?'继续原来的巡演':'开始正式巡演',yellow,{size:21})
  button('practice',32,655,156,47,'再练一次','#674bbc',{dark:true,size:16})
  button('home',202,655,156,47,'返回首页',sky,{size:16})
 }
 return {home,coach,guidedControls,complete,ribbon}
}
