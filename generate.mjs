import {MAX_SPAN,DOWN,valid,keys} from './validate.mjs'
const pick=a=>a[Math.floor(Math.random()*a.length)]
function attempt(pool,n){
 const grid=new Map(),words=[],used=new Set()
 let l=32,r=32,t=32,b=32,links=0
 function place(w,start,step){
  const word={...w,start,step,clue:pick(w.clues)}
  words.push(word)
  used.add(w.answer)
  keys(word).forEach((k,i)=>{
   if(grid.has(k))links++
   grid.set(k,{letter:w.answer[i],free:grid.has(k)?0:65-step})
   const x=k%64,y=k>>6
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
  })
 }
 const first=pick(pool.slice(0,10)),dir=pick([1,DOWN])
 place(first,32*65-Math.floor(first.answer.length/2)*dir,dir)
 while(words.length<n){
  let best=-Infinity,move,tries=0
  for(const w of pool){
   if(used.has(w.answer))continue
   if(++tries>36&&move)break
   const a=w.answer,m=a.length-1
   for(const [k,{letter,free:d}] of grid){
    if(!d)continue
    for(let i=a.indexOf(letter);i>=0;i=a.indexOf(letter,i+1)){
     const s=k-i*d,e=s+m*d
     if(grid.has(s-d)||grid.has(e+d))continue
     const width=Math.max(r,e%64)-Math.min(l,s%64)+1,height=Math.max(b,e>>6)-Math.min(t,s>>6)+1
     if(width>MAX_SPAN||height>MAX_SPAN||d===1&&(s>>6)!==(e>>6))continue
     let count=0
     for(let j=0;j<=m;j++){
      const p=s+j*d,g=grid.get(p)
      if(g){
       if(g.free!==d||g.letter!==a[j]){count=0;break}
       count++
      }else if(grid.has(p+65-d)||grid.has(p-65+d)){count=0;break}
     }
     if(!count)continue
     const score=count*29-width-height-Math.max(width,height)*2+Math.random()*6-tries*.14
     if(score>best){best=score;move=[w,s,d]}
    }
   }
  }
  if(!move)return
  place(...move)
 }
 if(valid(words))return {words,l,t,width:r-l+1,height:b-t+1,score:links*24-(r-l+1)*(b-t+1)*.25-Math.abs(r-l-b+t)*3}
}
export function generate(entries,n,recent=[],budget=870){
 if(entries.length<n)throw Error('Só há '+entries.length+' respostas para esses filtros. Reduza a quantidade ou altere a seleção.')
 const end=performance.now()+budget,seen=new Set(recent)
 let best
 const groups={}
 for(const w of entries)(groups[w.category]??=[]).push(w)
 for(let i=0;i<350&&performance.now()<end;i++){
  const pool=[]
  for(const [cat,list] of Object.entries(groups)){
   const sample=list.length>140?Array.from(new Set(Array.from({length:150},()=>pick(list)))):list
   for(const w of sample){
    const weight=cat==='CLUBES BRASIL'?2:1
    pool.push({w,rank:Math.random()*sample.length/weight+(seen.has(w.answer)&&i<45?200:0)+(w.clueType==='nome_incompleto'&&Object.keys(groups).length>1?15:0)})
   }
  }
  const result=attempt(pool.sort((a,b)=>a.rank-b.rank).slice(0,160).map(x=>x.w),n)
  if(result&&(!best||result.score>best.score))best=result
  if(best&&i>=Math.min(n*2,32))break
 }
 if(!best)throw Error('Não encontrei uma grade válida em 18 × 18. Tente novamente ou reduza a quantidade.')
 return best
}
