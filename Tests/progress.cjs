'use strict'
// Encore levels and cheer coins: rules, saves, the recruit shop and the home level picker.
const assert=require('node:assert/strict')
const M=require('../Douyin/mix')
const player=require('../Douyin/player')
const copy=o=>JSON.parse(JSON.stringify(o))

// Goals and swaps per level. Old version 1 saves keep their own goal table.
assert.deepEqual(M.ENCORE.map((_,lv)=>M.goal(M.fresh(1,false,'',2,lv),0)),[360,500,580,580,650,720])
assert.equal(M.goal(M.fresh(1,false,'',2,5),5),17600)
assert.equal(M.goal(M.fresh(1,false,'',1,1),5),8610)
assert.equal(M.fresh(1,false,'',2,2).swaps,3)
assert.equal(M.fresh(1,false,'',2,3).swaps,2)
assert.equal(M.fresh(1,false,'',2,5).plays,4)
assert.equal(M.encoreNote(0),'标准目标')
const finale=M.fresh(1,false,'',2,3);finale.stage=4
assert.equal(M.showNote(finale,5),'合拍可翻 3 倍，限换 1 次')
finale.level=2;assert.equal(M.showNote(finale,5),'合拍可翻 3 倍，限换 2 次')
assert.equal(M.encoreNote(3),'目标 +60%，每场少 1 次换牌')
// On the last break the shop can raise the finale allowance above its base.
const boosted=M.fresh(3,false,'',2,3)
Object.assign(boosted,{stage:4,phase:'recruit',coins:5,offers:[1,2,3]})
assert.equal(M.boost(boosted),true)
assert.equal(M.showNote(boosted,5),'合拍可翻 3 倍，限换 2 次')
M.recruit(boosted,1)
assert.equal(boosted.swaps,2)
assert.equal(M.showNote(boosted),'合拍可翻 3 倍，还可换 2 次')
boosted.selected=boosted.hand.slice(0,1);M.act(boosted,'swap')
assert.equal(M.showNote(boosted),'合拍可翻 3 倍，还可换 1 次')

// On the seventh action the paid swap may need more than the two undrawn cards.
const thin=M.fresh(5,true)
thin.selected=M.best(thin);M.act(thin,'play');M.boost(thin);M.recruit(thin,thin.offers[0])
for(const op of ['play','play','play','swap','swap','swap']){
 thin.selected=thin.hand.slice(0,5);assert.ok(M.act(thin,op))
}
assert.equal(thin.swaps,1);assert.equal(thin.deck.length,2)
const discarded=thin.hand.slice(0,5),remaining=thin.deck.slice()
thin.selected=discarded.slice()
assert.ok(M.act(thin,'swap'))
assert.equal(thin.swaps,0);assert.equal(thin.plays,1)
assert.ok(remaining.every(c=>thin.hand.includes(c)))
assert.ok(discarded.every(c=>!thin.hand.includes(c)))
assert.deepEqual(M.restore(copy(thin)),thin)

// The guided first deal clears 360 with one hand: 3 plays, 3 swaps and a 1.5× overshoot remain.
let g=M.fresh(42,true)
assert.equal(M.reroll(g),false);assert.equal(M.boost(g),false)
g.selected=M.best(g);M.act(g,'play')
assert.equal(g.phase,'recruit');assert.deepEqual(g.payout,[3,3,2]);assert.equal(g.coins,11)
const first=g.offers.slice()
assert.equal(M.rerollCost(g),3)
assert.ok(M.reroll(g));assert.equal(g.coins,8);assert.equal(M.rerollCost(g),4)
assert.ok(g.offers.every(k=>!first.includes(k)&&!g.team.includes(k)))
assert.equal(new Set(g.offers).size,3)
assert.ok(M.boost(g));assert.equal(g.coins,3);assert.equal(g.extra,1)
assert.equal(M.boost(g),false);assert.equal(M.reroll(g),false)
assert.deepEqual(M.restore(copy(g)),g)
assert.ok(M.recruit(g,g.offers[0]))
assert.equal(g.swaps,4);assert.equal(g.extra,0);assert.equal(g.payout,null);assert.equal(g.coins,3)
// A later break resets the reroll price, and the same choices replay the same offers.
const twin=M.fresh(42,true)
twin.selected=M.best(twin);M.act(twin,'play');M.reroll(twin);M.boost(twin);M.recruit(twin,twin.offers[0])
assert.deepEqual(twin,g)
g.selected=M.best(g);g.score=5000;M.act(g,'play')
assert.equal(g.phase,'recruit');assert.equal(g.rerolls,0);assert.equal(M.rerollCost(g),3)
assert.equal(g.payout[2],M.PAY.over)

// Saves from before this change load at the standard level, keep their key order and are validated.
const old=copy(M.fresh(77,false,'',2))
for(const k of ['level','coins','extra','rerolls','payout'])delete old[k]
const loaded=M.restore(copy(old))
assert.deepEqual(Object.keys(loaded).slice(0,Object.keys(old).length),Object.keys(old))
assert.equal(loaded.level,0);assert.equal(loaded.coins,0);assert.equal(loaded.payout,null)
for(const bad of [{level:6},{level:-1},{level:1.5},{coins:-2},{coins:'9'},{extra:2},{payout:[1,2]},{payout:'x'}])
 assert.equal(M.restore({...copy(old),...bad}),null,JSON.stringify(bad))

// A mock host that records painted strings, the last log line and the save.
let time=9000,next,saved,run,logs=[],sounds=[]
Date.now=()=>time
const strings=[]
const ctx=new Proxy({measureText:t=>({width:String(t).length*14}),fillText(t){strings.push(String(t))},createLinearGradient:()=>({addColorStop(){}})},
 {get(o,k){return k in o?o[k]:()=>{}}})
function start(data={}){
 saved=copy(data);strings.length=0
 run=player({size:()=>({w:390,h:760,dpr:2}),read:()=>copy(saved),write:(_,s)=>saved=copy(s),
  frame:fn=>{next=fn;return 1},cancel(){},buzz(){},log:s=>logs.push(s),play:id=>sounds.push(id),stop(){}},{getContext:()=>ctx},{})
}
const tap=(x,y)=>{run.start(x,y);run.release(x,y)}
const press=(...keys)=>keys.forEach(k=>run.keydown(k))
const wait=n=>{time+=n;next()}
const fresh=()=>{strings.length=0;time+=400;next()}
const has=t=>assert.ok(strings.includes(t),t+' not painted')

// Home picker: hidden until a level is unlocked, clamped to the unlocked range, ignored for the daily.
start({pref:{unlocked:0}});fresh();has('六场巡演  ·  十二只助演猫')
start({pref:{unlocked:2,level:0}});fresh();has('标准难度');has('已解锁 2 / 5')
tap(273,720);assert.equal(saved.pref.level,1);fresh();has('安可 1  ·  目标 +40%')
press('ArrowRight');assert.equal(saved.pref.level,2)
press('ArrowRight');assert.equal(saved.pref.level,2);fresh();has('通关当前难度，解锁下一档')
press('ArrowLeft');press('ArrowRight');assert.equal(saved.pref.level,2)
press('Enter');assert.equal(saved.run.level,2);assert.equal(saved.run.tutorial,false)
wait(600);fresh();has('/ 580');has('安可 2')
press('Escape');fresh();has('自由演出  ·  第 1 场  ·  安可 2')
tap(185,390);press('Enter');assert.ok(saved.run.day);assert.equal(saved.run.level,0)

// Recruit shop. Coins come from the save, prices and tips follow the purse.
g=M.fresh(42,true);g.selected=M.best(g);M.act(g,'play')
const legacyRecruit=copy(g)
for(const k of ['level','coins','extra','rerolls','payout'])delete legacyRecruit[k]
start({run:legacyRecruit});press('Enter');wait(600);fresh()
has('旧存档续玩');has('从下一场过关开始结算应援币')
assert.equal(saved.run.coins,0);assert.ok(!strings.includes('结余应援币  +0'))
start({run:g});press('Enter');wait(600);fresh()
has('结余应援币  +11');has('剩 3 次出牌 +6  ·  剩 3 次换牌 +3  ·  爆场 +2');has('换一批候选');has('下场换牌 +1')
has('下一场  ·  心动电台   /   1,100 热度')
press('2');const picked=saved.offer
tap(110,490);assert.equal(saved.run.coins,8);assert.notEqual(saved.run.offers[1],picked);assert.equal(saved.offer,null)
press('x');assert.equal(saved.run.extra,1);assert.equal(saved.run.coins,3)
press('x');fresh();has('这次休息已经买过了')
press('r');fresh();has('应援币不够，换一批需要 4 币');assert.equal(saved.run.coins,3)
tap(136,256);tap(163,594);assert.equal(saved.run.stage,1);assert.equal(saved.run.swaps,4)

// Winning unlocks the next level. Enter starts it on a new deal with the current rules.
const top=M.fresh(8,false,'',2,0)
top.stage=5;top.team=[9,10,11,6,8];top.score=M.goal(top)-1;top.plays=1;top.selected=[top.hand[0]]
start({run:top,pref:{wins:3}});press('Enter','Enter');wait(require('../Douyin/score')(top,saved.run).duration);fresh()
assert.equal(saved.run.phase,'won');assert.equal(saved.pref.unlocked,1);assert.equal(saved.pref.wins,4)
has('挑战安可 1');has('已解锁安可 1  ·  目标 +40%')
press('Enter');assert.equal(saved.run.level,1);assert.equal(saved.run.stage,0);assert.equal(saved.pref.level,1)
assert.notEqual(saved.run.seed,top.seed)
// The highest level has no further encore, so Enter replays the same deal.
const peak=M.fresh(8,false,'',2,5)
peak.stage=5;peak.team=[9,10,11,6,8];peak.score=M.goal(peak)-1;peak.plays=1;peak.selected=[peak.hand[0]]
start({run:peak,pref:{unlocked:5,level:5}});press('Enter','Enter');wait(require('../Douyin/score')(peak,saved.run).duration);fresh()
assert.ok(!strings.some(t=>t.startsWith('挑战安可')));has('再战同一局')
press('Enter');assert.equal(saved.run.level,5);assert.equal(saved.run.seed,peak.seed)

// The rehearsal keeps its shop-free recruit page.
const lesson=M.rehearsal()
for(let i=0;i<3;i++){const l=M.lesson(lesson);lesson.selected=l.targets;M.act(lesson,l.command)}
assert.equal(lesson.phase,'recruit')
strings.length=0
const buttons=require('../Douyin/paint')(ctx,{})({g:lesson,practice:true,pref:{},newCards:[],offer:null},time)
has('先选喜欢的助演，再点下方按钮确认')
assert.ok(!strings.includes('换一批候选')&&!buttons.some(b=>b.id==='reroll'||b.id==='boost'))
console.log('Encore goals and swaps, coin payouts, reroll and swap purchases, old saves, home picker, recruit shop and encore unlock passed.')
