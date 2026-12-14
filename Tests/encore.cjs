// Encore balance. The same greedy bot as tour.cjs plays every level. One policy ignores the coins,
// the other rerolls weak offers and buys the extra swap. Neither looks ahead or uses future draws.
const M=require('../Douyin/mix')
const N=Number(process.argv[2]||1000)
const pct=(a,b)=>Number((100*a/(b||1)).toFixed(1))
// Finale impact order from `node Tests/tour.cjs 2000 2 --pick`.
const ranking=[9,11,6,0,2,8,4,10,5,7,1,3]
const pick=g=>ranking.find(id=>g.offers.includes(id)&&!(id===7&&g.team.includes(8))&&!(id===8&&g.team.includes(7)))??g.offers[0]
function tour(level,shop){
 const reached=Array(7).fill(0)
 let earned=0,breaks=0,rerolls=0,boosts=0,left=0
 for(let seed=1;seed<=N;seed++){
  const g=M.fresh(seed*989331,false,'',2,level)
  reached[0]++
  while(g.phase==='play'){
   const best=M.best(g),v=M.evaluate(g,best)
   if(g.swaps&&v.value<(M.goal(g)-g.score)/g.plays){
    const r=g.hand.map(M.rank)
    g.selected=g.hand.filter(c=>r.indexOf(M.rank(c))===r.lastIndexOf(M.rank(c))).slice(-4)
    if(g.selected.length&&M.act(g,'swap'))continue
   }
   g.selected=best
   const before=g.coins
   M.act(g,'play')
   if(g.phase==='recruit'){
    earned+=g.coins-before;breaks++
    if(shop){
     while(ranking.indexOf(pick(g))>3&&M.reroll(g))rerolls++
     if(M.boost(g))boosts++
     M.recruit(g,pick(g))
    }else M.recruit(g,g.offers[0])
    reached[g.stage]++
   }
  }
  if(g.phase==='won'){reached[6]++;left+=g.coins}
 }
 return {level,shop,win:pct(reached[6],N),fail:reached.slice(0,6).map((x,i)=>pct(x-reached[i+1],x)),
  coinsPerBreak:Number((earned/(breaks||1)).toFixed(2)),rerollsPerTour:Number((rerolls/N).toFixed(2)),
  boostsPerTour:Number((boosts/N).toFixed(2)),leftAtWin:Number((left/(reached[6]||1)).toFixed(1))}
}
for(let level=0;level<M.ENCORE.length;level++){
 for(const shop of [false,true]){
  const r=tour(level,shop)
  console.log(`安可 ${level} ${shop?'用币':'不用'}  通关 ${r.win}%  各场失败 ${r.fail.join(' / ')}  `+
   `每次结余 ${r.coinsPerBreak}  刷新 ${r.rerollsPerTour}/局  加换牌 ${r.boostsPerTour}/局  通关剩币 ${r.leftAtWin}`)
 }
}
