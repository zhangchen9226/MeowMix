const fs=require('node:fs'),path=require('node:path')
const dir=process.argv[2],events=JSON.parse(fs.readFileSync(path.join(dir,'audio.json')))
const rate=24000,n=Math.ceil(events.time*rate),mix=new Float64Array(n),out=Buffer.alloc(n*2)
for(const [time,id] of events.sounds){
 const s=fs.readFileSync(path.join('Douyin/assets',id+'.wav')),p=Math.round(time*rate)
 for(let i=0;44+i*2<s.length&&i+p<n;i++)mix[p+i]+=s.readInt16LE(44+i*2)*.94
}
for(let i=0;i<n;i++)out.writeInt16LE(Math.round(Math.max(-32000,Math.min(32000,mix[i]))),i*2)
fs.writeFileSync(path.join(dir,'song.pcm'),out)
