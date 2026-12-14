// "Nine lives". A 120 bpm stereo mini-score. All oscillators, percussion and foley are local.
const fs=require('node:fs'),dir='.build/promo/',sr=48000,n=20*sr
const L=new Float64Array(n),R=new Float64Array(n)
const {PI,sin,cos,exp,min,max,tanh}=Math,tau=2*PI,ht=midi=>440*2**((midi-69)/12)
let seed=351
const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/(2**31)-1}
const clamp=x=>min(1,max(0,x))
function paste(t0,len,gain,sound,pan=0,attack=.002,out=.022){
 const start=Math.round(t0*sr),end=min(n,start+Math.round(len*sr))
 const gL=cos((1+pan)*PI/4)*gain,gR=sin((1+pan)*PI/4)*gain
 for(let i=max(0,start);i<end;i++){
  const t=(i-start)/sr,k=t/len
  const a=sound(t,k)*min(1,t/attack,(len-t)/out)
  L[i]+=a*gL;R[i]+=a*gR
 }
}
function kick(b,g=1){
 paste(b/2,.39,.87*g,t=>sin(tau*(52*t+3.05*(1-exp(-54*t))))*exp(-8.9*t)+.145*noise()*exp(-251*t),0,.0003)
}
function clap(b,g=1){
 for(let j=0;j<3;j++){
  let p=0,l=0
  paste(b*.5+j*.009,.23,.345*g,t=>{
   let a=noise();l+=.48*(a-l);p+=.17*(l-p)
   return (l-p)*2.5*exp(-t*(j===2?19:104))
  },(j-1)*.34,.0006)
 }
 paste(b*.5,.15,.17*g,t=>sin(tau*(176*t+.75*(1-exp(-82*t))))*exp(-22*t))
}
function hat(b,g,open=false){
 let z=0
 paste(b/2,open?.22:.077,.155*g,t=>{const v=noise(),a=v-z;z=v;return a*exp(-t*(open?17:72))},sin(PI*b)*.41,.0003)
}
function sub(b,key,len){
 const f=ht(key)
 paste(b/2,len/2,.388,(t,x)=>{
  const a=tau*f*t+.7*(1-exp(-46*t)),ed=exp(-19*t)
  return tanh(1.1*sin(a)+.32*sin(2*a)+(.12+.27*ed)*sin(3*a)+.1*ed*sin(6*a))*(1-.48*x)
 },0,.008,.027)
}
function chord(b,keys,amt,len=.41){
 keys.forEach((m,i)=>{
  const f=ht(m),p=(i%2?1:-1)*(.27+i*.103)
  paste(b/2+.004*i,len,.109*amt,(t,k)=>{
   const a=tau*f*t
   return (sin(a+.58*exp(-13*t)*sin(2*a))+.36*sin(.994*a)+.16*sin(3*a))*exp(-k*3.25)
  },p,.005)
 })
}
function lead(b,m,d,amp=1){
 const h=ht(m)
 for(let j=0;j<3;j++)paste(b/2+.1875*j,d,.203*amp*(j?[1,.24,.113][j]:1),(t,k)=>{
  let a=tau*h*t+.094*sin(tau*5.4*t)
  return (sin(a+.76*exp(-8*t)*sin(a*2))+.29*sin(2*a)+.17*sin(a*3.001))*exp(-k*3)
 },j?j===1?.58:-.6:0,.005)
}
function glide(at,f,vol,d){
 let p=0
 paste(at,d,vol,(t,k)=>{
  p+=tau*f*(.72+.48*clamp(k*4)-.62*k**1.7+.017*sin(t*35))/sr
  let q=.2+.8*clamp((k-.06)*5)
  return (sin(p)+.58*sin(2*p+.28)+.42*q*sin(3*p-.15)+.23*q*sin(4*p)+.1*sin(6*p))*sin(PI*min(1,k*1.2))**.59
 },.086,.015)
}
function wind(at,len,v){
 let x=0,z=0
 paste(at,len,v,(t,k)=>{
  x+=.14*(noise()-x);z+=.045*(x-z)
  return (x-z)*3*sin(PI*k)**2
 },0)
}
function sparkle(b,keys){
 keys.forEach((m,i)=>lead(b+.25*i,m,.44,.96-.055*i))
}
const bars=[
 [33,[60,64,67,71]], [29,[57,60,64,67]], [31,[59,62,67,69]], [36,[60,64,67,74]],
 [33,[57,60,64,67]], [29,[57,60,64,67]], [31,[59,62,67,69]], [36,[60,64,67,74]],
 [29,[57,60,64,67]], [36,[60,64,67,74]]
]
bars.forEach(([key,keys],i)=>{
 const a=i*4
 for(let j=0;j<4;j++){
  const b=a+j
  if([13,29,39].includes(b))continue
  if((b!==18&&b!==19&&b!==33)&&!(i===1&&j===3))kick(b,j%2?.72:1)
  if(j%2)clap(b)
  if(b!==38){hat(b+.5,.84,j%2===0);hat(b+.765,.39);hat(b+.25,.252)}
 }
 if(i===3||i===7){
  chord(a,keys,1.27);sub(a,key,.85)
  for(let j=0;j<7;j++)clap(a+j*.25,.12+j*.085)
  chord(a+2,keys,1.44,.75);sub(a+2,key,.84);sub(a+3.02,key+12,.38);sub(a+3.49,key+7,.48)
 }else if(i===9){
  chord(a,keys,1.28,.65);sub(a,key,.87);sub(a+1,key+7,.7);sub(a+2,key,1.48);chord(a+2,keys,1.31,.87)
 }else{
  chord(a,keys,1.02,.58);chord(a+.765,keys,.74,.28);chord(a+1.51,keys,.96);chord(a+2.78,keys,1.04,.47);chord(a+3.52,keys,.64,.29)
  sub(a,key,.67);sub(a+.76,key+12,.44);sub(a+1.52,key,.36)
  sub(a+2,key,.64);sub(a+2.78,key+7,.53);sub(a+3.525,key+12,.41)
 }
})
for(const x of [[0,76,.45],[.75,79,.28],[1.5,81,.45],[2.5,76,.32],[3,72,.34],[5.5,69,.35,.6],[6,72,.44],[6.62,76,.2,.7],[9.55,74,.32],[10.23,71,.26],[10.76,67,.28],[17,76,.42],[17.75,79,.36],[18.5,81,.43],[20.6,76,.38],[21.46,72,.33],[25.5,74,.34],[26.27,71,.33],[33.5,72,.58],[34.52,76,.33],[35.29,79,.29],[36,81,.47],[36.75,79,.39],[37.49,76,.4],[38,72,.81]])lead(...x)
glide(.059,660,.155,.426);glide(1.103,790,.167,.48)
glide(9.65,668,.19,.45);glide(10.13,806,.135,.37)
glide(19.08,631,.142,.69)
for(const at of [2,8.5,11,16.5])wind(at-.208,.41,.256)
for(const b of [14,30]){
 const at=b/2
 wind(at-1.12,1.24,.24)
 paste(at-1.18,1.12,.057,(t,k)=>sin(tau*(320*t+640*t*t))*k*k)
 sparkle(b-3,[60,64,67,72,76,79,84,88])
 paste(at,.58,.39,t=>sin(tau*(43*t+3*(1-exp(-32*t))))*exp(-t*7.2))
 clap(b,.84);hat(b,1.52,true)
 sparkle(b,[79,84,88,91,96])
 wind(at-.034,.47,.18)
 chord(b,[55,60,64,67,74],1.23,.84)
}
for(const [at,id] of JSON.parse(fs.readFileSync(dir+'hits.json'))){
 const buf=fs.readFileSync('Douyin/assets/'+id+'.wav')
 const count=(buf.length-44)/2
 paste(at,count/24000,.78,t=>buf.readInt16LE(44+Math.floor(t*24000)*2)/32768,0,.0007)
}
const raw=Buffer.alloc(n*4)
for(let i=0;i<n;i++){
 const fade=clamp((n-i)/8400)
 raw.writeInt16LE(Math.round(31300*tanh(L[i]*1.38)*fade),i*4)
 raw.writeInt16LE(Math.round(31300*tanh(R[i]*1.38)*fade),i*4+2)
}
fs.writeFileSync(dir+'song.pcm',raw)
