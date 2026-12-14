'use strict'
const player=require('./player.js')
const canvas=tt.createCanvas(),sounds=new Map()
let run=null,visible=true
let sceneCheck=0
const sidebar={available:false,returned:false,open(fail){
 try{tt.navigateToScene({scene:'sidebar',fail})}catch(_){fail()}
}}
function shownFrom(options){
 const o=options||{}
 sidebar.returned=(o.launch_from==='homepage'&&o.location==='sidebar_card')||
  /^(02|10|18|26)1036$/.test(String(o.scene||'').padStart(6,'0'))
 const check=++sceneCheck
 function update(supported){
  if(check!==sceneCheck)return
  sidebar.available=!!supported
  if(run)run.sidebarChanged()
 }
 if(!tt.checkScene||!tt.navigateToScene)return
 try{tt.checkScene({scene:'sidebar',success:r=>update(r&&r.isExist),fail:()=>update(false)})}
 catch(_){update(false)}
}
// Register before loading art so both cold and warm entries use the latest launch scene.
tt.onShow(options=>{
 visible=true;shownFrom(options)
 if(run){run.show();warm()}
})
let launch
try{if(tt.getLaunchOptionsSync)launch=tt.getLaunchOptionsSync()}catch(_){}
shownFrom(launch)
// The five pitches can overlap during a swipe. Keep three more slots for UI and stage sounds.
function releaseSound(id){
 const a=sounds.get(id)
 sounds.delete(id)
 try{a.stop()}catch(_){}
 try{a.destroy()}catch(_){}
}
function sound(id){
 if(!tt.createInnerAudioContext||!visible)return
 let a=sounds.get(id)
 if(a)sounds.delete(id)
 else{
  if(sounds.size>=8){
   let oldest=sounds.keys().next().value
   for(const [key,s] of sounds)if(s.paused){oldest=key;break}
   releaseSound(oldest)
  }
  a=tt.createInnerAudioContext()
  try{a.src='assets/'+id+'.wav'}
  catch(e){if(a.destroy)a.destroy();throw e}
 }
 sounds.set(id,a)
 return a
}
function warm(){
 if(!visible)return
 for(const id of ['swap','tap1','tick'])try{sound(id)}catch(_){}
}
const host={
 sidebar,
 size(){
  const s=tt.getSystemInfoSync(),a=s.safeArea||{}
  const h=s.windowHeight||s.screenHeight,w=s.windowWidth||s.screenWidth
  let menu
  try{menu=tt.getMenuButtonBoundingClientRect()}catch(_){}
  return {w,h,dpr:s.pixelRatio,top:Math.max(a.top||s.statusBarHeight||0,menu&&menu.bottom||0)+3,
   bottom:Math.max(0,h-(a.bottom||h)-3)}
 },
 read:key=>tt.getStorageSync(key),write:(key,v)=>tt.setStorageSync(key,v),
 frame:cb=>requestAnimationFrame(cb),cancel:id=>cancelAnimationFrame(id),
 log:s=>console.log(s),
 stop(){for(const a of sounds.values())try{a.stop()}catch(_){}},
 play(id){
  try{
   const a=sound(id)
   if(!a)return
   if(!a.paused)a.stop()
   else if(a.currentTime>0){
    // Some hosts keep the final playhead position. Leave fresh and already-reset sounds alone.
    try{if(typeof a.seek==='function')a.seek(0);else a.stop()}
    catch(_){try{a.stop()}catch(_){}}
   }
   a.play()
  }catch(_){if(sounds.has(id))releaseSound(id)}
 },
 buzz(){if(visible&&tt.vibrateShort)try{tt.vibrateShort({fail:()=>{}})}catch(_){}}
}
function input(method,event){
 if(!run||!visible)return
 const ts=event.changedTouches||event.touches||[]
 for(let i=0;i<ts.length;i++){
  const t=ts[i]
  run[method](t.clientX==null?t.pageX:t.clientX,t.clientY==null?t.pageY:t.clientY,t.identifier||0)
 }
}
tt.onTouchStart(e=>input('start',e))
tt.onTouchMove(e=>input('move',e))
tt.onTouchEnd(e=>input('release',e))
tt.onTouchCancel(()=>{if(run)run.cancel()})
tt.onHide(()=>{
 visible=false
 if(run)run.hide()
 for(const id of sounds.keys())releaseSound(id)
})
// Only respond to an explicit tap on the platform menu. Never launch the publisher on our own.
if(tt.onShareAppMessage)tt.onShareAppMessage(({channel}={})=>({
 channel,title:run?run.shareTitle():'喵牌派对 · 这对 9，你拆吗？'
}))
if(tt.showShareMenu)tt.showShareMenu({fail:()=>{}})
if(tt.onWindowResize)tt.onWindowResize(()=>{if(run){run.cancel();run.resize()}})
function image(file){
 return new Promise((ok,no)=>{
  const i=tt.createImage();i.onload=()=>ok(i);i.onerror=()=>no(Error(file));i.src='assets/'+file+'.jpg'
 })
}
function load(){
 if(tt.showLoading)tt.showLoading({title:'准备开秀'})
 Promise.all([image('roof'),image('cats'),image('encore'),image('cover')]).then(([roof,cats,encore,cover])=>{
  if(tt.hideLoading)tt.hideLoading()
  run=player(host,canvas,{roof,cats,encore,cover})
  if(!visible)run.hide()
  else warm()
 }).catch(err=>{
  if(tt.hideLoading)tt.hideLoading()
  console.error('喵牌启动错误',String(err))
  tt.showModal({title:'没能打开舞台',content:'请重试加载游戏资源。',showCancel:false,confirmText:'重试',success:()=>load()})
 })
}
load()
