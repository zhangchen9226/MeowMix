const assert=require('node:assert/strict')
const M=require('../Douyin/mix')
let g=M.fresh(42,true)
const combos=[[9],[8,18],[8,18,22,32],[8,18,28,7],[8,27,36,5,14],[0,3,4,8,9],[7,17,27,8,18],[7,17,27,37,8],[5,6,7,8,9]]
combos.forEach((cards,i)=>assert.equal(M.evaluate(g,cards).id,i))
assert.equal(M.evaluate(g,[8,18]).value,60)
assert.equal(M.evaluate(g,M.best(g)).value,600)
assert.equal(M.evaluate(g,[8,18,22,32]).value,264)
assert.equal(M.toggle(g,111),false)
assert.equal(M.act(g,'play'),false)
assert.equal(M.act(g,'swap'),false)
assert.equal(M.act(g,'hint'),true)
assert.equal(M.act(g,'hint'),false)
assert.equal(M.toggle(g,18),false)
assert.equal(M.act(g,'clear'),true)
g.selected=[8,18];M.act(g,'play')
assert.equal(g.mask,3)
g.selected=[22,32]
assert.equal(M.evaluate(g).factor,2)
M.act(g,'play')
assert.equal(g.mask,0)
assert.equal(g.score,132)
const cp=o=>JSON.parse(JSON.stringify(o))
assert.deepEqual(M.restore(cp(g)),g)
assert.equal(M.restore({...g,deck:g.hand}),null)
assert.equal(M.restore({...g,hand:g.hand.slice(1)}),null)
assert.deepEqual(M.fresh(240),M.fresh(240))
g=M.fresh(348,true)
for(let i=0;i<3;i++){g.selected=g.hand.slice(0,4);M.act(g,'swap')}
g.selected=[g.hand[0]];assert.equal(M.act(g,'swap'),false)
assert.equal(g.score,0);assert.equal(g.plays,4);assert.equal(g.mask,0)
g=M.fresh(842,true)
for(let i=0;i<4;i++){
 g.selected=[g.hand[0]];M.act(g,'play')
}
assert.equal(g.phase,'lost');assert.equal(M.act(g,'hint'),false)
g=M.fresh(990)
g.stage=3;g.last={id:0};assert.equal(M.evaluate(g,[1]).mult,1)
g.stage=5;g.mask=7;assert.equal(M.evaluate(g,[34]).factor,3)
g.team=[7,10,6,11];g.stage=4;g.swaps=1
const v=M.evaluate(g,[8,18,27,22,32])
assert.equal(v.chips,20+24+32+28)
assert.equal(v.mult,3+1+3)
// Only cards participating in the evaluated hand score rank points and per-card suit/small bonuses.
{
 const s=M.fresh(101)
 const single=M.evaluate(s,[1,18,24])
 assert.equal(single.id,0);assert.deepEqual(single.scored,[18]);assert.equal(single.sum,9)
 const pair=M.evaluate(s,[8,18,27,5,14])
 assert.equal(pair.id,1);assert.deepEqual(pair.scored,[8,18]);assert.equal(pair.sum,18)
 const twoPair=M.evaluate(s,[8,18,27,22,32])
 assert.equal(twoPair.id,2);assert.deepEqual(twoPair.scored,[8,18,22,32]);assert.equal(twoPair.sum,24)
 const trips=M.evaluate(s,[8,18,28,7,1])
 assert.equal(trips.id,3);assert.deepEqual(trips.scored,[8,18,28]);assert.equal(trips.sum,27)
 const quads=M.evaluate(s,[7,17,27,37,0])
 assert.equal(quads.id,7);assert.deepEqual(quads.scored,[7,17,27,37]);assert.equal(quads.sum,32)
 for(const [cards,id,sum] of [
  [[8,27,36,5,14],4,35],[[0,3,4,8,9],5,29],[[7,17,27,8,18],6,42],[[5,6,7,8,9],8,40]
 ]){
  const r=M.evaluate(s,cards)
  assert.equal(r.id,id);assert.equal(r.scored.length,5);assert.equal(r.sum,sum)
 }
 // Stage 1 心动电台 only counts scoring heart cards, not heart kickers.
 s.stage=1;s.team=[]
 assert.equal(M.evaluate(s,[18,28,0]).chips,12+18)
 assert.equal(M.evaluate(s,[8,18,1]).chips,12+18+10)
 // All 4 suits in one hand with kickers must not trigger 跨手合拍 when mask starts at 0.
 assert.equal(M.evaluate(s,[8,18,22,33]).relay,false)
 // Per-card partner bonuses (心动姐/电音仔/追星喵/节奏黑/泡泡糖) only count scoring cards.
 s.stage=0;s.team=[0,1,2,3,11]
 const m1=M.evaluate(s,[18,0,21,32])
 assert.deepEqual(m1.details,[['电音仔',20,0]])
 assert.equal(m1.chips,5+9+20);assert.equal(m1.mult,1)
 const m2=M.evaluate(s,[2,12,23,34,0])
 assert.deepEqual(m2.details,[['心动姐',0,2],['电音仔',20,0],['泡泡糖',28,0]])
 assert.equal(m2.chips,12+6+20+28);assert.equal(m2.mult,2+2)
 const m3=M.evaluate(s,[7,17,27,37,0])
 assert.deepEqual(m3.details,[['心动姐',0,2],['电音仔',20,0],['追星喵',0,2],['节奏黑',20,0]])
 assert.equal(m3.chips,76+32+20+20);assert.equal(m3.mult,7+2+2)
 // Non-per-card bonuses still follow selected card count / resonance / same-rank rules.
 s.stage=2;s.team=[4,5,6,7,8,9,10];s.swaps=2
 const m4=M.evaluate(s,[8,18,22])
 assert.equal(m4.boom,true);assert.equal(m4.chips,12+18+24+40);assert.equal(m4.mult,2+4+2+3+5+2)
 const m5=M.evaluate(s,[8,18,22,33,1])
 assert.equal(m5.boom,true);assert.equal(m5.chips,12+18+24+32+40);assert.equal(m5.mult,2+2+3+2)
}
let wins=0
for(let i=1;i<=250;i++){
 g=M.fresh(37519*i)
 while(g.phase==='play'){
  g.selected=M.best(g)
  if(g.swaps>0&&(i+g.turns*17+g.swaps)%3===0){
   M.act(g,'swap')
  }else{
   const points=g.points,score=M.evaluate(g).value
   M.act(g,'play')
   assert.equal(points+score,g.points)
  }
  assert.deepEqual(M.restore(cp(g)),g)
  if(g.phase==='recruit'){
   assert.equal(new Set(g.team.concat(g.offers)).size,g.team.length+3)
   assert.equal(M.recruit(g,110),false)
   assert.equal(M.recruit(g,g.offers[i%3]),true)
   assert.equal(g.score,0);assert.equal(g.mask,0)
   assert.equal(g.plays,g.stage===4?3:4)
  }
 }
 if(g.phase==='won')wins++
}
assert.ok(wins>0&&wins<250)
console.log('9 hands, 12 partners, scoring, exhaustion, invalid actions, restore and 250 seeded runs passed.',wins,'wins')
