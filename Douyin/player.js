'use strict'
const M=require('./mix.js')
const scoreShow=require('./score.js')
const painter=require('./paint.js')
const key='meowmix-v1'
function dateKey(){
 const d=new Date()
 return [d.getFullYear(),('0'+(d.getMonth()+1)).slice(-2),('0'+d.getDate()).slice(-2)].join('-')
}
function player(host,canvas,art){
 const ctx=canvas.getContext('2d'),paint=painter(ctx,art)
 const seed=()=>Math.floor(Math.random()*4294967295)||123
 let saved
 try{saved=host.read(key)||{}}catch(_){saved={}}
 const pref=Object.assign({high:0,wins:0,mute:false,daily:'',dailyHigh:0,unlocked:0,level:0},saved.pref||{})
 const restored=M.restore(saved.run)
 const ui={pref,g:restored||M.fresh(seed(),true),today:dateKey(),tip:null,down:null,
   home:true,practice:false,hasRun:!!restored&&['play','recruit'].includes(restored.phase),
   page:null,offer:restored&&restored.offers.includes(saved.offer)?saved.offer:null,fx:null,dealAt:Date.now(),newCards:[]}
 let parked=null,awaitingSidebar=false
 ui.sidebar=host.sidebar
 ui.newCards=ui.g.hand.slice()
 let view,raf,active=true,touch=null,buttons=[],prev=0,dirty=false,writeError=false
 function tip(text){ui.tip={text,until:Date.now()+1800};dirty=true}
 function log(what){
  const g=ui.g
  const screen=ui.home?'home':ui.practice?'practice'+M.lesson(g).step:g.phase
  if(host.log)host.log('喵牌 '+what+' | '+[ui.page||screen,g.stage+1,g.score,g.selected.length,
   (M.evaluate(g)||{}).value||0,g.plays,g.swaps,ui.offer===null?'-':ui.offer].join('/'))
 }
 function save(){
  const official=parked||ui
  try{host.write(key,{pref,run:ui.hasRun||['won','lost'].includes(official.g.phase)?official.g:null,offer:official.offer});writeError=false}
  catch(_){if(!writeError)tip('本机存档失败，请检查可用空间');writeError=true}
  return !writeError
 }
 function sidebarChanged(){
  if(!ui.sidebar.available&&ui.page==='gift')ui.page=null
  dirty=true
 }
 function redeem(){
  const s=ui.sidebar
  if(!ui.home||ui.page!=='gift'||!s||!s.available)return
  ui.page=null
  if(pref.goldDisc)return
  if(s.returned){
   pref.goldDisc=true
   if(!save()){delete pref.goldDisc;ui.page='gift';tip('存档失败，请清理空间后重试');return}
   noise('win');tip('金唱片已装备')
  }else{
   awaitingSidebar=true
   s.open(()=>{
    if(!awaitingSidebar)return
    awaitingSidebar=false
    if(ui.home&&!ui.page&&s.available){ui.page='gift';tip('暂时无法打开，请稍后重试')}
   })
  }
 }
 // Winning any tour, daily included, opens the next encore level.
 function unlock(g){pref.unlocked=Math.max(pref.unlocked,Math.min(M.ENCORE.length-1,g.level+1))}
 function noise(name){
  if(!pref.mute)host.play(name)
 }
 // Ignore extra touches in a fast swipe and expired cues after backgrounding.
 let lastPulse=-Infinity
 function pulse(){
  const now=Date.now()
  if(!active||pref.noBuzz||!host.buzz||now-lastPulse<85)return
  lastPulse=now
  host.buzz()
 }
 function feedback(f,age){
  let due
  while(f.next<f.beats.length&&f.beats[f.next].time<=age)due=f.beats[f.next++]
  if(due&&age-due.time<170){
   noise(due.sound);pulse()
  }
  if(f.big&&!f.echo&&age>=f.drop+155){
   f.echo=true
   if(age-f.drop<245)pulse()
  }
 }
 function resize(){
  const info=host.size()
  const W=info.w,H=info.h,dpr=Math.max(1,Math.min(3,info.dpr||1,1536/W,3200/H))
  const top=info.top||0,bottom=info.bottom||0
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)
  const usable=Math.max(1,H-top-bottom),scale=Math.min(W/390,usable/760)
  view={W,H,x:(W-390*scale)/2,y:top+(usable-760*scale)/2,scale,dpr}
  dirty=true
 }
 function draw(t){
  const {W,H,x,y,scale,dpr}=view
  ctx.save();ctx.scale(dpr,dpr)
  if(x>0||y>0||H>760*scale){
   const bg=ctx.createLinearGradient(0,0,0,H)
   bg.addColorStop(0,'#281758');bg.addColorStop(.45,'#3a206b');bg.addColorStop(1,'#151131')
   ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
   if(x>20){
    // Extend the backdrop on tablets, leaving a framed stage instead of stretching the cover.
    ctx.save();ctx.translate(W/2,H/2);ctx.rotate(.32)
    ctx.fillStyle='#9874ee13'
    for(let i=-W-H;i<W+H;i+=34)ctx.fillRect(i,-H-W,14,2*(W+H))
    ctx.restore()
   }
  }
  ctx.translate(x,y);ctx.scale(scale,scale)
  const r=x>5?Math.min(20,2*x/scale):0
  if(r){
   ctx.beginPath();ctx.moveTo(r,0);ctx.arcTo(390,0,390,760,r);ctx.arcTo(390,760,0,760,r)
   ctx.arcTo(0,760,0,0,r);ctx.arcTo(0,0,390,0,r);ctx.closePath()
   ctx.strokeStyle='#8265bd';ctx.lineWidth=2;ctx.stroke();ctx.clip()
  }else if(x>0||y>0||H>760*scale){
   ctx.beginPath();ctx.rect(0,0,390,760);ctx.clip()
  }
  buttons=paint(ui,t)
  ctx.restore();prev=t;dirty=false
 }
 function step(){
  raf=null
  if(!active)return
  const time=Date.now()
  if(ui.fx){
   const f=ui.fx
   if(time-f.at>=f.duration)settle(false)
   else if(f.kind==='play')feedback(f,time-f.at)
  }
  if(ui.tip&&time>=ui.tip.until){ui.tip=null;dirty=true}
  const fast=ui.fx||time-ui.dealAt<500||touch
  if(dirty||time-prev>=(fast?15:ui.page?350:ui.home?50:ui.g.phase!=='play'?350:48))draw(time)
  raf=host.frame(step)
 }
 function claim(play){
  const g=ui.g
  if(!g.selected.length){tip('先选 1 至 5 张牌');return}
  if(!play&&!g.swaps){tip('本场换牌次数已用完');return}
  const old=g.hand.slice()
  const before={...g,selected:g.selected.slice(),hand:old}
  if(!M.act(g,play?'play':'swap')){tip('余牌不足');return}
  const time=Date.now()
  ui.newCards=g.hand.filter(c=>!old.includes(c));ui.dealAt=time
  ui.fx=play?scoreShow(before,g,time):{at:time,duration:280,kind:'swap',before}
  if(play){
   if(!ui.practice){
    pref.high=Math.max(pref.high,g.highest)
    ui.hasRun=g.phase==='play'||g.phase==='recruit'
    if(g.phase==='won'){pref.wins++;unlock(g)}
   }
   if(g.day&&g.day===dateKey()){
    pref.dailyHigh=Math.max(pref.daily===g.day?pref.dailyHigh:0,g.points)
    pref.daily=g.day
   }
   ui.fx.next=0;feedback(ui.fx,0)
  }else{noise('swap');pulse()}
  buttons=[]
 }
 function settle(skip){
  const kind=ui.fx.kind
  if(skip)host.stop()
  if(ui.g.phase==='recruit'||ui.g.phase==='won')noise('win')
  if(ui.g.phase==='lost')noise('end')
  if(kind==='play')ui.dealAt=Date.now()
  ui.fx=null;log(skip?'skip':'settle');dirty=true
 }
 function skipShow(){
  if(ui.fx&&ui.fx.kind==='play'&&Date.now()-ui.fx.at>240){
   settle(true);draw(Date.now())
  }
 }
 function reset(kind){
  const last=ui.g
  ui.today=dateKey()
  const day=kind==='startDay'?ui.today:kind==='retry'?last.day:''
  const r=kind==='retry'?last.seed:day?Number(day.replace(/-/g,''))*11147:seed()
  // Daily tours and the first guided deal always use standard goals.
  const lv=kind==='retry'?last.level:day||kind==='first'?0:Math.min(pref.level,pref.unlocked)
  ui.g=M.fresh(r,kind==='retry'?last.tutorial:kind==='first',day,kind==='retry'?last.version:undefined,lv)
  ui.home=false;ui.hasRun=true
  ui.page=null;ui.fx=null;ui.offer=null;ui.dealAt=Date.now()
  ui.newCards=ui.g.hand.slice();noise('swap')
  if(day)tip('每日同局 · '+day)
 }
 function home(){
  if(parked){ui.g=parked.g;ui.offer=parked.offer;parked=null}
  ui.home=true;ui.today=dateKey();ui.practice=false
  ui.page=null;ui.fx=null;ui.tip=null;ui.newCards=[]
 }
 function enter(){
  if(ui.practice)home()
  if(!ui.hasRun){reset(ui.g.turns||pref.level?'new':'first');return}
  ui.home=false;ui.page=null;ui.dealAt=Date.now();ui.newCards=ui.g.hand.slice();noise('swap')
 }
 function practice(){
  if(!parked)parked={g:ui.g,offer:ui.offer}
  ui.g=M.rehearsal();ui.practice=true;ui.home=false
  ui.page=null;ui.offer=null;ui.newCards=ui.g.hand.slice();ui.dealAt=Date.now();noise('swap')
 }
 function guideMessage(){
  const l=M.lesson(ui.g)
  tip(l.ready?(l.command==='swap'?'点左下角「换牌」':'点右下角「出牌」'):'选中亮起的牌就好')
 }
 function action(id){
  const g=ui.g
  ui.tip=null
  if(id==='veil'||id==='inside')return
  if(id==='dismiss')id='close'
  if(ui.practice&&['play','swap','hint'].includes(id)){
   const l=M.lesson(g)
   if(!l.ready||l.command!==id){guideMessage();return}
  }
  if(id==='gift'&&ui.home&&ui.sidebar&&ui.sidebar.available){ui.page='gift';noise('tick')}
  else if(id==='redeem'){redeem();dirty=true;log(id);return}
  else if(id==='home'){home();noise('tick')}
  else if(id==='enter')enter()
  else if(id==='practice')practice()
  else if(id==='daily'&&ui.home&&!ui.hasRun)reset('startDay')
  else if(id==='haptics'){
   pref.noBuzz=!pref.noBuzz
   if(!pref.noBuzz)pulse()
   noise('tick')
  }else if(id==='sound'){
   pref.mute=!pref.mute
   if(pref.mute)host.stop()
   else noise('tick')
   tip(pref.mute?'音效已关闭':'音效已开启')
  }else if(id==='play'||id==='swap')claim(id==='play')
  else if(['retry','new','startDay'].includes(id))reset(id)
  else if(id==='encore'){
   if(g.phase!=='won'||ui.practice)return
   unlock(g);pref.level=Math.min(g.level+1,pref.unlocked);reset('new')
  }else if(id==='lv-'||id==='lv+'){
   if(!ui.home||ui.hasRun)return
   const lv=Math.max(0,Math.min(pref.unlocked,pref.level+(id==='lv+'?1:-1)))
   if(lv===pref.level){tip(id==='lv+'?'通关当前难度，解锁下一档':'已经是标准难度');return}
   pref.level=lv;noise('tick')
  }else if(id==='reroll'){
   if(ui.practice)return
   if(M.reroll(g)){ui.offer=null;noise('swap')}
   else tip('应援币不够，换一批需要 '+M.rerollCost(g)+' 币')
  }else if(id==='boost'){
   if(ui.practice)return
   if(M.boost(g)){noise('win');tip('下一场多 1 次换牌')}
   else tip(g.extra?'这次休息已经买过了':'应援币不够，需要 '+M.SWAP_COST+' 币')
  }
  else if(id==='hire'){
   if(ui.offer===null){tip('点一张助演卡加入阵容');return}
   if(!M.recruit(g,ui.offer))return
   pulse()
   ui.offer=null;ui.newCards=g.hand.slice();ui.dealAt=Date.now()
   if(ui.practice){pref.trained=true;noise('win')}
   else noise('swap')
  }else{
   noise('tick')
   if(id.slice(0,4)==='pick')ui.offer=Number(id.slice(4))
   if(id==='close'||id==='cancel')ui.page=!ui.home&&['checkNew','checkDaily'].includes(ui.page)?'menu':null
   if(id==='pause'){ui.today=dateKey();ui.page='menu'}
   if(id==='book')ui.page='help'
   if(id==='team')ui.page='team'
   if(id==='pack')ui.page='pack'
   if(id==='math')ui.page='math'
   if(id==='daily')ui.page='checkDaily'
   if(id==='restart')ui.page='checkNew'
   if(id==='band'||id==='stage')ui.page='info'
   if(id==='clear')M.act(g,'clear')
   if(id==='hint'){
    if(!M.act(g,id))tip('每场一次，下一场会恢复')
    else tip('已挑出当前最高分，点出牌打出')
   }
   if(id.startsWith('sort')&&g.bySuit!==(id==='sort1'))M.act(g,'sort')
  }
  dirty=true;save();log(id)
 }
 function locate(x,y){
  const X=(x-view.x)/view.scale,Y=(y-view.y)/view.scale
  for(let i=buttons.length-1;i>=0;i--){
   const r=buttons[i]
   if(r.x<=X&&r.y<=Y&&X<=r.x+r.w&&Y<=r.y+r.h)return r.id
  }
  return ''
 }
 function slide(id){
  if(!id.startsWith('card'))return
  const g=ui.g,c=Number(id.slice(4))
  if(touch.seen.has(c))return
  if(ui.practice&&!M.lesson(g).targets.includes(c)){
   if(!touch.seen.size)guideMessage()
   return
  }
  touch.seen.add(c)
  if(g.selected.includes(c)!==touch.removing)return
  selectCard(c)
 }
 function selectCard(c){
  const g=ui.g,removing=g.selected.includes(c)
  if(!M.toggle(g,c)){tip('最多只能选 5 张');return false}
  ui.tip=null;dirty=true;pulse();noise(removing?'tick':'tap'+g.selected.length)
  log('select')
  return true
 }
 function start(x,y,finger=0){
  if(!active||touch)return
  if(ui.fx){skipShow();return}
  const id=locate(x,y)
  if(!id)return
  touch={finger,id,x,y,seen:new Set(),removing:ui.g.selected.includes(Number(id.slice(4)))}
  ui.down=id
  if(id.startsWith('card'))slide(id)
  dirty=true
 }
 function move(x,y,finger=0){
  if(!touch||touch.finger!==finger)return
  if(touch.id.startsWith('card')){
   const n=Math.max(1,Math.ceil(Math.hypot(x-touch.x,y-touch.y)/18))
   for(let i=1;i<=n;i++)slide(locate(touch.x+(x-touch.x)*i/n,touch.y+(y-touch.y)*i/n))
   touch.x=x;touch.y=y
  }else {ui.down=touch.id===locate(x,y)?touch.id:null;dirty=true}
 }
 function cancel(){touch=null;ui.down=null;dirty=true}
 function release(x,y,finger=0){
  if(!touch||touch.finger!==finger)return
  const id=touch.id
  if(id.startsWith('card')){move(x,y,finger);save()}
  else if(id===locate(x,y))action(id)
  cancel()
  draw(Date.now())
 }
 function hide(){
  cancel();save();host.stop();active=false
  if(raf!==null)host.cancel(raf)
  raf=null
 }
 function show(){
  active=true;ui.today=dateKey();resize()
  if(awaitingSidebar&&ui.home&&ui.sidebar.available&&ui.sidebar.returned)ui.page='gift'
  awaitingSidebar=false
  if(raf===null)step()
 }
 function keydown(key){
  if(touch||!active)return
  if(key.length===1)key=key.toLowerCase()
  if(ui.fx){if(['Enter',' ','Escape'].includes(key))skipShow();return}
  const g=ui.g,ok=key==='Enter'||key===' '
  if(ui.page){
   const confirm=ui.page==='checkNew'||ui.page==='checkDaily'
   if(key==='Escape')action('close')
   else if(confirm){
    if(key==='Enter')action(ui.page==='checkNew'?'new':'startDay')
   }else if(ok)action('close')
  }else if(ui.home){
   if(ok)action('enter')
   else if(key==='t')action('practice')
   else if(key==='h')action('book')
   else if(key==='ArrowLeft'||key==='ArrowRight')action(key==='ArrowLeft'?'lv-':'lv+')
  }else if(key==='Escape'){
   action(ui.practice||g.phase!=='play'?'home':'pause')
  }else if(ui.practice&&g.stage){
   if(ok)action('enter')
   else if(key==='t')action('practice')
  }else if(g.phase==='recruit'){
   if(/^[1-3]$/.test(key))action('pick'+g.offers[Number(key)-1])
   else if(ok)action('hire')
   else if(key==='r')action('reroll')
   else if(key==='x')action('boost')
  }else if(g.phase==='won'||g.phase==='lost'){
   // Enter follows the highlighted button: the next encore after a win, otherwise the same deal.
   if(ok)action(g.phase==='won'&&!ui.practice&&g.level<M.ENCORE.length-1?'encore':'retry')
  }else if(g.phase==='play'){
   if(/^[1-8]$/.test(key)){
    const id=g.hand[Number(key)-1]
    if(ui.practice&&!M.lesson(g).targets.includes(id))guideMessage()
    else if(selectCard(id))save()
   }else if(ok)action(ui.practice?M.lesson(g).command:'play')
   else if(key==='Backspace')action('clear')
   else if(key==='h')action('hint')
   else if(key==='x')action('swap')
  }
  // Keyboard navigation can be followed by a pointer event before the next frame.
  if(dirty)draw(Date.now())
 }
 resize();step();log('ready')
 function shareTitle(){
  if(!ui.home&&!ui.practice&&ui.g.day===dateKey())return '喵牌派对 · 今日同局，你能拿多少热度？'
  return pref.high?'喵牌派对 · 我一手打出 '+M.fmt(pref.high)+' 热度！':'喵牌派对 · 这对 9，你拆吗？'
 }
 return {resize,start,move,release,cancel,hide,show,keydown,shareTitle,sidebarChanged}
}
module.exports=player
