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
assert.equal(v.chips,20+32+32+28)
assert.equal(v.mult,3+1+3)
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
