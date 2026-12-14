// Reproduce a first visit and the real tutorial using only screen gestures and a frame clock.
const fs=require('node:fs')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const player=require('../Douyin/player')
const dir=process.argv[2],fps=30
async function render(){
 const art={}
 for(const name of ['cover','roof','cats','encore'])art[name]=await loadImage('Douyin/assets/'+name+'.jpg')
 const canvas=createCanvas(780,1520),ctx=canvas.getContext('2d')
 const sounds=[]
 let index=0,next,log='',lastTap
 const host={
  size:()=>({w:390,h:760,dpr:2}),read:()=>null,write(){},
  frame:fn=>{next=fn;return 1},cancel(){},stop(){},play:id=>sounds.push([index/fps,id]),
  log:s=>{log=s},buzz(){}
 }
 Date.now=()=>Math.round(5000+1000*index/fps)
 const play=player(host,canvas,art)
 function hold(frames){
  for(let k=0;k<frames;k++){
   next()
   if(lastTap&&index-lastTap.index<10){
    const v=(index-lastTap.index)/10
    ctx.save();ctx.scale(2,2);ctx.globalAlpha=1-v
    ctx.beginPath();ctx.arc(lastTap.x,lastTap.y,8+23*v,0,Math.PI*2)
    ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.fillStyle='rgba(255,255,255,.35)';ctx.fill();ctx.stroke()
    ctx.restore()
   }
   fs.writeFileSync(dir+'/'+String(index++).padStart(4,'0')+'.jpg',canvas.toBuffer('image/jpeg',94))
  }
 }
 function tap(x,y,n){
  lastTap={x,y,index};play.start(x,y);play.release(x,y);hold(n)
 }
 hold(45);tap(90,640,57);tap(57,434,14);tap(148,435,41)
 tap(274,713,105)
 tap(55,548,15);tap(148,544,34);tap(90,712,66)
 for(let i=0;i<4;i++)tap(57+i*92,436,9)
 tap(57,550,47)
 tap(274,713,165);tap(169,376,26);tap(207,601,65)
 if(!log.includes('practice4'))throw Error(log)
 fs.writeFileSync(dir+'/audio.json',JSON.stringify({sounds,time:index/fps}))
}
render().catch(err=>{console.error(err);process.exitCode=1})
