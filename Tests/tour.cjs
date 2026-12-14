// Same deterministic deal and redraw policy as balance.cjs. The first offer is shuffled.
// A search maximises the *current hand*, never looks ahead and can use no future draws.
const M=require('../Douyin/mix'),version=Number(process.argv[3]||2)
const N=Number(process.argv[2]||2000)
const counts=n=>Array(n).fill(0),pct=(a,b)=>Number((100*a/(b||1)).toFixed(2))
function tour(swap,ranking){
 const reached=counts(7),kinds=counts(9),five=counts(9),turns=counts(6),single=counts(6),picked=counts(12),won=counts(12)
 let chain=0,same=0,wild=0
 for(let seed=1;seed<=N;seed++){
  const g=M.fresh(seed*989331,false,'',version)
  reached[0]++
  while(g.phase==='play'){
   const best=M.best(g)
   let v=M.evaluate(g,best)
   if(swap&&g.swaps&&v.value<(M.rules(g).SHOWS[g.stage][1]-g.score)/g.plays){
    const r=g.hand.map(M.rank)
    g.selected=g.hand.filter(c=>r.indexOf(M.rank(c))===r.lastIndexOf(M.rank(c))).slice(-4)
    if(g.selected.length&&M.act(g,'swap'))continue
   }
   g.selected=best
   const suits=new Set(best.map(M.suit))
   if(suits.size===4)single[g.stage]++
   else if(v.boom){if(v.assisted)wild++;else chain++}
   if(new Set(best.map(M.rank)).size<best.length)same++
   turns[g.stage]++;kinds[v.id]++
   if(best.length===5)five[v.id]++
   M.act(g,'play')
   if(g.phase==='recruit'){
    // Opt-in policy uses an independent sample of finale hands, never future tour cards.
    const k=ranking?ranking.find(id=>g.offers.includes(id)&&
      !(id===7&&g.team.includes(8))&&!(id===8&&g.team.includes(7))):g.offers[0]
    picked[k]++
    M.recruit(g,k);reached[g.stage]++
   }
  }
  if(g.phase==='won'){
   reached[6]++
   for(const k of g.team)won[k]++
  }
 }
 const total=turns.reduce((a,b)=>a+b)
 return {swap,N,reached,win:pct(reached[6],N),fail:turns.map((x,i)=>pct(reached[i]-reached[i+1],reached[i])),
  hands:total,single:pct(single.reduce((a,b)=>a+b),total),byStage:single.map((x,i)=>pct(x,turns[i])),cross:pct(chain,total),wild:pct(wild,total),
  same:pct(same,total),types:kinds.map(x=>pct(x,total)),pair5:pct(five[1],kinds[1]),three5:pct(five[3],kinds[3]),
  teamWin:won.map((x,i)=>pct(x,picked[i]))}
}
// Deterministic first hand of the finale, without a prior suit charge. Compare the best
// available score with and without each member of the same randomly drawn five-cat team.
function impact(n){
 const sum=counts(12),num=counts(12)
 let seed=5177
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<n;i++){
  const g=M.fresh((i+1)*193073,false,'',version)
  g.stage=5;g.swaps=2
  const pool=counts(12).map((_,k)=>k),team=[]
  while(team.length<5)team.push(pool.splice(Math.floor(rand()*pool.length),1)[0])
  g.team=team
  const high=M.evaluate(g,M.best(g)).value
  for(const cat of team){
   g.team=team.filter(j=>j!==cat)
   sum[cat]+=high-M.evaluate(g,M.best(g)).value;num[cat]++
  }
 }
 return sum.map((v,i)=>[M.CATS[i][0],Math.round(v/num[i])])
}
const gains=impact(3000)
const result={version,tours:[tour(false),tour(true)],impact:gains}
if(process.argv.includes('--pick')){
 const ranking=gains.map((_,i)=>i).sort((a,b)=>gains[b][1]-gains[a][1])
 result.priority=ranking.map(i=>gains[i][0])
 result.picked=tour(true,ranking)
}
console.log(JSON.stringify(result,null,2))
