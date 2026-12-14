const scoreShow=require('../Douyin/score.js')
// Deterministic vertical capture. No platform UI, fake in-game totals, or separate trailer renderer.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs')
const M=require('../Douyin/mix.js'),painter=require('../Douyin/paint.js')
const w=780,h=1520
const canvas=createCanvas(w,h),ctx=canvas.getContext('2d')
ctx.scale(2,2)
const capture=process.argv.includes('--video')
const dir=process.argv[2]||'.build'
let index=0
function dump(name){
 if(capture)fs.writeFileSync(dir+'/'+String(index++).padStart(4,'0')+'.jpg',canvas.toBuffer('image/jpeg',93))
 else fs.writeFileSync(dir+'/'+name+'.png',canvas.toBuffer('image/png'))
}
async function render(){
 const art={}
 for(const id of ['cats','roof','encore'])art[id]=await loadImage('Douyin/assets/'+id+'.jpg')
 const draw=painter(ctx,art)
 const g=M.fresh(334,true)
 const ui={g,pref:{high:0,wins:0},offer:null,newCards:[]}
 function hit(cards){
  const before={...g,selected:cards,hand:g.hand.slice()}
  g.selected=cards.slice()
  M.act(g,'play')
  ui.fx=scoreShow(before,g)
 }
 function frame(ms,name){
  draw(ui,ms)
  dump(name)
 }
 if(!capture){
  hit(M.best(g))
  for(let t of [90,325,550,780,1170,1600,2250,2730,3500])frame(t,'fx'+t)
  M.recruit(g,g.offers[1])
  g.stage=4;g.team=[1,2,4,6,10]
  hit(M.best(g));frame(ui.fx.drop+575,'boss')
  return
 }
 const fps=30,sounds=[]
 function run(ms){for(let i=0;i<Math.ceil(ms*fps/1000);i++)frame(i*1000/fps)}
 function sound(id){sounds.push([index/fps,id])}
 function turn(cards){
  ui.fx=null;ui.newCards=[];run(475)
  for(const card of cards){
   M.toggle(g,card);sound('tap'+g.selected.length);run(132)
  }
  run(410)
  hit(cards)
  for(const beat of ui.fx.beats)sounds.push([index/fps+beat.time/1000,beat.sound])
  run(ui.fx.duration)
  ui.fx=null
  if(g.phase==='recruit')sound('win')
  run(720)
 }
 turn(M.best(g))
 ui.offer=g.offers[1];sound('tick');run(470)
 M.recruit(g,ui.offer);ui.offer=null;sound('swap')
 turn(M.best(g));run(320)
 fs.writeFileSync(dir+'/audio.json',JSON.stringify({sounds,time:index/fps}))
}
render()
