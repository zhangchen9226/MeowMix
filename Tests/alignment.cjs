// Check the compressed frames people actually watch, including the second round.
const assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const path=require('node:path')
const file=path.resolve(__dirname,'../Release/居中版/喵牌派对-这对9你拆吗.mp4')
const streams=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file])).streams
const video=streams.find(s=>s.codec_type==='video'),audio=streams.find(s=>s.codec_type==='audio')
const {width:w,height:h}=video
assert.deepEqual([w,h,video.nb_frames,Number(video.duration),audio.channels,Number(audio.duration)],[1080,1920,'600',20,2,20])

function frame(n){
 const raw=execFileSync('ffmpeg',['-v','error','-ss',String(n/30),'-i',file,'-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],{maxBuffer:w*h*4})
 assert.equal(raw.length,w*h*3)
 return (x,y,match)=>{
  const i=(y*w+x)*3
  return match(raw[i],raw[i+1],raw[i+2])
 }
}

for(const [hand,result,edge] of [
 [147,225,(r,g,b)=>r>200&&g<125&&b>70],
 [370,465,(r,g,b)=>r<140&&g>185&&b>175]
]){
 const pixel=frame(hand)
 const centers=[693,1010,1474].map(y=>{
  // The outer neon stroke is 6–7 px wide. Exclude isolated sparks.
  function margin(dir){
   const start=dir===1?0:w-1
   let length=0
   for(let d=0;d<120;d++){
    length=pixel(start+dir*d,y,edge)?length+1:0
    if(length===5)return d-4
   }
   assert.fail('Missing edge at frame '+hand+' on line '+y)
  }
  const left=margin(1),right=margin(-1)
  assert.ok(Math.abs(left-right)<=2,'Board shifted at frame '+hand+' on line '+y)
  return (w+left-right)/2
 })
 const stage=frame(result)
 const white=(r,g,b)=>r>210&&g>210&&b>200
 let best=0
 for(let y=420;y<466;y++){
  let count=0
  for(let x=0;x<w;x++)if(stage(x,y,white))count++
  best=Math.max(best,count)
 }
 assert.ok(best>=.98*w,'Stage edge tilted at frame '+result)
 console.log('Frame',hand,'centers',centers,'frame',result,'horizontal edge',best,'/',w)
}
