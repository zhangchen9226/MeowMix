'use strict'
const M=require('./mix.js')
// One immutable sequence per hand, shared by the renderer, host feedback and captures.
// The rules have already committed the hand. Playing or seeking these cues never writes a score.
function scoreShow(before,g,at=0){
 const cards=before.hand.filter(c=>before.selected.includes(c))
 const big=M.bigShow(g),m=g.last,beats=[]
 const scored=m.scored||cards
 let time=0,pts=m.base,power=m.normal,step=0
 function cue(kind,sound,length,index=-1){
  beats.push({kind,sound,time,index,pts,power})
  time+=length
 }
 cue('base',big?'combo':'play',650)
 cards.forEach((card,i)=>{
  if(!scored.includes(card))return
  pts+=M.rank(card)
  cue('card','note'+(step+1),400-step*20,i)
  step++
 })
 m.details.forEach(([,a,b],i)=>{
  pts+=a;power+=b
  cue('bonus',b<0?'down':a?'chip':'amp',380,i)
 })
 if(m.boom)cue('resonance','charge',580)
 const drop=time
 cue('impact',big?'blast':'hit',big?1330:1070)
 return {kind:'play',before,cards,m,big,at,beats,drop,duration:time}
}
module.exports=scoreShow
