export const MAX_SPAN=18, DOWN=64
export const normalize=s=>s.normalize('NFD').toUpperCase().replace(/[^A-Z]/g,'')
export const keys=w=>Array.from(w.answer,(_,i)=>w.start+i*w.step)
export function valid(words){
 const cells=new Map(),runs=new Set(),connected=new Set()
 for(const w of words){
  const indices=keys(w)
  for(let i=0;i<indices.length;i++){
   const k=indices[i]
   if(cells.has(k)&&cells.get(k)!==w.answer[i])return false
   if(cells.has(k))connected.add(w)
   cells.set(k,w.answer[i])
  }
  runs.add(indices.join())
 }
 if(connected.size!==words.length-1||new Set(words.map(w=>w.answer)).size!==words.length)return false
 for(const k of cells.keys())for(const d of [1,DOWN]){
  if(cells.has(k-d)||!cells.has(k+d))continue
  const run=[]
  for(let j=k;cells.has(j);j+=d)run.push(j)
  if(!runs.delete(run.join()))return false
 }
 return !runs.size&&[k=>k%DOWN,k=>Math.floor(k/DOWN)].every(fn=>{
  const a=Array.from(cells.keys(),fn)
  return Math.max(...a)-Math.min(...a)<MAX_SPAN
 })
}
