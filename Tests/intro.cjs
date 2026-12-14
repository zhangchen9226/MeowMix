const assert=require('node:assert/strict')
const player=require('../Douyin/player')
const M=require('../Douyin/mix')
const ctx=new Proxy({measureText:s=>({width:String(s).length*10}),createLinearGradient:()=>({addColorStop(){}})},
 {get(o,k){return k in o?o[k]:()=>{}}})
let time=5000,raf,record,run,log,stored=[]
const copy=x=>JSON.parse(JSON.stringify(x))
const host={
 size:()=>({w:390,h:760,dpr:2}),read:()=>copy(record),write:(_,v)=>{record=copy(v);stored.push(record)},
 frame:f=>{raf=f;return 1},cancel:()=>{raf=null},stop(){},play(){},buzz(){},log:t=>log=t
}
Date.now=()=>time
function launch(saved={}){
 record=copy(saved);stored=[]
 run=player(host,{getContext:()=>ctx},{})
 screen('home')
}
function wait(n=600){time+=n;raf()}
function tap(x,y){run.start(x,y);run.release(x,y)}
function swipe(x1,y1,x2,y2){run.start(x1,y1);run.move(x2,y2);run.release(x2,y2)}
function screen(name){assert.ok(log.includes('| '+name+'/'),log+' expected '+name)}
function teach(){
 tap(89,639);screen('practice0');wait()
 tap(148,555);tap(277,705)
 assert.ok(log.includes('practice0/1/0/0/0/4/3'))
 swipe(60,436,149,436);assert.ok(log.includes('/2/60/'))
 tap(88,711);tap(260,710);wait(2550);screen('practice1')
 swipe(52,551,151,551);tap(82,715);wait();screen('practice2')
 assert.ok(log.includes('/60/0/0/3/2/'))
 swipe(56,431,336,431);tap(53,549);assert.ok(log.includes('/5/560/'))
 tap(256,710);wait(4400);screen('practice3')
 assert.ok(log.includes('/620/0/0/2/2/'))
 tap(168,602);screen('practice3')
 tap(140,374);tap(178,606);screen('practice4')
 assert.equal(record.pref.trained,true)
}
launch();tap(350,720);screen('help');tap(340,106);screen('home')
teach();assert.equal(record.run,null);assert.equal(record.pref.high,0)
tap(127,679);screen('practice0');tap(328,29);screen('home')
tap(201,550);screen('play');assert.equal(record.run.stage,0)
tap(354,29);tap(187,520);screen('home')
const formal=copy(record.run)
tap(100,648);tap(57,435);run.hide();assert.deepEqual(record.run,formal)
launch(record);tap(188,540);assert.deepEqual(record.run,formal)
tap(354,29);tap(188,520);tap(280,635);screen('checkDaily')
tap(341,285);screen('home');assert.deepEqual(record.run,formal)
tap(195,717);screen('checkNew');tap(97,450);screen('home')
const phases={}
const tour=M.fresh(905,true)
tour.selected=M.best(tour);phases.play=copy(tour)
M.act(tour,'play');phases.recruit=copy(tour)
for(const [phase,g] of Object.entries(phases)){
 const offer=g.offers[1]??null
 launch({run:g,pref:{high:687,wins:7},offer})
 teach();tap(161,605);screen(phase)
 for(const entry of stored){
  assert.deepEqual(entry.run,g)
  assert.equal(entry.offer,offer)
  assert.equal(entry.pref.high,687)
  assert.equal(entry.pref.wins,7)
 }
}
launch();run.keydown('t');wait();run.keydown('1');run.keydown('2');run.keydown('Enter');wait(350)
run.keydown(' ');screen('practice1');run.keydown('Escape');screen('home')
tap(280,635);screen('play');assert.ok(record.run.day)
console.log('Home, practice scoring, replay, interrupted practice, exit, keyboard, daily, confirmation and existing play/recruit saves passed.')
