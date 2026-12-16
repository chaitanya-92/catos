const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const dir=__dirname+'/../app/src/main/assets/air'
const code=['questions','puzzles','seeds','abstract','bank-plus','air','sync','methods','language','vision','exam-skills','learn','lexicon','roots','vocabulary','app'].map(f=>fs.readFileSync(dir+'/'+f+'.js','utf8')).join('\n;\n')
const node={innerHTML:'',addEventListener(){},querySelectorAll(){return []},classList:{add(){},remove(){}},scrollIntoView(){},getBoundingClientRect(){return {bottom:0}}}
const nodes={},document={...node,querySelector:s=>nodes[s]??={...node}}
const online=[];let resolveFetch
const window={...node,location:{hash:'#learn'},innerHeight:850,scrollTo(){},addEventListener(k,fn){if(k==='online')online.push(fn)}}
const navigator={onLine:false},calls=[]
const fetch=async url=>{
 calls.push(url)
 if(url.endsWith('/absentword'))return {status:404}
 if(url.endsWith('/late'))await new Promise(r=>resolveFetch=r)
 return {ok:true,json:async()=>[{meanings:[{partOfSpeech:'verb',definitions:[{definition:'Reduce severity',example:'<test>'}]}]}]}
}
const env={assert,console,window,document,navigator,fetch,calls,AbortController,localStorage:{getItem(){return null},setItem(){}},matchMedia:()=>({matches:true}),setInterval(){},clearTimeout(){},setTimeout(){},goOnline:()=>{navigator.onLine=true;return Promise.all(online.map(fn=>fn()))},finishLookup:()=>resolveFetch(),setImmediate}
const check=`
;(async()=>{
 assert.ok(root.innerHTML.includes('My vocabulary'))
 const tap=k=>handle('words:'+k)
 tap('open')
 $('#v-input').value='Mitigate,mitigate,absentword'
 tap('save')
 assert.equal(state.vocabulary.length,2)
 assert.equal(calls.length,0)
 await goOnline()
 assert.equal(calls[0],'https://api.dictionaryapi.dev/api/v2/entries/en/mitigate')
 assert.equal(state.vocabulary[1].missing,true)
 assert.ok($('#v-list').innerHTML.includes('&lt;test&gt;'))
 tap('review');tap('show');tap('hit')
 assert.equal(state.vocabulary[0].due,today(1))
 tap('edit/absentword')
 $('#v-meaning').value='Custom'
 $('#v-note').value='Book page 5'
 tap('update')
 tap('review');tap('show');tap('miss')
 assert.equal(state.vocabulary[1].stage,0)
 $('#v-input').value='late'
 tap('save')
 tap('edit/late')
 $('#v-meaning').value='User definition'
 $('#v-note').value=''
 tap('update')
 finishLookup()
 await new Promise(r=>setImmediate(r))
 assert.equal(state.vocabulary[0].meaning,'User definition')
 const saved=JSON.parse(backupText()).vocabulary
 assert.equal(Vocabulary.validate(saved)[2].note,'Book page 5')
 assert.throws(()=>Vocabulary.validate([...saved,...saved]))
 assert.throws(()=>Vocabulary.validate([{...saved[0],word:'../private'}]))
 window.airBack()
 assert.equal(page,'learn')
})()`
require('node:test')('offline capture, lookup, edits, review, export and navigation',()=>vm.runInNewContext(code+check,env))
