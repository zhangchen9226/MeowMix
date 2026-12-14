// Offline sound bank. Short marimba plucks, with a sub kick on the downbeat.
const fs=require('node:fs'),path=require('node:path')
const rate=24000
const files={tick:[440],tap1:[523.25],tap2:[659.25],tap3:[784],tap4:[988],tap5:[1174.66],
 swap:[392,330,262],play:[392,523.25,784],combo:[392,523.25,659.25,784,1046.5],
 win:[523.25,659.25,784,1046.5,1318.5,1568],end:[440,369.99,293.66,220]}
for(const [name,hz] of Object.entries(files)){
 const beat=name==='end'?.15:name==='swap'?.047:name==='win'?.09:.074
 const d=hz.length===1?(name==='tick'?.09:.19):.39
 const n=Math.ceil(rate*((hz.length-1)*beat+d)),b=Buffer.alloc(44+n*2)
 b.write('RIFF');b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16)
 b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28)
 b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40)
 for(let i=0;i<n;i++){
  let t=i/rate,v=0
  hz.forEach((f,j)=>{
   const a=t-j*beat
   if(a<0||a>d)return
   const u=a*f*2*Math.PI
   const env=Math.min(a*400,1)*Math.pow(1-a/d,4)
   v+=env*(.42*Math.sin(u)+.085*Math.sin(u*2.009)+.035*Math.sin(u*3.98))
  })
  if(name==='play'||name==='combo')v+=.47*Math.sin(2*Math.PI*(68*t+2.2*(1-Math.exp(-51*t))))*Math.exp(-t*17)
  b.writeInt16LE(Math.round(26000*Math.tanh(v)),44+i*2)
 }
 fs.writeFileSync(path.join(__dirname,'../Douyin/assets/'+name+'.wav'),b)
}
// One-shot samples: rising struck strings, bonus stabs, an up-sweep and two landings.
const notes=[392,493.88,587.33,784,987.77]
for(const [id,end] of [...notes.map((_,i)=>['note'+(i+1),.37]),['chip',.36],['amp',.36],['down',.36],['charge',.58],['blast',1.03],['hit',.76]]){
 const n=Math.round(rate*end),data=new Float64Array(n)
 const tau=2*Math.PI
 let rng=222
 const randomNoise=()=>{rng=(1664525*rng+1013904223)>>>0;return rng/2147483648-1}
 function place(start,length,sound){
  for(let i=Math.round(start*rate),k=0;i<n&&k<length*rate;i++,k++){
   const t=k/rate
   data[i]+=sound(t)*Math.min(1,t*1100,(length-t)*85)
  }
 }
 function tone(t0,f,d,gain){
  place(t0,d,t=>{
   const v=f*t*tau
   return gain*(Math.sin(v)+.22*Math.sin(v*1.999)+.13*Math.sin(v*3.003))*Math.exp(-t*3/d)
  })
 }
 function kick(t0,gain){
  place(t0,.32,t=>gain*Math.sin(tau*(61.74*t+2.97*(1-Math.exp(-52*t))))*Math.exp(-10*t))
 }
 function clap(t0,gain){
  place(t0,.122,t=>randomNoise()*(Math.exp(-32*t)+.43*Math.exp(-Math.abs(t-.023)*180))*gain)
 }
 if(id.startsWith('note')){
  const f=notes[Number(id.slice(-1))-1]
  kick(0,.24);tone(0,f,.36,.44);tone(.016,f*2,.23,.16)
  tone(0,f/2,.22,.27)
  place(0,.051,t=>.22*randomNoise()*Math.exp(-76*t))
 }else if(id==='charge'){
  for(let j=0;j<5;j++)tone(.086*j,notes[j]*1.5,.22,.21)
  place(0,end,t=>(.09*randomNoise()+.09*Math.sin(tau*(162*t+940*t*t)))*t/end)
  clap(0,.23)
 }else if(id==='blast'||id==='hit'){
  const full=id==='blast'
  kick(0,.92);clap(0,.29)
  for(const f of [98,196,293.66,392,493.88])tone(0,f,.56,.17)
  place(0,.5,t=>.15*randomNoise()*Math.exp(-9*t))
  for(let i=0;i<(full?4:2);i++){
   const a=i*.128,f=notes[i+1]*2
   tone(a,f,.34,.16);tone(a+.18,f,.26,.05)
  }
  if(full){kick(.155,.48);clap(.31,.16);tone(.155,98,.43,.29)}
 }else{
  const triad=id==='down'?[392,293.66,196]:id==='chip'?[587.33,784,1174.66]:[784,987.77,1568]
  triad.forEach((f,i)=>tone(i*.042,f,.27,.255))
  kick(0,.35);clap(0,.115)
 }
 const file=path.join(__dirname,'../Douyin/assets/'+id+'.wav')
 const out=Buffer.alloc(44+n*2)
 fs.readFileSync(path.join(__dirname,"../Douyin/assets/tick.wav")).copy(out,0,0,44);out.writeUInt32LE(36+n*2,4);out.writeUInt32LE(n*2,40)
 for(let i=0;i<n;i++)out.writeInt16LE(Math.round(26600*Math.tanh(data[i])),44+i*2)
 fs.writeFileSync(file,out)
}
