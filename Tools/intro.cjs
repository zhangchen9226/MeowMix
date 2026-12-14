const {createCanvas,loadImage}=require('@napi-rs/canvas')
const fs=require('node:fs'),M=require('../Douyin/mix'),make=require('../Douyin/paint')
async function illustrate(){
 const art={}
 for(const id of ['cover','roof','cats','encore'])art[id]=await loadImage('Douyin/assets/'+id+'.jpg')
 const canvas=createCanvas(780,1520),ctx=canvas.getContext('2d')
 ctx.scale(2,2)
 const sheet=createCanvas(1202,776),p=sheet.getContext('2d')
 p.fillStyle='#0b0a21';p.fillRect(0,0,1202,776)
 const draw=make(ctx,art)
 const g=M.rehearsal(),ui={g,pref:{high:0,wins:0,trained:false},home:true,hasRun:false,offer:null,newCards:[],today:'2026-12-14'}
 function snap(file,col){
  draw(ui,2314)
  fs.writeFileSync('.build/'+file+'.png',canvas.toBuffer('image/png'))
  if(col!==undefined)p.drawImage(canvas,8+col*398,8,390,760)
 }
 snap('start',0)
 ui.hasRun=true;snap('continue')
 ui.home=false;ui.practice=true
 for(let step=0;step<3;step++){
  const l=M.lesson(g)
  snap('lesson'+step,step===0?1:undefined)
  g.selected=l.targets.slice();snap('ready'+step,step===2?2:undefined)
  M.act(g,l.command)
 }
 snap('hire');ui.offer=g.offers[1];snap('pick')
 M.recruit(g,ui.offer);ui.offer=null;snap('finish')
 fs.writeFileSync('Release/首页与教学.jpg',sheet.toBuffer('image/jpeg',95))
}
illustrate()
