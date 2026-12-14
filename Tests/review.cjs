'use strict'
const scoreShow=require('../Douyin/score.js')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const M=require('../Douyin/mix')
const player=require('../Douyin/player')
const painter=require('../Douyin/paint')
const copy=o=>JSON.parse(JSON.stringify(o))
let time=5000
Date.now=()=>time
const strings=[],scales=[],sounds=[],logs=[],colors=new Map()
const ctx=new Proxy({measureText:t=>({width:t.length*14}),fillText(t){strings.push(t);colors.set(t,this.fillStyle)},
 scale:(x,y)=>scales.push([x,y]),createLinearGradient:()=>({addColorStop(){}})},
 {get(o,k){return k in o?o[k]:()=>{}}})
const canvas={getContext:()=>ctx}
let saved,run,next
function start(data={},w=390,h=760,top=0,bottom=0){
 saved=copy(data);scales.length=0
 run=player({size:()=>({w,h,dpr:2,top,bottom}),read:()=>copy(saved),write:(_,s)=>saved=copy(s),
  frame:fn=>{next=fn;return 1},cancel(){},buzz(){},log:s=>logs.push(s),play:id=>sounds.push(id),stop(){}},canvas,{})
}
function tap(x,y){run.start(x,y);run.release(x,y)}
function wait(n){time+=n;next()}
function press(...keys){for(const k of keys)run.keydown(k)}
function has(t){assert.ok(strings.includes(t),t)}
function screen(t){assert.ok(logs.at(-1).includes('| '+t+'/'),logs.at(-1))}
for(const [w,h,top,bottom] of [[399,678,0,0],[393,852,103,31],[768,1024,23,14],[360,640,0,0],[1024,600,0,0]]){
 start({},w,h,top,bottom)
 const s=Math.min(w/390,(h-top-bottom)/760)
 assert.deepEqual(scales[1],[s,s])
 const hit=(x,y)=>tap((w-s*390)/2+x*s,top+(h-top-bottom-s*760)/2+y*s)
 hit(195,545);screen('play');wait(600)
 hit(57,435);assert.deepEqual(saved.run.selected,[8])
 hit(310,29);screen('help');hit(6,360);screen('play')
 assert.deepEqual(saved.run.selected,[8])
}
start({pref:{high:3264}});assert.match(run.shareTitle(),/3,264 热度/)
press('H');assert.equal(colors.get('同色'),colors.get('葫芦'));assert.notEqual(colors.get('顺子'),colors.get('同色'))
press('Escape','T');screen('practice0')
strings.length=0;press('8');has('选中亮起的牌就好')
tap(210,27);assert.ok(saved.pref.mute)
tap(210,27);assert.equal(saved.pref.mute,false)
tap(254,27);screen('help');tap(6,230);screen('practice0')
press('Escape','Enter');wait(500)
has('找出 5 到 9 的四色顺子')
press('1','2','3','4','5','6');has('最多只能选 5 张')
assert.deepEqual(sounds.slice(-5),['tap1','tap2','tap3','tap4','tap5'])
press('1');assert.equal(sounds.at(-1),'tick')
press('Backspace','H');assert.equal(M.evaluate(saved.run).value,600)
press('X');assert.equal(saved.run.swaps,2);wait(500)
press('Escape');tap(185,455);screen('checkNew');press(' ');screen('checkNew');tap(11,90);screen('menu')
tap(185,455);press('Enter');screen('play');assert.equal(saved.run.swaps,3)
press('Escape');tap(185,390);press(' ');screen('checkDaily');press('Escape');screen('menu')
tap(185,390);press('Enter');assert.ok(saved.run.day)
const flush=M.fresh(8)
while(flush.stage<5){
 while(flush.phase==='play'){flush.selected=M.best(flush);M.act(flush,'play')}
 assert.ok(M.recruit(flush,flush.offers[0]))
}
flush.selected=[29,27,26,24,23]
const score=M.evaluate(flush)
assert.equal(score.id,5);assert.equal(score.boom,false);assert.equal(score.value,2620)
start({run:flush});press('Enter','Enter')
assert.equal(saved.run.phase,'play');assert.equal(sounds.at(-1),'combo')
wait(1621);assert.match(logs.at(-1),/喵牌 play /)
const length=scoreShow(flush,saved.run).duration
assert.ok(length>3500)
wait(length-1622);assert.match(logs.at(-1),/喵牌 play /)
wait(1);assert.match(logs.at(-1),/喵牌 settle /)
const fresh=M.fresh(15,true,'',1)
assert.equal(M.restore(copy(fresh)).version,1)
for(const phase of ['won','lost']){
 const g=copy(fresh)
 g.plays=1;g.selected=phase==='lost'?[8]:M.best(g)
 if(phase==='won'){g.stage=5;g.team=[0,1,2,3,4];g.score=6149}
 start({run:g});press('Enter','Enter')
 const title=phase==='won'?'六场全通关':'演出结束'
 const end=scoreShow(g,saved.run).duration
 strings.length=0;wait(Math.floor(end*.94));assert.ok(!strings.includes(title))
 const fade=Math.ceil(end*.06)
 wait(fade-60);has(title);assert.match(logs.at(-1),/喵牌 play /)
 wait(60);assert.match(logs.at(-1),/喵牌 settle /)
 assert.equal(saved.run.phase,phase)
 tap(4,300);assert.equal(saved.run.phase,phase)
 // After a win the encore button takes Enter. 再战同一局 moves to the left of the second row.
 if(phase==='won'){assert.equal(saved.pref.unlocked,1);has('挑战安可 1');tap(87,596)}
 else press('Enter')
 assert.equal(saved.run.version,1);assert.deepEqual(saved.run.hand,fresh.hand)
 assert.deepEqual(saved.run.deck,fresh.deck);assert.equal(saved.run.level,0)
}
for(const version of [1,2]){
 const g=M.fresh(213,false,'',version)
 g.stage=5;g.team=[5,6,8,9,10];g.swaps=2
 const m=M.evaluate(g,[9,19,35])
 assert.equal(m.boom,version===2)
 assert.equal(m.factor,version===2?3:1)
 assert.equal(m.chips,version===2?12+26+24+40:12+26+18)
 assert.equal(m.mult,version===2?2+3+5+2:2+4+6+2)
 assert.equal(M.rules(g).SHOWS[5][1],version===1?6150:8800)
 assert.equal(M.evaluate(g,[9,19,35,34]).boom,false)
 assert.equal(M.evaluate(g,[1,3,5,8,9]).normal,version===1?5:8)
}
for(const version of [1,2]){
 const g=M.fresh(15,true,'',version)
 g.mask=7
 assert.equal(M.evaluate(g,[31]).relay,false)
 g.stage=2
 const linked=M.evaluate(g,[31])
 assert.equal(linked.relay,version===2)
 assert.equal(linked.mult,version===2?8:5)
 assert.equal(M.evaluate(g,[1,12,23,34]).relay,false)
 g.team=[8,9];g.mask=1
 g.selected=[18,27]
 const m=M.evaluate(g)
 assert.equal(m.assisted,version===2)
 assert.equal(m.relay,false)
 M.act(g,'play')
 assert.equal(g.mask,version===2?0:7)
 assert.equal(g.score,m.value)
}
const stage=painter(ctx,{})
const game=M.fresh(711,true);game.last={name:'对子',id:1};game.stage=3;game.selected=[8,18]
strings.length=0
stage({g:game,pref:{},newCards:[]},time)
has('上手 · 对子');has('重复 -1')
const lesson=M.rehearsal()
for(let i=0;i<2;i++){const l=M.lesson(lesson);lesson.selected=l.targets;M.act(lesson,l.command)}
lesson.selected=M.lesson(lesson).targets
const before=copy(lesson)
M.act(lesson,'play')
strings.length=0
const fx=scoreShow(before,lesson)
const buttons=stage({g:lesson,fx,practice:true,pref:{},newCards:[],offer:null},fx.duration-40)
has('挑一只助演猫');assert.equal(buttons.length,0)
console.log('Layout, hit testing, dialogs, lesson transitions, keys, repeat penalties, old saves and both scoring tables passed.')

async function hosts(){
 const js=fs.readFileSync('Release/喵牌派对.html','utf8').split('<script>')[1].split('</script>')[0]
 const turn=()=>new Promise(r=>setImmediate(r))
 const played=[],events={}
 const root={window:{AudioContext:class{
   createBuffer(ch,n,rate){assert.equal(ch,1);assert.equal(rate,24000);const data=new Float32Array(n);return {getChannelData:()=>data,data}}
   createBufferSource(){return {connect(){},stop(){},start(){played.push(this.buffer.data)}}}
  }},atob,addEventListener:(s,f)=>events[s]=f,innerHeight:760,getComputedStyle:()=>({paddingTop:0,paddingBottom:0}),
  document:{querySelector:s=>s==='canvas'?{...canvas,getBoundingClientRect:()=>({left:0,top:0,width:390,height:760,bottom:760}),
   addEventListener:(s,f)=>events[s]=f}:{remove(){}},getElementById:()=>({}),addEventListener(){}},
  localStorage:{getItem:()=>null,setItem(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){},console,
  Image:class{set src(v){this.onload()}}}
 vm.runInNewContext(js,root);await turn()
 const key=key=>events.keydown({key,preventDefault(){}})
 key('Enter')
 assert.equal(played.length,1)
 const wave=fs.readFileSync('Douyin/assets/swap.wav')
 assert.equal(played[0].length,(wave.length-44)/2)
 for(let i=0;i<played[0].length;i++)assert.equal(played[0][i],wave.readInt16LE(44+2*i)/32768)
 key('H');key('X');assert.equal(played.length,3)
 let host,share,hide,show,peak=0,alive=0
 const contexts=[],resets=[]
 const tt={createCanvas:()=>canvas,createImage:()=>new root.Image(),onShareAppMessage:cb=>share=cb,showShareMenu(){},
  onTouchStart(){},onTouchMove(){},onTouchEnd(){},onTouchCancel(){},onHide:cb=>hide=cb,onShow:cb=>show=cb,
  createInnerAudioContext(){
   peak=Math.max(peak,++alive)
   const a={paused:true,currentTime:0,stop(){this.paused=true;this.currentTime=0},
    seek(t){resets.push(t);this.currentTime=t},
    play(){assert.equal(this.currentTime,0);played.push(this.src);this.paused=false},destroy(){alive--}}
   contexts.push(a);return a
  }}
 vm.runInNewContext(fs.readFileSync('Douyin/game.js','utf8'),{tt,console,require:()=>h=>{
  host=h;return {hide(){h.stop()},show(){},shareTitle:()=> '分享测试'}
 }})
 await turn()
 assert.equal(share({channel:'invite'}).title,'分享测试')
 for(const id of ['tick','swap']){
  const a=contexts.find(s=>s.src==='assets/'+id+'.wav')
  host.play(id)
  a.paused=true;a.currentTime=.09
  host.play(id);assert.equal(a.paused,false);assert.equal(a.currentTime,0)
  a.paused=true;a.currentTime=.09;a.seek=()=>{throw Error('seek unsupported')}
  host.play(id);assert.equal(a.paused,false);assert.equal(a.currentTime,0)
 }
 assert.deepEqual(resets,[0,0])
 for(let i=0;i<3;i++)for(const f of fs.readdirSync('Douyin/assets').filter(f=>f.endsWith('.wav'))){
  host.play(f.slice(0,-4));assert.equal(played.at(-1),'assets/'+f)
 }
 assert.equal(peak,8);hide();assert.equal(alive,0);show();assert.equal(alive,3);hide();assert.equal(alive,0)
 console.log('Packed Web first key and PCM samples, mini-game audio cap and release, passive share callback passed in mock hosts.')
}
hosts().catch(e=>{console.error(e);process.exitCode=1})
