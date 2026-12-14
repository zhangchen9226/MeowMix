'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
process.chdir(path.join(__dirname,'..'))
const assets={}
for(const name of fs.readdirSync('Douyin/assets')){
 if(!/\.(jpg|wav)$/.test(name))continue
 const type=name.endsWith('.jpg')?'image/jpeg':'audio/wav'
 const bytes=fs.readFileSync('Douyin/assets/'+name)
 if(type==='audio/wav'&&(bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,16)!=='WAVEfmt '||
  bytes.readUInt32LE(16)!==16||bytes.readUInt16LE(20)!==1||bytes.readUInt16LE(22)!==1||
  bytes.readUInt32LE(24)!==24000||bytes.readUInt16LE(34)!==16||bytes.toString('ascii',36,40)!=='data'||
  bytes.readUInt32LE(40)!==bytes.length-44||bytes.length%2))throw Error('Expected 24 kHz mono PCM16 WAV: '+name)
 assets[name]='data:'+type+';base64,'+bytes.toString('base64')
}
const code=['mix.js','score.js','lobby.js','paint.js','player.js'].map(id=>{
 const src=fs.readFileSync('Douyin/'+id,'utf8')
 return "link('./"+id+"', function(module, require){\n"+src+"\n});"
}).join('\n')
const html=fs.readFileSync('Tools/web.html','utf8').replace('/*ASSETS*/{}',()=>JSON.stringify(assets)).replace('/*CODE*/',()=>code)
new vm.Script(html.split('<script>')[1].split('</script>')[0])
fs.mkdirSync('Release',{recursive:true})
fs.writeFileSync('Release/喵牌派对.html',html)
