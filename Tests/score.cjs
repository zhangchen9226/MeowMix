'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs')
const M=require('../Douyin/mix'),show=require('../Douyin/score'),player=require('../Douyin/player')
const copy=g=>JSON.parse(JSON.stringify(g))
function check(g,cards){
 const live=copy(g)
 g.selected=cards.slice().reverse();live.selected=g.selected.slice()
 assert.ok(M.act(live,'play'))
 const stamp=JSON.stringify(live),f=show(g,live),m=live.last
 assert.deepEqual(f.cards,g.hand.filter(x=>cards.includes(x)))
 const steps=f.beats.filter(b=>b.kind==='card')
 let base=m.base
 for(const [i,b] of steps.entries()){
  base+=M.rank(f.cards[i])
  assert.equal(b.pts,base)
  assert.equal(b.power,m.normal)
 }
 assert.equal(steps.length,cards.length)
 assert.equal(f.beats.filter(b=>b.kind==='bonus').length,m.details.length)
 assert.equal(f.beats.filter(b=>b.kind==='resonance').length,Number(m.boom))
 const last=f.beats.at(-1)
 assert.equal(last.time,f.drop);assert.equal(last.pts*last.power*m.factor,m.value)
 for(const [i,b] of f.beats.entries()){
  if(i)assert.ok(b.time-f.beats[i-1].time>=320)
  assert.ok(fs.existsSync('Douyin/assets/'+b.sound+'.wav'))
 }
 assert.equal(JSON.stringify(live),stamp)
 return f
}
const g=M.fresh(44,true)
const first=check(g,M.best(g))
assert.deepEqual(first.beats.map(b=>b.pts),[40,49,57,64,70,75,75,75])
assert.equal(first.duration,4360)
for(const version of [1,2]){
 const v=M.fresh(44,true,'',version)
 v.stage=5;v.mask=8;v.team=[1,2,6,7,9]
 const f=check(v,[8,18,27,5,14])
 assert.equal(f.m.details.length,version===2?6:5)
 if(version===2)assert.equal(f.m.value,4830)
 v.stage=3;v.team=[2,4,6];v.last={id:1}
 const lower=check(v,[8,18]);assert.equal(lower.beats.at(-2).sound,'down')
 for(let n=1;n<=5;n++)check(v,v.hand.slice(0,n))
}
let now=5000,tick,saved,run,clicks,tones
Date.now=()=>now
const ctx=new Proxy({measureText:()=>({width:40}),createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})})
function start(pref={},game=g){
 clicks=[];tones=[];saved=null
 run=player({size:()=>({w:390,h:760}),frame:fn=>{tick=fn;return 1},cancel(){},read:()=>({pref,run:copy(game)}),
  write:(_,v)=>saved=copy(v),play:s=>tones.push(s),stop(){},buzz:()=>clicks.push(now)}, {getContext:()=>ctx},{})
 run.keydown('Enter');tones=[]
}
function wait(ms){now+=ms;tick()}
function tap(x,y){run.start(x,y);run.release(x,y)}
function play(){run.keydown('Enter')}
function watch(f){
 const start=now
 play()
 for(const b of f.beats.slice(1))wait(start+b.time-now)
 wait(155);wait(f.duration-f.drop-155)
 assert.equal(saved.run.turns,1)
 return clicks.map(n=>n-start)
}
start()
assert.deepEqual(watch(first),[...first.beats.map(b=>b.time),first.drop+155])
assert.deepEqual(tones,[...first.beats.map(b=>b.sound),'win'])
assert.equal(saved.run.score,600)
start({mute:true});assert.equal(watch(first).length,9);assert.equal(tones.length,0)
start();run.keydown('Escape');tap(256,193);assert.ok(saved.pref.noBuzz)
const pref=saved.pref
start(pref);assert.equal(watch(first).length,0);assert.ok(tones.includes('blast'))
start();play();wait(710);play();wait(6000)
assert.equal(clicks.length,2);assert.equal(saved.run.score,600);assert.equal(saved.run.turns,1)
start();play();run.hide();now+=5000;run.show()
assert.equal(clicks.length,1);assert.equal(saved.run.score,600)
start({},M.fresh(6,true));run.start(57,436);run.move(333,436);run.release(333,436)
assert.equal(clicks.length,1)
wait(120);run.keydown('x');assert.equal(clicks.length,2)
const solo=M.fresh(4,true),normal=check(solo,[8])
start({},solo);assert.deepEqual(watch(normal),normal.beats.map(b=>b.time))
console.log('Card order, totals, six bonuses, penalties, feedback timing, skip, hide, swipe limiting and independent switches passed.')
