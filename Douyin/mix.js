'use strict'
// One physical deck per show. An id is a suit (tens) and a zero-based rank.
const suit=c=>Math.floor(c/10), rank=c=>c%10+1
const SUITS=['爱心','闪电','星星','音符']
const originalShows=[
 ['天台初秀',360,'集齐四色，当前一手翻倍'],
 ['心动电台',1100,'每张爱心牌多加 10 点'],
 ['地下派对',1750,'三张以内，额外加 4 倍率'],
 ['霓虹大道',2650,'连续出相同牌型，倍率减 2'],
 ['超频现场',3100,'只有 3 次出牌机会'],
 ['巅峰之夜',6150,'合拍可翻 3 倍，限换 2 次']
]
const originalTypes=[
 ['单张',5,1,'没有其他组合时'],
 ['对子',12,2,'两张相同数字'],
 ['两对',20,3,'两组不同的对子'],
 ['三条',28,4,'三张相同数字'],
 ['顺子',40,4,'五个连续数字'],
 ['同色',45,5,'五张同花色的牌'],
 ['葫芦',52,6,'三条加一对'],
 ['四条',76,7,'四张相同数字'],
 ['同色顺',100,9,'五张同花色的顺子']
]
// [name, description, lens]. Apply a flat bonus and a multiplier increment before resonance.
const originalCats=[
 ['心动姐','每张爱心，倍率 +2',(v)=>[0,v.counts[0]*2]],
 ['电音仔','每张闪电，点数 +20',v=>[v.counts[1]*20,0]],
 ['追星喵','每张星星，倍率 +2',v=>[0,v.counts[2]*2]],
 ['节奏黑','每张音符，点数 +20',v=>[v.counts[3]*20,0]],
 ['主唱桃','每次出牌，倍率 +2',()=>[0,2]],
 ['铁皮猫','每次出牌，点数 +18',()=>[18,0]],
 ['橘大王','有相同数字，倍率 +4',v=>[0,v.same?4:0]],
 ['蛙蛙酱','出满五张，点数 +32',v=>[v.n===5?32:0,0]],
 ['莓莓','只出一至三张，倍率 +6',v=>[0,v.n<=3?6:0]],
 ['炸场王','触发合拍，点数 +40',v=>[v.boom?40:0,0]],
 ['招财喵','每剩一次换牌，倍率 +1',v=>[0,v.swaps]],
 ['泡泡糖','每张 1 至 5，点数 +14',v=>[v.small*14,0]]
]
// Pin the scoring table to the run, so a saved tour and its retries keep their original rules.
const original={version:1,SHOWS:originalShows,TYPES:originalTypes,CATS:originalCats}
const goals=[360,1100,1750,2850,3400,8800]
const SHOWS=originalShows.map(([name,,hint],i)=>[name,goals[i],hint])
const TYPES=originalTypes.slice()
TYPES[5]=['同色',45,8,'五张同花色的牌']
TYPES[8]=['同色顺',100,11,'五张同花色的顺子']
const CATS=originalCats.slice()
CATS[5]=['铁皮猫','每次出牌，点数 +24',()=>[24,0]]
CATS[6]=['橘大王','有相同数字，倍率 +3',v=>[0,v.same?3:0]]
CATS[8]=['莓莓','出 1–3 张，倍率 +5，三色即合拍',v=>[0,v.n<=3?5:0]]
const current={version:2,SHOWS,TYPES,CATS}
const rules=g=>g.version===1?original:current
// Encore levels: [goal factor, swaps removed per show]. Winning a level unlocks the next one.
const ENCORE=[[1,0],[1.4,0],[1.6,0],[1.6,1],[1.8,1],[2,1]]
const level=g=>g.level||0
function goal(g,stage=g.stage){
 const base=rules(g).SHOWS[stage][1],k=ENCORE[level(g)][0]
 return k===1?base:Math.round(base*k/10)*10
}
const swapLimit=(g,stage)=>(stage===5?2:3)-ENCORE[level(g)][1]
// The shop previews the upcoming allowance. Once dealt, show what is left.
function showNote(g,stage=g.stage){
 if(stage!==5)return rules(g).SHOWS[stage][2]
 const swaps=stage===g.stage?'还可换 '+g.swaps:'限换 '+(swapLimit(g,stage)+g.extra)
 return '合拍可翻 3 倍，'+swaps+' 次'
}
function encoreNote(n){
 const [k,fewer]=ENCORE[n]
 return n?'目标 +'+Math.round(k*100-100)+'%'+(fewer?'，每场少 '+fewer+' 次换牌':''):'标准目标'
}
// Leftover plays and swaps become cheer coins when a show is cleared.
const PAY={play:2,swap:1,over:2},SWAP_COST=5
const rerollCost=g=>3+(g.rerolls||0)
const highHand=id=>id>=5
const bigShow=g=>g.last.boom||highHand(g.last.id)||g.phase!=='play'
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',')
const pop=n=>(n&1)+((n>>1)&1)+((n>>2)&1)+((n>>3)&1)
function random(g){
 let a=g.rng|0
 a^=a<<13;a^=a>>>17;a^=a<<5
 g.rng=a>>>0
 return g.rng/4294967296
}
function shuffled(g,items){
 const a=items.slice()
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(random(g)*(i+1)),t=a[i];a[i]=a[j];a[j]=t
 }
 return a
}
function sequence(n){return Array.from({length:n},(_,i)=>i)}
function sort(g){
 g.hand.sort((a,b)=>g.bySuit ? suit(a)-suit(b)||rank(b)-rank(a) : rank(b)-rank(a)||suit(a)-suit(b))
}
function deal(g){
 const deck=shuffled(g,sequence(40))
 const hand=g.tutorial&&g.stage===0?[8,18,27,36,5,14,22,32]:deck.slice(0,8)
 Object.assign(g,{deck:deck.filter(x=>!hand.includes(x)),hand,used:[],selected:[],
  swaps:swapLimit(g,g.stage)+g.extra,extra:0,
  plays:g.stage===4?3:4,score:0,mask:0,hint:true,phase:'play',last:null,offers:[]})
 sort(g)
}
function fresh(seed,tutorial=false,day='',version=2,lv=0){
 const g={version,seed:seed>>>0,rng:(seed>>>0)||417014,day,tutorial,level:lv,stage:0,bySuit:false,
  team:[],points:0,highest:0,combos:0,turns:0,coins:0,extra:0,rerolls:0,payout:null}
 deal(g);return g
}
const count=(n,max=Infinity)=>Number.isInteger(n)&&n>=0&&n<=max
function restore(data){
 if(!data||![1,2].includes(data.version)||!['play','recruit','lost','won'].includes(data.phase))return null
 // Saves made before encore levels and cheer coins start at the standard level with an empty purse.
 // Keep the stored key order so an untouched save is written back byte for byte.
 data=Object.assign({},data)
 for(const [k,v] of Object.entries({level:0,coins:0,extra:0,rerolls:0,payout:null}))if(!(k in data))data[k]=v
 if(!count(data.level,ENCORE.length-1)||!count(data.coins)||!count(data.extra,1)||!count(data.rerolls)||
  data.payout!==null&&!(Array.isArray(data.payout)&&data.payout.length===3&&data.payout.every(n=>count(n))))return null
 try{
  const all=data.deck.concat(data.hand,data.used)
  if(all.length!==40||!sequence(40).every(c=>all.includes(c))||data.hand.length!==8||
   !data.selected.every(c=>data.hand.includes(c))||data.selected.length>5||!SHOWS[data.stage]||
   !data.team.concat(data.offers).every(c=>CATS[c])||data.team.length!==data.stage||
   (data.phase==='recruit'&&data.offers.length!==3))return null
  return data
 }catch(_){return null}
}
function evaluate(g,cards=g.selected){
 if(!cards.length)return null
 const ranks=new Array(11).fill(0),played=[0,0,0,0],n=cards.length
 let min=11,max=0,mask=g.mask
 for(const c of cards){
  const r=rank(c),s=suit(c)
  min=Math.min(r,min);max=Math.max(r,max)
  mask|=1<<s;played[s]++;ranks[r]++
 }
 const pairs=ranks.filter(v=>v===2).length,three=ranks.includes(3),four=ranks.includes(4)
 const flush=played.includes(5),straight=n===5&&max-min===4&&!(pairs||three||four)
 const id=straight&&flush?8:four?7:three&&pairs?6:flush?5:straight?4:three?3:pairs===2?2:pairs?1:0
 const scored=id===0?cards.filter(c=>rank(c)===max)
  :id===1||id===2?cards.filter(c=>ranks[rank(c)]===2)
  :id===3?cards.filter(c=>ranks[rank(c)]===3)
  :id===7?cards.filter(c=>ranks[rank(c)]===4)
  :cards.slice()
 const counts=[0,0,0,0]
 let sum=0,small=0
 for(const c of scored){
  const r=rank(c),s=suit(c)
  counts[s]++;sum+=r
  if(r<=5)small++
 }
 const {TYPES,CATS}=rules(g)
 const assisted=g.version===2&&n<=3&&g.team.includes(8)&&pop(mask)===3
 const [name,base,normal]=TYPES[id],boom=mask===15||assisted
 // Only reward a stored suit that was necessary for a full four-suit hit.
 const relay=g.version===2&&g.stage>0&&mask===15&&played.includes(0)
 const lens={counts,n,small,boom,same:!!(pairs||three||four),swaps:g.swaps}
 const details=[]
 let chips=base+sum,mult=normal
 const add=(what,pts,m)=>{
  if(!pts&&!m)return
  chips+=pts;mult+=m;details.push([what,pts,m])
 }
 if(relay)add('跨手合拍',0,3)
 if(g.stage===1)add('心动电台',10*counts[0],0)
 if(g.stage===2&&n<=3)add('地下派对',0,4)
 for(const i of g.team)add(CATS[i][0],...CATS[i][2](lens))
 if(g.stage===3&&g.last&&id===g.last.id)add('重复牌型',0,-Math.min(mult-1,2))
 const factor=boom?(g.stage===5?3:2):1
 return {name,id,scored,mask,boom,assisted,relay,sum,base,normal,details,chips,mult,factor,value:chips*mult*factor}
}
// All subsets of up to five of the eight cards. Prefer spending fewer cards on ties.
const patterns=sequence(255).map(i=>sequence(8).filter(k=>(i+1)&(1<<k))).filter(p=>p.length<=5)
function best(g){
 let high=-1,chosen=[]
 for(const indices of patterns){
  const cards=indices.map(i=>g.hand[i]),v=evaluate(g,cards).value
  if(v>high||v===high&&cards.length<chosen.length){chosen=cards;high=v}
 }
 return chosen
}
function toggle(g,c){
 if(g.phase!=='play'||!g.hand.includes(c))return false
 const i=g.selected.indexOf(c)
 if(i>=0)g.selected.splice(i,1)
 else if(g.selected.length<5)g.selected.push(c)
 else return false
 return true
}
function act(g,kind){
 if(g.phase!=='play')return false
 if(kind==='sort'){g.bySuit=!g.bySuit;sort(g);return true}
 if(kind==='clear'){g.selected=[];return true}
 if(kind==='hint'&&g.hint){g.selected=best(g);g.hint=false;return true}
 if(!g.selected.length||!['play','swap'].includes(kind))return false
 if(kind==='swap'&&g.swaps<=0)return false
 const played=g.selected.slice()
 if(kind==='play'){
  const m=evaluate(g)
  g.mask=m.boom?0:m.mask;g.combos+=Number(m.boom)
  g.score+=m.value;g.points+=m.value;g.highest=Math.max(g.highest,m.value)
  g.plays--;g.turns++;g.last=m
 }else g.swaps--
 g.selected=[];g.used.push(...played)
 // Use the last undrawn cards first, then recycle earlier discards, never this hand.
 if(g.deck.length<played.length){
  const pile=g.used.splice(0,g.used.length-played.length)
  g.deck.unshift(...shuffled(g,pile))
 }
 for(let i=0;i<g.hand.length;i++)if(played.includes(g.hand[i]))g.hand[i]=g.deck.pop()
 sort(g)
 const target=goal(g)
 if(g.score>=target){
  if(g.stage===SHOWS.length-1)g.phase='won'
  else{
   g.phase='recruit'
   const over=g.score>=target*1.5?PAY.over:0
   g.payout=[g.plays,g.swaps,over]
   g.coins+=PAY.play*g.plays+PAY.swap*g.swaps+over;g.rerolls=0
   g.offers=shuffled(g,sequence(12).filter(i=>!g.team.includes(i))).slice(0,3)
  }
 }else if(g.plays===0)g.phase='lost'
 return true
}
function recruit(g,cat){
 if(g.phase!=='recruit'||!g.offers.includes(cat))return false
 g.team.push(cat);g.stage++;g.payout=null;deal(g);return true
}
// Spend coins on three new candidates. The cost rises with each reroll in the same break.
function reroll(g){
 const pool=sequence(12).filter(i=>!g.team.includes(i)&&!g.offers.includes(i)),cost=rerollCost(g)
 if(g.phase!=='recruit'||g.coins<cost||pool.length<3)return false
 g.coins-=cost;g.rerolls++
 g.offers=shuffled(g,pool).slice(0,3)
 return true
}
// One extra swap for the next show, at most once per break.
function boost(g){
 if(g.phase!=='recruit'||g.extra||g.coins<SWAP_COST)return false
 g.coins-=SWAP_COST;g.extra=1
 return true
}
// Only the card order is fixed. Practice uses the same rules and score calculation as a tour.
function rehearsal(){
 const g=fresh(21847)
 g.hand=[8,18,27,36,25,34,22,32]
 const draws=[0,10,23,11]
 g.deck=sequence(40).filter(c=>!g.hand.includes(c)&&!draws.includes(c)).concat(draws.reverse())
 return g
}
function lesson(g){
 const step=g.stage?4:g.phase==='recruit'?3:g.swaps<3?2:g.turns?1:0
 const targets=[[8,18],[22,32],[27,36,25,34,23],[],[]][step]
 const ready=targets.length===g.selected.length&&targets.every(c=>g.selected.includes(c))
 return {step,targets,ready,command:step===1?'swap':'play'}
}
module.exports={rules,ENCORE,PAY,SWAP_COST,goal,showNote,encoreNote,rerollCost,reroll,boost,highHand,bigShow,fmt,SUITS,SHOWS,TYPES,CATS,pop,rank,suit,sort,fresh,restore,evaluate,best,toggle,act,recruit,rehearsal,lesson}
