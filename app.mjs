import {generate} from './generate.mjs'
import {keys,normalize} from './validate.mjs'
const $=s=>document.querySelector(s),make=(tag,cls='')=>Object.assign(document.createElement(tag),{className:cls})
const form=$("form"),info=$('#info'),board=$('#board'),aside=$('aside')
const {cat,diff,qty}=form.elements
const input=make('input','entry')
input.autocomplete='off'
input.autocapitalize='characters'
input.spellcheck=false
input.setAttribute('aria-label','Digitar letra')
let previousTyped
let cells,words,word,key,won,seconds,recent=[],entries,ordered
function message(html,label='Entendi',action=()=>{}){
 $('article').innerHTML=html
 $('#info button').textContent=label
 $('#info button').onclick=()=>{info.close();action()}
 info.showModal()
}
$('#help').onclick=()=>message('<h2>Como jogar</h2><p>Escolha uma pista ou toque em uma casa. Toque novamente no cruzamento para trocar a direção.</p><p>O destaque pula letras já preenchidas. Para corrigir uma delas, toque diretamente na casa. Use as setas para navegar e Backspace para apagar.</p><p><b>(?),</b> indica a parte que falta no nome ou na expressão. A bolinha ao lado de uma pista indica que você preencheu a palavra, mesmo que haja erros.</p><p>Quando todas as letras estiverem corretas, você vence!</p>')
$('#pause').onclick=()=>message('<h2>Partida pausada</h2>','Continuar',()=>select(word,key,true))
$('#clear').onclick=()=>{
 message('<h2>Limpar a grade?</h2><p>Isso apagará todas as letras desta partida.</p>','Apagar letras',()=>{
  for(const c of cells.values())c.text.textContent=''
  won=false;refresh();select(ordered[0])
 })
 const cancel=make('button')
 cancel.textContent='Cancelar';cancel.onclick=()=>info.close()
 $('#info footer').prepend(cancel)
 info.addEventListener('close',()=>cancel.remove(),{once:true})
}
$('#print').onclick=()=>window.print()
$('.new').onclick=()=>{ $('[role=alert]').textContent='';document.body.classList.add('setup');window.scrollTo(0,0) }
$('#settings button').onclick=()=>document.body.classList.remove('setup')
qty.oninput=()=>$('output').value=qty.value
function tick(){
 $('time').textContent=[Math.floor(seconds/60),seconds%60].map(x=>String(x).padStart(2,'0')).join(':')
}
setInterval(()=>{if(words&&!won&&!document.body.classList.contains('setup')&&!document.hidden&&!$('dialog[open]')){seconds++;tick()}},1000)
function arrow(d){
 const el=make('span',d===1?'arrow':'arrow down')
 el.innerHTML='<svg viewBox="0 0 16 16"><path d="M2 8h12M9 3l5 5-5 5"/></svg>'
 return el
}
function start(){
 const pool=entries.filter(w=>(!cat.value||w.category===cat.value)&&(!diff.value||w.difficulty===diff.value))
 const p=generate(pool,+qty.value,recent)
 document.body.classList.remove('setup')
 document.body.classList.add('playing')
 words=p.words.sort((a,b)=>a.start-b.start||a.step-b.step)
 recent=[...words.map(w=>w.answer),...recent].slice(0,65)
 try{localStorage.futecross=JSON.stringify(recent)}catch{}
 seconds=0;tick();won=false
 $('#category').textContent=cat.selectedOptions[0].text
 $('#level').textContent=diff.selectedOptions[0].text
 $('#count').textContent=words.length+' palavras'
 cells=new Map()
 board.replaceChildren();aside.replaceChildren()
 board.style.setProperty('--w',p.width)
 board.style.setProperty('--h',p.height)
 board.style.setProperty('--print',Math.min(171/p.width,140/p.height)+'mm')
 let number=0,prev
 for(const w of words){
  if(prev!==w.start)number++
  prev=w.start;w.number=number
  w.keys=keys(w)
  w.keys.forEach((k,i)=>{
   if(!cells.has(k)){
    const el=make('div','cell'),text=make('span','letter')
    el.style.gridArea=(1+(k>>6)-p.t)+' / '+(1+k%64-p.l)
    el.append(text);board.append(el)
    const c={el,text,answer:w.answer[i],list:[]}
    cells.set(k,c)
    el.onclick=()=>select(k===key&&c.list.length>1?c.list.find(v=>v!==word):c.list.includes(word)?word:c.list.find(v=>v.step===word.step)||c.list[0],k,true)
   }
   const c=cells.get(k)
   c.list.push(w)
   if(!i){
    if(!c.badge){
     c.badge=make('small')
     c.badge.textContent=number
     c.el.append(c.badge)
    }

   }
  })
 }
 ordered=[]
 for(const d of [1,64]){
  const group=make('div','group'),title=make('h3')
  title.append(arrow(d),d===1?'Horizontais':'Verticais')
  group.append(title);aside.append(group)
  for(const w of words.filter(w=>w.step===d)){
   ordered.push(w)
   const row=w.row=make('button','clue'),num=make('b')
   num.textContent=w.number
   row.append(num,w.clue)
   row.onclick=()=>select(w,undefined,true)
   group.append(row)
  }
 }
 aside.scrollTop=0
 refresh();select(ordered[0])
}
function select(w,k,focus=false){
 k??=w.keys.find(j=>!cells.get(j).text.textContent)??w.start
 previousTyped=undefined
 word=w;key=k
 for(const v of words)v.row.classList.toggle('selected',v===w)
 for(const [j,c] of cells)c.el.className='cell'+(j===key?' current':c.list.includes(w)?' lit':'')
 cells.get(k).el.append(input)
 input.setAttribute('aria-label',w.number+' '+w.clue+', letra '+(w.keys.indexOf(k)+1))
 $('#active').replaceChildren(String(w.number),arrow(w.step),w.clue)
 const r=w.row.getBoundingClientRect(),a=aside.getBoundingClientRect()
 if(r.top<a.top||r.bottom>a.bottom)aside.scrollTop+=r.top-a.top-a.height/2
 if(focus){
  input.focus({preventScroll:true})
  if(matchMedia('(max-width:800px)').matches)window.scrollTo(0,0)
 }
}
function refresh(){
 let completed=0,correct=true
 for(const w of words){
  const full=w.keys.every(k=>cells.get(k).text.textContent)
  w.row.classList.toggle('filled',full)
  completed+=Number(full)
 }
 for(const c of cells.values())if(c.text.textContent!==c.answer)correct=false
 const meter=$('progress')
 meter.max=words.length
 meter.value=completed
 meter.setAttribute('aria-label','Palavras preenchidas')
 let segments=$('#segments')
 if(!segments){
  segments=make('div')
  segments.id='segments'
  segments.setAttribute('aria-hidden','true')
  meter.after(segments)
 }
 if(segments.childElementCount!==words.length){
  segments.style.setProperty('--columns',words.length>12?Math.ceil(words.length/2):words.length)
  segments.replaceChildren(...words.map(()=>make('span')))
 }
 Array.from(segments.children).forEach((bar,i)=>bar.classList.toggle('done',i<completed))
 $('#score').textContent=completed+' de '+words.length
 if(correct&&!won)message('<h2>✓ Parabéns! Você completou a cruzadinha.</h2><p>Tempo de jogo: '+$('time').textContent+'</p>','Voltar à grade')
 won=correct
}
function enter(str){
 for(const ch of normalize(str)){
  const wasEmpty=!cells.get(key).text.textContent
  cells.get(key).text.textContent=ch
  const next=word.keys.slice(word.keys.indexOf(key)+1).find(j=>!cells.get(j).text.textContent)
  if(!next){
   const remaining=word.keys.find(j=>!cells.get(j).text.textContent)
   if(remaining!==undefined){
    select(word,remaining,true)
   }else if(wasEmpty){
    const index=ordered.indexOf(word)
    const following=ordered.slice(index+1).concat(ordered.slice(0,index))
    const pending=following.find(w=>w.keys.some(j=>!cells.get(j).text.textContent))
    if(pending)select(pending,undefined,true)
   }
   break
  }
  const typed=key
  select(word,next,true)
  previousTyped=typed
 }
 refresh()
}
function erase(){
 if(!cells.get(key).text.textContent&&key!==word.start)select(word,previousTyped??key-word.step,true)
 cells.get(key).text.textContent='';refresh()
}
// Uma sentinela permite apagar mesmo em teclados virtuais que ignoram campos vazios.
input.value=' '
input.onfocus=()=>input.setSelectionRange(1,1)
input.onbeforeinput=e=>{if(e.inputType==='deleteContentBackward'){e.preventDefault();erase()}}
input.oninput=e=>{if(e.isComposing)return;const s=input.value;input.value=' ';enter(s)}
document.addEventListener('keydown',e=>{
 if(document.body.classList.contains('setup')||!word||$('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
 const d={ArrowRight:1,ArrowLeft:-1,ArrowUp:-64,ArrowDown:64}[e.key]
 if(d){
  const v=cells.get(key).list.find(v=>v.step===Math.abs(d))
  if(v)select(v,v.keys.includes(key+d)?key+d:key,true)
 }else if(e.key==='Backspace')erase()
 else if(e.key.length===1&&normalize(e.key))enter(e.key)
 else return
 e.preventDefault()
})
function viewport(){
 const v=window.visualViewport
 if(!v||v.scale!==1)return
 document.body.style.setProperty('--visible',v.height+'px')
 document.body.style.setProperty('--bottom',Math.max(0,innerHeight-v.height-v.offsetTop)+'px')
}
window.visualViewport?.addEventListener('resize',viewport)
window.visualViewport?.addEventListener('scroll',viewport)
viewport()
function cycle(d){select(ordered[(ordered.indexOf(word)+d+words.length)%words.length],undefined,true)}
$('#dock button').onclick=()=>cycle(-1)
$('#dock button:last-child').onclick=()=>cycle(1)
$('#active').onclick=()=>select(word,key,true)
form.onsubmit=e=>{
 e.preventDefault()
 try{start()}catch(err){$('[role=alert]').textContent=err.message}
}
try{recent=JSON.parse(localStorage.futecross||'[]')}catch{}
try{
 entries=await (await fetch('data/entries.json')).json()
 for(const name of new Set(entries.map(w=>w.category))){
  const label=name==='CLUBES BRASIL'?'Clubes brasileiros':name[0]+name.slice(1).toLowerCase()
  cat.add(new Option(label,name))
 }
 $('form .primary').disabled=false
}catch(err){message('<h2>Erro ao abrir a partida</h2>');$('article').append(err.message)}

// Evita que o teclado se feche e desloque a pista antes de concluir o toque.
for(const target of [aside,board,$('#dock')]){
 target.addEventListener('mousedown',event=>{
  if(document.activeElement===input)event.preventDefault()
 })
}
