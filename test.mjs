import entries from './data/entries.json' with {type:'json'}
import {valid,normalize} from './validate.mjs'
import {generate} from './generate.mjs'
import assert from 'node:assert/strict'
for(const key of ['id','answer'])assert.equal(new Set(entries.map(w=>w[key])).size,entries.length)
for(const {answer:a,clues} of entries){
 assert.match(a,/^[A-Z]{2,18}$/)
 for(const c of clues){
  assert(!normalize(c).includes(a),c)
  assert(!c.includes('(?)')||/\(\?\), .+/.test(c),c)
 }
}
for(let n=5;n<=20;n++)for(let i=0;i<5;i++){
 const p=generate(entries,n,[],200)
 assert.equal(p.words.length,n)
 assert(valid(p.words))
}
console.log('80 grades válidas')
for(const cat of new Set(entries.map(w=>w.category))){
 const pool=entries.filter(w=>w.category===cat)
 let success=0
 for(let i=0;i<10;i++){
  try{const p=generate(pool,20);assert(valid(p.words));success++}
  catch(e){if(!e.message.startsWith('Não encontrei'))throw e}
 }
 console.log(cat,success)
 assert(success>0)
}
assert.throws(()=>generate(entries.slice(0,4),5),/Só há 4/)
