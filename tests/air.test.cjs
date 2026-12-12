const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=['questions','puzzles','seeds','abstract','bank-plus','air','sync','app'].map(f=>fs.readFileSync(require('node:path').join(__dirname,'../app/src/main/assets/air',f+'.js'),'utf8')).join('\n')
const node={addEventListener(){},querySelectorAll(){return []},scrollTo(){},classList:{add(){},remove(){}},getBoundingClientRect(){return {bottom:0}}}
const localStorage={getItem(){return null},setItem(){}}
const document={...node,querySelector:s=>['.passage','.withText.seeText'].includes(s)?null:node}
const tests=`
assert.equal(Object.keys(topics).length,64)
assert.equal(reservedIds.size,1200)
assert.equal(practiceUnits.some(u=>u.qs.some(q=>reservedIds.has(q.id))),false)
assert.equal(practiceUnits.flatMap(u=>u.qs).length,2092)
for(const q of Object.values(questions)){
 assert.ok(q.explanation?.length>0&&q.choices[q.correct]&&q.choices.length===5)
 assert.equal(new Set(q.choices).size,5)
}
const cases=[]
for(let i=0;i<papers.length;i++){
 const form=papers[i]
 assert.deepEqual(Object.values(form).map(x=>x.length).join(), '60,10,40,40')
 cases.push(()=>launchPaper(i))
}
for(let i=0;i<20;i++)cases.push(()=>challenge(i))
for(const g of allSections)cases.push(()=>dailySection(g))
modal.showModal=()=>{}
for(const play of cases){
 play()
 assert.ok(waitToStart)
 waitToStart();waitToStart=null
 const a=state.air.attempt
 assert.ok(a)
 if(a.section)assert.equal(a.ids.length,sectionInfo[a.section][1])
 if(a.challenge!=null)assert.ok(a.ids.length>=3)
 assert.equal(new Set(a.ids).size,a.ids.length)
 for(const [i,id] of a.ids.entries()){
  assert.equal(a.index,i)
  testAction('select',String(get(id).correct))
  if(i<a.ids.length-1)testAction('nextTest')
 }
 testAction('flag');testAction('guess');testAction('palette')
 endExam()
 assert.equal(a.hits,a.ids.length)
 assert.ok(reportHome().includes('Answer review'))
 reviewIndex=0;assert.ok(reportDetails(a).includes('Correct'));reviewIndex=-1
}
assert.equal(state.air.reports.length,32)
assert.equal(restoreAir(state.air).reports.length,32)
launchPaper(0);waitToStart();state.air.attempt.deadline=Date.now()-1;tickExam()
assert.equal(state.air.attempt,null)
assert.ok(state.air.reports[0].expired)
assert.equal(state.air.reports[0].hits,0)
assert.equal(state.air.reports[0].fresh,false)
assert.ok(syncHome().includes('Shared training'))
console.log('All eight 150-question exams, four sectionals, 20 timed challenges, timeouts, results, backup and protected pool checks passed.')
state.air.reports=[];state.air.logs=[];state.hist={};state.days={};page='arcade'
for(const id of Object.keys(puzzles)){
 begin('Board',[id])
 const q=current(),b=board(q)
 b.answer.forEach((a,i)=>{
  if(q.kind==='seats')actInGame('cat',b.choices.indexOf(a))
  if(q.kind==='words')actInGame('meaning',a)
  if(q.kind==='cipher')actInGame('key',b.choices.indexOf(a))
  if(q.kind==='stack')actInGame('stack',a)
  if(q.kind==='route'||q.kind==='read')actInGame('option',a)
 })
 evaluate()
 assert.equal(state.run.feedback,'hit',id)
 advance()
 assert.ok(finished())
 leaveRun()
}
console.log('All 455 game boards score successfully.')
for(const topic of Object.keys(topics)){
 topicRound(topic)
 for(const id of state.run.ids){
  assert.equal(current().id,id)
  actInGame('option',current().correct)
  evaluate()
  assert.equal(state.run.feedback,'hit')
  advance()
 }
 assert.ok(finished())
 leaveRun()
}
console.log('All 64 topics support complete rounds.')
daily()
const ids=state.run.ids.slice()
for(const g of ['VARC','LR'])assert.equal(ids.filter(id=>get(id).group===g).length,5)
for(let i=0;i<10;i++){
 const q=current()
 if(i<7)actInGame('option',q.correct)
 evaluate(i>=7)
 advance()
}
assert.equal(state.sprints[today()],7)
assert.equal(reviewIds('Mistakes').length,3)
actInGame('redo')
assert.equal(state.run.ids.length,3)
const missed=current()
actInGame('option',missed.correct)
evaluate()
assert.equal(reviewIds('Mistakes').length,2)
advance()
leaveRun()
assert.ok(resumable())
console.log('Daily split, scoring, resume and mistake retries passed.')
`
vm.runInNewContext(src+'\n'+tests,{assert,console,document,window:{...node,innerHeight:900},localStorage,matchMedia:()=>({matches:true}),setInterval:()=>{}})
