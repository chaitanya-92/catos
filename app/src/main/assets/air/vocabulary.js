'use strict'
const Vocabulary=(()=>{
 const gaps=[1,3,7,15,30]
 const valid=/^[a-z](?:[a-z'-]{0,62}[a-z])?$/
 const words=()=>state.vocabulary
 const due=w=>w.meaning&&w.due<=today()
 const B=(key,label,cls='btn',attr='')=>btn('words:'+key,label,cls,attr)
 let current=null,revealed=false,editing=null,filter='',working=false
 function validate(list){
  const seen=new Set()
  if(!Array.isArray(list)||list.length>2500)throw Error()
  return list.map(w=>{
   if(typeof w.word!=='string'||!valid.test(w.word)||seen.has(w.word)||
      !Number.isInteger(w.stage)||w.stage<0||w.stage>5||!/^\d{4}-\d\d-\d\d$/.test(w.due))throw Error()
   seen.add(w.word)
   const copy={word:w.word,stage:w.stage,due:w.due}
   for(const key of ['meaning','detail','note']){
    if(typeof w[key]!=='string'||w[key].length>800)throw Error()
    copy[key]=w[key]
   }
   return {...copy,missing:!!w.missing,star:!!w.star}
  })
 }
 function banner(){
  return B('open','My vocabulary','btn vocab-link','aria-label="My vocabulary"')
 }
 function parse(data){
  for(const entry of data){
   for(const m of entry.meanings||[]){
    const d=m.definitions?.find(x=>typeof x.definition==='string'&&x.definition.trim())
    if(!d)continue
    const related=k=>[...new Set([...(m[k]||[]),...(d[k]||[])])].slice(0,4).join(', ')
    const detail=[m.partOfSpeech,entry.phonetic,d.example,related('synonyms')&&'Similar: '+related('synonyms'),
     related('antonyms')&&'Opposite: '+related('antonyms')].filter(Boolean).join(' · ')
    return {meaning:d.definition.trim().slice(0,800),detail:detail.slice(0,800)}
   }
  }
  return null
 }
 async function lookup(w){
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),9000)
  try{
   const res=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(w.word),
    {signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'})
   if(res.status===404)return {missing:true}
   if(!res.ok)return null
   return parse(await res.json())||{missing:true}
  }catch{return null}
  finally{clearTimeout(timeout)}
 }
 async function retry(){
  if(working||navigator.onLine===false)return
  working=true
  try{
   const tried=new Set()
   while(navigator.onLine!==false){
    const w=words().find(x=>!x.meaning&&!x.missing&&!tried.has(x))
    if(!w)break
    tried.add(w)
    const result=await lookup(w)
    if(!result)break
    if(words().includes(w)&&!w.meaning){Object.assign(w,result);persist();refresh()}
   }
  }finally{working=false;refresh()}
 }
 function add(){
  const input=$('#v-input')
  const items=input.value.toLowerCase().replaceAll('’',"'").split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean)
  if(!items.length||items.length>50||items.some(x=>!valid.test(x))){
   notify('Enter 1–50 English words separated by commas or new lines.');return
  }
  const fresh=[...new Set(items)].filter(word=>!words().some(x=>x.word===word))
  if(words().length+fresh.length>2500)return notify('Vocabulary is full. Export a backup before removing words.')
  words().unshift(...fresh.map(word=>({word,meaning:'',note:'',detail:'',stage:0,due:today()})))
  persist()
  input.value=''
  $('#v-search').value=filter=''
  refresh()
  if(!storageIssue)notify(fresh.length+' saved · '+(items.length-fresh.length)+' duplicates skipped')
  retry()
 }
 function info(w){
  return '<p>'+esc(w.meaning||(w.missing?'No definition found. Add a meaning manually.':'Waiting for dictionary…'))+'</p>'+
   (w.detail?'<p class="note">'+esc(w.detail)+'</p>':'')+
   (w.note?'<blockquote>'+esc(w.note)+'</blockquote>':'')
 }
 function refresh(){
  if(page!=='words'||current||editing||!$('#v-list'))return
  const n=words().filter(due).length
  const pending=words().filter(w=>!w.meaning).length
  $('#v-summary').innerHTML='<b>'+words().length+' saved · '+words().filter(w=>w.stage===5).length+' mastered</b>'+
   B('review','Review ('+n+')','btn small',n?'':'disabled')
  $('#v-status').innerHTML=pending?pending+' without a meaning · '+(working?'Looking up…':B('retry','Retry','link')):''
  const list=words().filter(w=>w.word.includes(filter)).sort((a,b)=>Number(!!b.star)-Number(!!a.star))
  $('#v-list').innerHTML=list.slice(0,100).map(w=>{
   const status=w.stage===5?'Mastered':w.stage?'Learning':'New'
   return '<article class="panel"><div class="v-row"><strong>'+esc(w.word)+'</strong>'+
    B('star/'+w.word,w.star?'★':'☆','btn small','aria-label="Bookmark '+w.word+'" aria-pressed="'+!!w.star+'"')+'</div>'+
    info(w)+'<div class="v-row"><small>'+status+(w.meaning?(due(w)?' · Due today':' · '+w.due):'')+'</small>'+
    B('edit/'+w.word,'Edit','link')+'</div></article>'
  }).join('')||(words().length?'No matching words.':'Save your first word from a passage.')
  if(list.length>100)$('#v-list').insertAdjacentHTML('beforeend','Showing 100 results. Search to narrow the list.')
 }
 function draw(top=true){
  const w=current||editing
  let content
  if(current){
   content='<article class="panel"><h1>'+esc(w.word)+'</h1>'+
    (revealed?info(w)+'<div class="v-row">'+B('miss','Again tomorrow')+B('hit','Remembered','btn primary')+'</div>':
     '<p>What does this word mean?</p>'+B('show','Show meaning','btn primary'))+'</article>'
  }else if(editing){
   content='<h1>'+esc(w.word)+'</h1><label>Meaning<textarea id="v-meaning" maxlength="800" rows="4">'+esc(w.meaning)+'</textarea></label>'+
    '<label>Sentence from your book or a note<textarea id="v-note" maxlength="800" rows="3">'+esc(w.note)+'</textarea></label>'+
    '<div class="v-row">'+B('delete','Remove','link')+B('update','Save changes','btn primary')+'</div>'
  }else{
   content='<h1>My vocabulary</h1><div class="v-row" id="v-summary"></div>'+
    '<label>Add words<textarea id="v-input" rows="3" autocapitalize="none" placeholder="mitigate, reluctant, scrutinize"></textarea></label>'+
    B('save','Save words','btn primary')+
    '<p class="note">Separate words with commas or new lines. Words go to dictionaryapi.dev for English meanings when online. Your notes stay on this device.</p>'+
    '<div id="v-status" role="status"></div><input id="v-search" type="search" aria-label="Search vocabulary" placeholder="Search vocabulary" value="'+esc(filter)+'"><div id="v-list"></div>'
  }
  root.innerHTML='<main class="wrap vocab">'+B('back',w?'← My vocabulary':'← Learn','link')+content+'</main>'
  if(!w){$('#v-search').oninput=e=>{filter=e.target.value.trim().toLowerCase();refresh()};refresh()}
  if(top)window.scrollTo(0,0)
 }
 function back(){
  if(current||editing){current=editing=null;draw()}
  else{page='learn';render(true)}
  return true
 }
 function action(value){
  const [cmd,key]=value.split('/')
  const w=words().find(x=>x.word===key)
  switch(cmd){
   case 'open':page='words';filter='';draw();retry();return
   case 'back':return back()
   case 'save':return add()
   case 'retry':words().forEach(x=>x.missing=false);persist();return retry()
   case 'star':w.star=!w.star;persist();return refresh()
   case 'edit':editing=w;break
   case 'delete':return confirmAction('Remove word?',esc(editing.word),'Remove',()=>{
    words().splice(words().indexOf(editing),1);persist();back()
   })
   case 'update':{
    const meaning=$('#v-meaning').value.trim()
    if(!meaning)return notify('Enter a meaning first.')
    if(meaning!==editing.meaning)Object.assign(editing,{meaning,detail:'',stage:0,due:today(),missing:false})
    editing.note=$('#v-note').value.trim();persist();return back()
   }
   case 'show':revealed=true;break
   case 'hit':case 'miss':
    if(!current||!revealed)return
    current.stage=cmd==='miss'?0:Math.min(5,current.stage+1)
    current.due=today(gaps[current.stage-1]||1)
    persist()
    // Continue with the next due card.
   case 'review':
    current=words().find(due);revealed=false
    if(!current)notify('Review complete')
    break
  }
  draw()
 }
 function init(){
  state.vocabulary=validate(state.vocabulary||[])
  window.addEventListener('online',retry)
  retry()
 }
 return {init,validate,banner,draw,action,back}
})()
