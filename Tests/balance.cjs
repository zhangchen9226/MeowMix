const M=require('../Douyin/mix')
let reached=[0,0,0,0,0,0,0],played=[0,0,0,0,0,0],wins=[]
const N=Number(process.argv[2]||300),redraw=Number(process.argv[3]||0)
for(let seed=1;seed<=N;seed++){
 const g=M.fresh(seed*989331)
 for(let i=0;i<6;i++){
  reached[i]++
  while(g.phase==='play'){
   g.selected=M.best(g)
   const v=M.evaluate(g)
   if(redraw&&g.swaps&&v.value<(M.SHOWS[i][1]-g.score)/g.plays){
    const ranks=g.hand.map(M.rank)
    g.selected=g.hand.filter(c=>ranks.indexOf(M.rank(c))===ranks.lastIndexOf(M.rank(c))).slice(-4)
    if(g.selected.length&&M.act(g,'swap'))continue
   }
   g.selected=M.best(g)
   M.act(g,'play');played[i]++
  }
  if(g.phase==='lost')break
  if(g.phase==='won'){reached[6]++;wins.push(g.points);break}
  M.recruit(g,g.offers[0])
 }
}
console.log({reached,average:played.map((x,i)=>(x/reached[i]).toFixed(2))})
