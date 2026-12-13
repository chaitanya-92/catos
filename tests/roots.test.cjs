const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const dir=__dirname+'/../app/src/main/assets/air'
const code=['questions','puzzles','seeds','abstract','bank-plus','air','sync','methods','language','vision','exam-skills','learn','lexicon','roots','app'].map(f=>fs.readFileSync(dir+'/'+f+'.js','utf8')).join('\n;\n')
const rootNode={innerHTML:'',addEventListener(){},querySelectorAll(){return []},classList:{add(){},remove(){}},scrollIntoView(){},getBoundingClientRect(){return {bottom:0}}}
const document={...rootNode,querySelector:s=>['#app','#modal','#toast'].includes(s)?rootNode:null}
const window={...rootNode,location:{hash:'#roots'},innerHeight:850,scrollTo(){}}
let day=0
class FakeDate extends Date {constructor(...a){super(...(a.length?a:[FakeDate.now()]))} static now(){return Date.UTC(2026,11,12,7)+86400000*day}}
const env={assert,console,window,document,localStorage:{getItem(){return null},setItem(){}},matchMedia:()=>({matches:true}),setInterval(){},clearTimeout(){},setTimeout(){},Date:FakeDate,later:(n)=>{day+=n}}
const check=`
assert.equal(page,'roots')
assert.ok(root.innerHTML.includes('Play 5 questions'))
const press=k=>handle('root:'+k)
const {families,exam}=RootDeck
assert.equal(families.length,60)
assert.equal(exam.length,20)
assert.equal(new Set([...families,...exam].map(x=>x.id)).size,80)
assert.equal(new Set(families.flatMap(x=>x.words.map(w=>w[0]))).size,120)
for(const x of families){
 assert.ok(x.words.every(([word,d])=>d&&x.parts.some(p=>word.includes(p))),x.id)
 for(let n=0;n<20;n++)for(const k of ['spot','pair','decode','sense']){
  const q=RootQuest.question(x,k,n)
  assert.equal(q.choices.length,4,x.id)
  assert.equal(new Set(q.choices).size,4,x.id)
  assert.ok(q.choices.includes(q.answer)&&q.hint&&q.title&&q.prompt,x.id)
  if(k==='spot')assert.equal(q.choices.filter(p=>x.parts.includes(p)).length,1,x.id)
 }
}
for(const x of exam){
 const q=RootQuest.question(x)
 assert.equal(new Set(q.choices).size,5)
 assert.ok(q.hint&&x.why&&q.choices.includes(q.answer)&&x.url.startsWith('https://cetking.com/'))
}
press('library')
for(const k of ['Latin','Greek','Due','All'])press('filter/'+k)
for(const x of families){
 press('card/'+x.i);press('flip')
 assert.ok(root.innerHTML.includes('mark>')&&root.innerHTML.includes(x.meaning),x.id)
 assert.ok(!root.innerHTML.includes('undefined'))
 press('back')
}
press('card/0');press('quiz');press('hint');press('pick/0');press('pick/2')
assert.equal(state.wordRoots.aqu.n,1)
assert.equal(state.wordRoots.aqu.miss,true)
assert.equal(state.wordRoots.aqu.due,today())
press('next')
assert.ok(root.innerHTML.includes('Retry 1'))
press('retry')
const choose=ans=>{
 const options=Array.from(root.innerHTML.matchAll(/data-do="root:pick.([0-9])"[^>]*><b>.<.b><span>([^<]+)/g))
 const item=options.find(x=>x[2]===ans)
 assert.ok(item,root.innerHTML.slice(-800))
 press('pick/'+item[1])
}
choose('aqu')
assert.equal(state.wordRoots.aqu.stage,1)
assert.equal(state.wordRoots.aqu.due,today(1))
assert.ok(!state.wordRoots.aqu.miss)
press('next');press('home')
later(1)
press('start/due');choose('a tank for water plants or animals');press('next')
assert.equal(state.wordRoots.aqu.due,today(3))
assert.equal(RootQuest.validate(snapshot().wordRoots).aqu.n,3)
assert.equal(Object.keys(RootQuest.validate({aqu:{n:-1}})).length,0)
press('home')
for(const mode of ['mixed','spot','pair','decode','cet']){
 press('start/'+mode)
 for(let i=0;i<5;i++){
  assert.ok(root.innerHTML.includes('root:pick/3'))
  press('pick/0')
  assert.ok(root.innerHTML.includes('role="status"'))
  if(mode==='cet')assert.ok(root.innerHTML.includes('cetking.com/'))
  press('next')
 }
 assert.ok(root.innerHTML.includes('Round recap')||root.innerHTML.includes('Try these again'))
 press('home')
}
window.airBack()
assert.equal(page,'arcade')
assert.ok(root.innerHTML.includes('Play roots'))
handle('learn:open');handle('learn:group/VARC')
assert.ok(root.innerHTML.includes('Play roots'));press('open');press('back')
assert.equal(page,'learn')
console.log('60 root cards, 4,800 generated clues, 20 CET questions, all rounds, review, backup and return routes passed.')
`
vm.runInNewContext(code+'\n;'+check,env)