const scoreShow=require('../Douyin/score.js')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const fs=require('fs'),M=require('../Douyin/mix'),make=require('../Douyin/paint')
async function show(){
 const art={}
 for(const id of ['roof','cats','encore'])art[id]=await loadImage('Douyin/assets/'+id+'.jpg')
 const g=M.fresh(54439,true)
 const ui={g,pref:{high:0,wins:0},offer:null,newCards:[]}
 const page=createCanvas(780,1520),pctx=page.getContext('2d')
 pctx.scale(2,2)
 const draw=make(pctx,art)
 const poster=createCanvas(1202,776),p=poster.getContext('2d')
 p.fillStyle='#0b0a21';p.fillRect(0,0,1202,776);p.imageSmoothingQuality='high'
 function panel(index,t){
  draw(ui,t)
  p.drawImage(page,8+index*398,8,390,760)
 }
 for(let stage=0;stage<=5;stage++){
  if(stage===0)panel(0,840)
  if(stage===2)panel(1,3310)
  while(g.phase==='play'){
   const cards=M.best(g)
   const old={...g,hand:g.hand.slice(),selected:cards.slice()}
   g.selected=cards.slice();M.act(g,'play')
   if(stage===5&&(g.last.boom||g.phase==='won')){
    ui.fx=scoreShow(old,g)
    panel(2,ui.fx.drop+560)
    fs.writeFileSync('Release/三幕巡演.jpg',poster.toBuffer('image/jpeg',94))
    console.log('Finale hand:',g.last.name,g.last.value)
    return
   }
  }
  if(g.phase==='recruit')M.recruit(g,g.offers[0])
  else throw Error('preview run ended')
 }
}
show()
