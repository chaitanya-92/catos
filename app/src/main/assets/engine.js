(function(g){
 const labels={grammar:'Grammar & tenses','sentence-correction':'Sentence correction',vocabulary:'Vocabulary & word usage','para-jumbles':'Para jumbles','fill-in-the-blanks':'Fill in the blanks','para-completion':'Paragraph completion','para-summary':'Paragraph summary','odd-sentence-out':'Odd sentence out','critical-reading':'Critical reading'};
 const day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const plus=(date,n)=>{const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
 const hash=id=>{let h=2166136261;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
 const reserved=u=>!u.imported&&hash(u.id)%5===0;
 const shuffle=(a,random=Math.random)=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
 function makeUnits(english,lr,rc,abstract=[]){
  const make=(q,group)=>({...q,group,seconds:Math.min(300,Math.max(10,Number(q.seconds)||45))});
  const units=english.map(q=>({id:'va:'+q.id,group:'varc',topic:q.topic,questions:[make(q,'varc')]}));
  const sets=new Map();
  for(const q of lr){if(q.setId){const id='lrset:'+q.setId;if(!sets.has(id))sets.set(id,{id,group:'lr',topic:q.topic,context:q.context,questions:[]});sets.get(id).questions.push(make(q,'lr'))}else units.push({id:'lr:'+q.id,group:'lr',topic:q.topic,questions:[make(q,'lr')]})}
  units.push(...sets.values(),...abstract.map(q=>({id:'ar:'+q.id,group:'abstract',topic:q.topic,questions:[make(q,'abstract')]})));
  for(const p of rc)units.push({id:'rc:'+p.id,group:'rc',topic:'Reading comprehension',title:p.title,context:p.passage,questions:p.questions.map(q=>make({...q,difficulty:q.difficulty==='hard'?'hard':'standard'},'rc'))});
  return units;
 }
 function eligible(units,data,config){
  return units.filter(u=>{
   if(config.group==='mixed'?false:u.group!==config.group)return false;
   if(config.topic!=='all'&&u.topic!==config.topic)return false;
   if(config.hard&&!u.questions.every(q=>q.difficulty==='hard'))return false;
   const h=u.questions.map(q=>data.history[q.id]||{}),fresh=h.every(x=>!x.attempts);
   if(config.mode==='checkpoint')return reserved(u)&&fresh;
   if(reserved(u)&&!data.released[u.id])return false;
   if(config.mode==='pyq')return u.imported===true;
   if(config.mode==='unseen')return fresh;
   if(config.mode==='mistakes')return h.some(x=>x.last==='wrong'||x.last==='skipped');
   if(config.mode==='saved')return h.some(x=>x.saved);
   if(config.mode==='due')return h.some(x=>x.attempts&&x.due<=day());
   return true;
  });
 }
 function select(units,data,config,random=Math.random){
  let pool=shuffle(eligible(units,data,config),random);
  if(['mixed','speed'].includes(config.mode))pool.sort((a,b)=>priority(b)-priority(a));
  function priority(u){const h=u.questions.map(q=>data.history[q.id]||{});return h.every(x=>!x.attempts)?2:h.some(x=>x.last==='wrong'||x.last==='skipped')?1:0}
  const ids=[];let n=0;
  for(const u of pool){if(n>=config.count)break;if(config.group==='rc'&&ids.length)break;if(n&&n+u.questions.length>config.count)continue;ids.push(u.id);n+=u.questions.length}
  return ids;
 }
 function grade(data,q,choice,elapsed,when=day()){
  const h=data.history[q.id]||{},correct=choice===q.correct,last=choice===null?'skipped':correct?'correct':'wrong',step=correct?Math.min(5,(h.step||0)+1):0;
  data.history[q.id]={...h,attempts:(h.attempts||0)+1,correct:(h.correct||0)+Number(correct),first:h.first||last,last,seconds:(h.seconds||0)+elapsed,step,due:plus(when,correct?[1,3,7,14,30][step-1]:1)};
  const d=data.days[when]||(data.days[when]={varc:0,lr:0,rc:0,seconds:0,correct:0});d[q.group]=(d[q.group]||0)+1;d.seconds+=elapsed;d.correct+=Number(correct);
 }
 function stats(qs,data){let attempts=0,correct=0,seen=0,first=0,wrong=0,seconds=0;for(const q of qs){const h=data.history[q.id];if(!h?.attempts)continue;attempts+=h.attempts;correct+=h.correct;seen++;first+=Number(h.first==='correct');wrong+=Number(h.last!=='correct');seconds+=h.seconds||0}return {attempts,correct,seen,first,wrong,seconds,fresh:seen?Math.round(first*100/seen):null,accuracy:attempts?Math.round(correct*100/attempts):null}}
 // Exact-size holdout sampler, preserving puzzle and RC units.
 function exact(pool,target){
  const dp=new Map([[0,[]]]);
  for(const u of shuffle(pool)){for(const [n,ids] of [...dp].reverse()){const k=n+u.questions.length;if(k<=target&&!dp.has(k))dp.set(k,[...ids,u.id]);}if(dp.has(target))return dp.get(target)}
  return null;
 }
 function boss(units,data){
  const pool=units.filter(u=>reserved(u)&&u.questions.every(q=>q.choices.length===5&&!data.history[q.id]?.attempts));
  const lr=exact(pool.filter(u=>u.group==='lr'),60),ar=exact(pool.filter(u=>u.group==='abstract'),10);
  let va=null,rc=null;
  for(const n of [12,15,10,13,14,11,16,8]){rc=exact(pool.filter(u=>u.group==='rc'),n);va=exact(pool.filter(u=>u.group==='varc'),40-n);if(rc&&va)break;}
  return lr&&ar&&rc&&va?[...lr,...ar,...va,...rc]:null;
 }
 g.CatosEngine={labels,day,plus,reserved,makeUnits,eligible,select,grade,stats,boss};
})(typeof window==='undefined'?globalThis:window);
