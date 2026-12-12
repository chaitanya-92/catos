const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const dir=__dirname+'/../app/src/main/assets/air'
const code=['questions','puzzles','seeds','abstract','bank-plus','air','sync','methods','language','vision','exam-skills','learn','app'].map(f=>fs.readFileSync(dir+'/'+f+'.js','utf8')).join('\n;\n')
const rootNode={innerHTML:'',addEventListener(){},querySelectorAll(){return []},classList:{add(){},remove(){}},scrollIntoView(){},getBoundingClientRect(){return {bottom:0}}}
const document={...rootNode,querySelector:s=>['#app','#modal','#toast'].includes(s)?rootNode:null}
const window={...rootNode,location:{hash:'#learn'},innerHeight:850,scrollTo(){}}
let day=0
class FakeDate extends Date {constructor(...a){super(...(a.length?a:[FakeDate.now()]))} static now(){return Date.UTC(2026,11,12,7)+86400000*day}}
const env={assert,console,window,document,localStorage:{getItem(){return null},setItem(){}},matchMedia:()=>({matches:true}),setInterval(){},clearTimeout(){},setTimeout(){},Date:FakeDate,later:(n)=>{day+=n}}
const check=`
assert.equal(page,'learn')
assert.equal(Tutor.units.length,77)
assert.equal(new Set(Tutor.units.map(u=>u.id)).size,77)
assert.deepEqual([...new Set(Tutor.units.map(u=>u.group))].map(g=>Tutor.units.filter(u=>u.group===g).length).join(), '14,18,24,14,7')
for(const u of Tutor.units){
 for(let n=0;n<140;n++){
  const q=u.create(n)
  assert.equal(q.options.length,4,u.id)
  assert.ok(q.prompt&&q.answer&&q.why&&q.options.includes(q.answer),u.id)
  assert.equal(new Set(q.options).size,4)
  if(q.tiles)assert.equal(new Set(Object.values(q.tiles)).size,4,u.id)
 }
 const play=k=>handle('learn:'+k)
 play('start/'+u.id)
 assert.ok(root.innerHTML.includes('WORKED EXAMPLE'),u.id)
 play('guided')
 play('cover')
 play('pick/0')
 assert.ok(root.innerHTML.includes('lmFeedback'))
 play('solo')
 play('cover')
 play('hint')
 play('pick/0')
 assert.ok(Academy.record(u.id).miss)
 play('home')
}
assert.equal(Academy.dueList().length,77)
for(const t of [15,30,60,90,150]){
 handle('learn:plan/'+t)
 assert.equal(Academy.totals().targets.reduce((a,b)=>a+b),t*60000)
}
const press=k=>handle('learn:'+k)
function success(){
 const s=Academy.record('frac').seq
 press('review/frac')
 const opt=Tutor.units[0].create(2+s)
 const j=shuffle(opt.options,seeded('frac-'+(2+s)+'-order')).indexOf(opt.answer)
 press('pick/'+j)
 assert.equal(Academy.record('frac').miss,false)
}
success()
assert.equal(Academy.record('frac').stage,1)
success()
assert.equal(Academy.record('frac').stage,1)
for(const d of [1,3,7,14,30]){
 assert.equal(Academy.record('frac').due,today(d))
 later(d);success()
}
assert.equal(Academy.record('frac').stage,5)
assert.equal(Academy.validate(snapshot().academy).level.frac.stage,5)
press('home');press('exit');assert.equal(page,'arcade')
console.log('77 lessons, 10,780 exercise variants, plans, feedback and delayed review checks passed.')
`
vm.runInNewContext(code+'\n;'+check,env)

