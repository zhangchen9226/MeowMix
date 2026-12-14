const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const player=require('../Douyin/player.js')
const M=require('../Douyin/mix.js')
const context=new Proxy({measureText:s=>({width:String(s).length*10}),createLinearGradient:()=>({addColorStop(){}})},{get(o,k){if(k in o)return o[k];return ()=>{}}})
const mock={getContext:()=>context}
let time=7300,cb,record,log=[],sounds=[]
Date.now=()=>time
const input={
 size:()=>({w:390,h:760,dpr:2}),log:s=>log.push(s),frame:fn=>{cb=fn;return 1},cancel:()=>cb=null,
 read:()=>record&&JSON.parse(JSON.stringify(record)),write:(k,obj)=>record=JSON.parse(JSON.stringify(obj)),
 play:name=>sounds.push(name),buzz(){},stop(){}
}
let run=player(input,mock,{})
function frame(n=100){time+=n;cb()}
function tap(x,y){run.start(x,y);run.release(x,y)}
assert.ok(log.at(-1).includes('ready | home'))
tap(192,545)
frame(610)
run.start(57,435,16);run.move(333,435,16);run.release(333,435,16)
assert.equal(record.run.selected.length,4)
tap(320,640);assert.equal(record.run.selected.length,0)
tap(320,640);assert.equal(record.run.selected.length,5)
tap(248,711);assert.equal(record.run.score,600);assert.equal(record.run.phase,'recruit')
frame(100);tap(167,373);assert.ok(!log.at(-1).includes('skip'))
frame(180);tap(167,373);assert.ok(log.at(-1).includes('skip'))
assert.equal(record.run.score,600);assert.equal(record.run.turns,1)
tap(136,283);tap(163,594)
assert.equal(record.run.stage,1);assert.equal(record.run.team.length,1)
frame(500)
tap(52,438);tap(216,714);frame(480)
const snap=JSON.stringify(record)
run.hide()
assert.equal(cb,null)
frameAfterHide()
function frameAfterHide(){time+=3700;run.show()}
assert.equal(JSON.stringify(record),snap)
run.hide();run=player(input,mock,{})
assert.equal(JSON.stringify(record),snap)
tap(195,545);assert.equal(JSON.stringify(record),snap)
frame(600);tap(354,29);tap(195,392);tap(273,450)
assert.ok(record.run.day);const daily=JSON.stringify(record.run)
frame(500);tap(56,431);tap(65,709);frame(350)
assert.equal(record.run.swaps,2)
tap(354,29);tap(195,392);tap(273,450)
assert.equal(JSON.stringify(record.run),daily)
tap(79,350);assert.ok(log.at(-1).includes('pack | pack'));tap(156,543)
tap(309,29);assert.ok(log.at(-1).includes('book | help'));tap(341,106)
tap(350,29);assert.ok(log.at(-1).includes('pause | menu'));tap(339,194)
tap(266,29);assert.equal(record.pref.mute,true)
for(const sound of new Set(sounds))assert.ok(fs.existsSync('Douyin/assets/'+sound+'.wav'))
// Exercise the self-contained preview runtime in a minimal host, with the same Canvas event contract.
const html=fs.readFileSync('Release/喵牌派对.html','utf8')
const scripts=html.split('<script>')[1].split('</script>')[0]
let active,loaded,storage,events={}
const virtual={...mock,getBoundingClientRect:()=>({left:0,top:0,width:390,height:760,bottom:760}),setPointerCapture(){},addEventListener:(s,f)=>events[s]=f}
const root={window:{devicePixelRatio:2},addEventListener:(s,f)=>events[s]=f,innerHeight:760,getComputedStyle:()=>({paddingTop:'0',paddingBottom:'0'}),
 document:{addEventListener(){},querySelector:s=>s==='canvas'?virtual:{remove(){loaded=true}},getElementById:()=>({})},
 localStorage:{getItem:()=>null,setItem:(k,v)=>storage=JSON.parse(v)},
 requestAnimationFrame:f=>{active=f;return 3},cancelAnimationFrame(){},console,Image:class {set src(s){assert.ok(s.startsWith('data:image/jpeg;base64,'));this.onload()}}}
vm.runInNewContext(scripts,root)
setImmediate(()=>{
 assert.ok(loaded);active()
 events.keydown({key:'Enter',preventDefault(){}})
 events.keydown({key:'h',preventDefault(){}})
 assert.equal(storage.run.selected.length,5)
 events.keydown({key:'Enter',preventDefault(){}})
 assert.equal(storage.run.score,600)
 console.log('Gestures, fast-forward, background, resume, daily reset, controls and packed HTML startup/input passed.')
})
const savedRun=M.fresh(717,true)
savedRun.selected.push(8,18)
const hosted={...root,document:{...root.document,querySelector:s=>s==='canvas'?virtual:{remove(){},classList:{add(){}}}}}
let updated
const ref={get:async()=>({exists:true,data:()=>({run:Object.freeze(savedRun),pref:{}})}),set:async data=>{updated=data}}
hosted.window={devicePixelRatio:2,claude:{use:async kind=>kind==='user'?{id:async()=>'self'}:{doc:()=>ref}}}
setImmediate(()=>{
 vm.runInNewContext(scripts,hosted)
 setImmediate(()=>{
  events.keydown({key:'Enter',preventDefault(){}})
  active()
  const event={isPrimary:true,button:0,clientX:326,clientY:646,pointerId:19}
  events.pointerdown(event);events.pointerup(event)
  setImmediate(()=>{
   assert.equal(updated.run.selected.length,0)
   assert.equal(savedRun.selected.length,2)
   console.log('Read-only hosted checkpoint can be resumed and edited.')
  })
 })
})
