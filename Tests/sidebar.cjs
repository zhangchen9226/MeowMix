'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const M=require('../Douyin/mix'),player=require('../Douyin/player')
const game=fs.readFileSync('Douyin/game.js','utf8')
const copy=o=>structuredClone(o)
async function check(){
 let next,show,hide,down,up,checks=[],jumps=[],frame=[],broken=false
 const ctx=new Proxy({measureText:t=>({width:t.length*14}),fillText:t=>frame.push(t),createLinearGradient:()=>({addColorStop(){}})},
  {get(o,k){return k in o?o[k]:()=>{}}})
 const run=M.fresh(513,true)
 run.selected=M.best(run);M.act(run,'play')
 let saved={run,pref:{high:600},offer:run.offers[1]}
 const tt={
  getSystemInfoSync:()=>({windowWidth:390,windowHeight:763,pixelRatio:1}),
  createCanvas:()=>({getContext:()=>ctx}),createImage:()=>({set src(v){this.onload()}}),
  onTouchStart:f=>down=f,onTouchEnd:f=>up=f,onTouchMove(){},onTouchCancel(){},onShow:f=>show=f,onHide:f=>hide=f,
  getStorageSync:()=>copy(saved),setStorageSync:(_,o)=>{if(broken)throw Error('full');saved=copy(o)},
  checkScene:o=>{assert.equal(o.scene,'sidebar');checks.push(o)},navigateToScene:o=>{assert.equal(o.scene,'sidebar');jumps.push(o)}
 }
 const boot=async()=>{vm.runInNewContext(game,{tt,console:{log(){},error:console.error},require:()=>player,
  requestAnimationFrame:f=>{next=f;return 1},cancelAnimationFrame(){}});await new Promise(r=>setImmediate(r))}
 const tap=(x,y)=>{frame=[];const e={changedTouches:[{clientX:x,clientY:y+3}]};down(e);up(e)}
 const entry=()=>tap(324,424),go=()=>tap(195,501),returnVia=p=>{hide();show(p);checks.at(-1).success({isExist:true});next()}
 const has=t=>assert.ok(frame.includes(t),t+' not drawn: '+frame.slice(-12))
 await boot()
 assert.ok(checks.length);checks.at(-1).success({isExist:false});next()
 assert.ok(!frame.includes('侧边栏有礼'));assert.equal(jumps.length,0)
 returnVia({});entry();has('去首页侧边栏');tap(340,232);has('继续巡演')
 entry();go();assert.equal(jumps.length,1);jumps[0].fail();next();has('去首页侧边栏')
 go();assert.equal(jumps.length,2)
 returnVia({scene:'021036'});has('领取金唱片')
 returnVia({scene:'020001'});entry();has('去首页侧边栏')
 go();returnVia({launch_from:'homepage',location:'sidebar_card'});has('领取金唱片')
 broken=true;go();assert.ok(!saved.pref.goldDisc);broken=false;go();assert.equal(saved.pref.goldDisc,true)
 assert.deepEqual(saved.run,run);assert.equal(saved.offer,run.offers[1]);assert.equal(saved.pref.high,600)
 entry();has('金唱片已装备');go();assert.equal(jumps.length,3)
 await boot();checks.at(-1).success({isExist:true});next();entry();has('金唱片已装备')
 assert.deepEqual(saved.run,run)
 console.log('Douyin sidebar visibility, navigation, failed jump, hot return, wrong scene, reward, storage failure, persistence and saved recruit isolation passed.')
}
check().catch(e=>{console.error(e);process.exitCode=1})
