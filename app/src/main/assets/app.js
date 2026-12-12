(function(){
 'use strict';
 const E=window.CatosEngine,root=document.querySelector('#app');
 const units=E.makeUnits(window.CATOS_VARC||[],window.CATOS_LR||[],window.CATOS_RC||[]);
 const byUnit=new Map(units.map(u=>[u.id,u])),all=units.flatMap(u=>u.questions),byQ=new Map(all.map(q=>[q.id,q]));
 const empty=()=>({history:{},days:{},released:{},session:null,goals:{varc:40,lr:60,rc:3}});
 let data;try{data={...empty(),...JSON.parse(window.CatosProgress?window.CatosProgress.read():localStorage.getItem('catos.v1')||'{}')}}catch{data=empty()}
 let page='home',group='varc',topic='all',mode='mixed',count=10,hard=false,saveError=false,showContext=true;
 const names={varc:'Verbal arcade',lr:'Logical arena',rc:'RC Master',mixed:'Mixed practice'};
 const modes={mixed:'Mixed challenge',unseen:'Fresh questions',speed:'Timed sprint',mistakes:'Mistake battle',saved:'Saved questions',due:'Spaced revision',checkpoint:'Unseen checkpoint'};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const persist=()=>{try{const v=JSON.stringify(data);if(window.CatosProgress){if(!window.CatosProgress.save(v))throw Error('Save failed')}else localStorage.setItem('catos.v1',v);saveError=false}catch{saveError=true}};
 const day=()=>E.day(),today=()=>data.days[day()]||{varc:0,lr:0,rc:0,seconds:0,correct:0};
 const clock=n=>{n=Math.max(0,Math.floor(n));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
 const title=t=>E.labels[t]||t;
 const btn=(label,action,value='',cls='')=>'<button class="'+cls+'" data-action="'+action+'" data-value="'+esc(value)+'">'+esc(label)+'</button>';
 const heading=(k,t,sub='')=>'<div class="heading"><span class="eyebrow">'+esc(k)+'</span><h1>'+esc(t)+'</h1>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>';
 const stat=(v,l)=>'<div class="metric"><strong>'+esc(v)+'</strong><small>'+esc(l)+'</small></div>';
 const qCount=us=>us.reduce((n,u)=>n+u.questions.length,0);
 const topics=()=>[...new Set(units.filter(u=>u.group===group).map(u=>u.topic))].sort((a,b)=>title(a).localeCompare(title(b)));
 const config=()=>({group,topic,mode,count,hard});
 const options=(obj,selected)=>Object.entries(obj).map(([k,v])=>'<option value="'+esc(k)+'"'+(String(k)===String(selected)?' selected':'')+'>'+esc(v)+'</option>').join('');
 const select=(label,key,obj,value)=>'<label>'+esc(label)+'<select data-setting="'+key+'">'+options(obj,value)+'</select></label>';
 const session=()=>data.session;
 const entries=s=>s.ids.flatMap(id=>{const u=byUnit.get(id);return u?u.questions.map(q=>({u,q})):[]});
 const active=()=>session()&&!session().done;
 const hidden=s=>['speed','checkpoint'].includes(s.mode);
 const go=p=>{page=p;if(['varc','lr','rc'].includes(p)){group=p;topic='all';mode='mixed';hard=false}render();window.scrollTo(0,0)};
 function streak(){let n=0,d=day();if(!data.days[d])d=E.plus(d,-1);while(data.days[d]&&n<3650){n++;d=E.plus(d,-1)}return n}
 function nav(){return '<nav aria-label="Main navigation">'+[['home','⌂','Today'],['varc','Aa','VARC'],['lr','◇','Logic'],['review','↻','Review']].map(([p,i,l])=>'<button data-action="go" data-value="'+p+'" class="'+((page===p||p==='varc'&&page==='rc')?'active':'')+'"><b>'+i+'</b><span>'+l+'</span></button>').join('')+'</nav>'}
 function goal(g,label,target){const d=today()[g]||0;return '<div class="goal"><div class="line"><strong>'+label+'</strong><span>'+d+' / '+target+'</span></div><progress max="'+target+'" value="'+Math.min(d,target)+'"></progress></div>'}
 function arena(g,icon,desc){const n=qCount(units.filter(u=>u.group===g));return '<button class="arena" data-action="go" data-value="'+g+'"><span class="arena-icon">'+icon+'</span><span><strong>'+names[g]+'</strong><small>'+esc(desc)+' · '+n+' questions</small></span><b>›</b></button>'}
 function home(){const s=E.stats(all,data),d=today();return heading('CATOS / MISSION JBIMS','Every break counts.','MAH MBA CET · AIR 1 training')+
 '<section class="hero"><span class="eyebrow">DAILY MISSION</span><h2>Build accuracy. Then speed.</h2><div class="metrics">'+stat(streak(),'Day streak')+stat(d.correct||0,'Correct today')+stat(Math.floor(d.seconds/60)+'m','Answer time')+'</div>'+goal('varc','Verbal questions',data.goals.varc)+goal('lr','Logical reasoning',data.goals.lr)+goal('rc','RC questions',data.goals.rc)+'</section>'+
 (active()?btn('Resume unfinished challenge','resume','','primary'):session()?.done?btn('Review last challenge','resume','','secondary'):'')+
 btn('Daily mixed sprint · 20 questions','daily','','primary')+'<h2>Choose an arena</h2>'+arena('varc','Aa','Grammar, vocabulary, jumbles')+arena('rc','▤','Complete reading passages')+arena('lr','◇','30 reasoning chapters')+
 '<section class="panel"><h2>Your progress</h2><div class="metrics">'+stat(s.seen,'Unique seen')+stat(s.fresh===null?'—':s.fresh+'%','First attempt')+stat(s.wrong,'To revisit')+'</div><p class="muted">All practice and progress stay on this device. Original questions; difficulty is editorial, not independently verified.</p></section>';
 }
 function dashboard(){const us=units.filter(u=>u.group===group),qs=us.flatMap(u=>u.questions),s=E.stats(qs,data),available=E.eligible(units,data,config()),n=qCount(available);
 return heading(group==='rc'?'READ / MAP / INFER':group==='lr'?'SOLVE / SPEED / MASTER':'WORDS / GRAMMAR / ACCURACY',names[group],group==='rc'?'Read complete passages, locate evidence and answer under time pressure.':'Pick a chapter, then challenge yourself.')+
 (group==='varc'?btn('Open RC Master →','go','rc','secondary'):'')+(group==='rc'?btn('← Verbal arcade','go','varc','secondary'):'')+
 '<div class="metrics panel">'+stat(qs.length,'In bank')+stat(s.seen,'Seen')+stat(s.fresh===null?'—':s.fresh+'%','First attempt')+'</div>'+
 '<section class="panel"><h2>Choose your challenge</h2><div class="fields">'+select('Topic','topic',Object.fromEntries([['all','All topics'],...topics().map(t=>[t,title(t)])]),topic)+select('Game mode','mode',modes,mode)+(group==='rc'?'':select('Round size','count',{'5':'5 questions','10':'10 questions','20':'20 questions','40':'40 questions','60':'60 questions'},count))+select('Difficulty','hard',{'false':'Standard + hard','true':'Hard only'},hard)+'</div><p class="muted">'+n+' eligible questions'+(group==='rc'?' in '+available.length+' passages':'')+'. Complete puzzle and RC sets stay together; exact round sizes may vary.</p>'+
 '<button class="primary" data-action="start"'+(n?'':' disabled')+'>Start '+esc(modes[mode].toLowerCase())+' →</button>'+(!n?'<p>No matching material. Try a different mode or topic.</p>':'')+'</section>'+
 '<section class="panel"><h2>Chapter mastery</h2>'+topics().map(t=>{const qq=us.filter(u=>u.topic===t).flatMap(u=>u.questions),st=E.stats(qq,data);return '<button class="topic" data-action="topic" data-value="'+esc(t)+'"><span><strong>'+esc(title(t))+'</strong><small>'+st.seen+'/'+qq.length+' seen · '+(st.fresh===null?'—':st.fresh+'% first attempt')+'</small><progress max="'+qq.length+'" value="'+st.seen+'"></progress></span><b>›</b></button>'}).join('')+'</section>';
 }
 function review(){let s=E.stats(all,data),due=all.filter(q=>data.history[q.id]?.attempts&&data.history[q.id].due<=day()).length,saved=all.filter(q=>data.history[q.id]?.saved).length;
 return heading('REVIEW LAB','Fix your weak spots.','Revisit mistakes and build durable recall.')+'<div class="metrics panel">'+stat(s.wrong,'Mistakes / skips')+stat(due,'Due today')+stat(saved,'Saved')+'</div>'+
 ['varc','rc','lr'].map(g=>'<section class="panel"><h2>'+names[g]+'</h2><div class="actions">'+btn('Mistakes','quick',g+':mistakes','secondary')+btn('Due review','quick',g+':due','secondary')+btn('Saved','quick',g+':saved','secondary')+'</div></section>').join('')+
 '<section class="panel"><h2>Daily goals</h2><div class="fields">'+['varc','lr','rc'].map(g=>'<label>'+names[g]+' questions<input data-goal="'+g+'" type="number" min="1" max="300" value="'+Number(data.goals[g])+'"></label>').join('')+'</div><p class="muted">Changes are saved automatically. Answer time excludes time spent reading explanations, but includes time away from an active question.</p></section>';
 }
 function start(){if(active()&&!confirm('Replace the current challenge? Its answered questions will be submitted; remaining questions will count as skipped.'))return;if(active())finish(false);const ids=E.select(units,data,config());if(!ids.length){render();return}
 const now=Date.now(),n=ids.reduce((sum,id)=>sum+byUnit.get(id).questions.reduce((a,q)=>a+q.seconds,0),0);
 data.session={ids,index:0,answers:{},times:{},mode,group,started:now,qStarted:now,deadline:now+n*1000,done:false};showContext=true;persist();page='game';render();window.scrollTo(0,0)}
 function answer(choice){const s=session(),es=entries(s),item=es[s.index];if(!item||s.done)return;if(hidden(s)&&Date.now()>=s.deadline){finish();return}const id=item.q.id;if(Object.hasOwn(s.answers,id))return;
 s.answers[id]=choice;s.times[id]=Math.max(0,Math.round((Date.now()-s.qStarted)/1000));persist();render()}
 function finish(view=true){const s=session();if(!s||s.done)return;const es=entries(s);for(const {q,u} of es){const answered=Object.hasOwn(s.answers,q.id),a=answered?s.answers[q.id]:null;E.grade(data,q,a,answered?(s.times[q.id]||0):0);if(s.mode==='checkpoint')data.released[u.id]=true} s.done=true;persist();if(view){page='game';render();window.scrollTo(0,0)}}
 function next(){const s=session(),es=entries(s),q=es[s.index]?.q;if(!q||!Object.hasOwn(s.answers,q.id))return;if(s.index===es.length-1){finish();return}s.index++;s.qStarted=Date.now();showContext=true;persist();render();window.scrollTo(0,0)}
 function game(){const s=session();if(!s)return heading('CATOS','No active challenge.');const es=entries(s);if(s.done){const correct=es.filter(({q})=>s.answers[q.id]===q.correct).length,skipped=es.filter(({q})=>s.answers[q.id]==null).length;return heading('ROUND COMPLETE',''+correct+' / '+es.length+' correct',''+skipped+' skipped · '+clock(Object.values(s.times).reduce((a,b)=>a+b,0))+' answer time')+'<section class="hero"><h2>'+Math.round(correct*100/Math.max(1,es.length))+'% accuracy</h2><p>Review the explanations before your next challenge.</p>'+btn('Back to arena','finish','','primary')+'</section>'+es.map(({q})=>'<article class="panel result '+(s.answers[q.id]===q.correct?'right':'wrong')+'"><small>'+esc(title(q.label||q.topic||'Reading comprehension'))+'</small><h3>'+esc(q.prompt)+'</h3><p>Your answer: '+esc(s.answers[q.id]==null?'Skipped':q.choices[s.answers[q.id]])+'</p><strong>Correct: '+esc(q.choices[q.correct])+'</strong><p>'+esc(q.explanation)+'</p></article>').join('')}
 const {q,u}=es[s.index],answered=Object.hasOwn(s.answers,q.id),chosen=s.answers[q.id],hide=hidden(s),saved=data.history[q.id]?.saved;
 return '<div class="game-top">'+btn('← Pause','pause','','ghost')+'<span>'+esc(modes[s.mode])+'</span><strong id="timer">'+clock(hide?(s.deadline-Date.now())/1000:(Date.now()-s.qStarted)/1000)+'</strong></div><div class="line"><span>Question '+(s.index+1)+' / '+es.length+'</span><span>'+esc(q.difficulty==='hard'?'Hard':'Standard')+'</span></div><progress max="'+es.length+'" value="'+(s.index+(answered?1:0))+'"></progress>'+
 (u.context?'<section class="panel context"><div class="line"><strong>'+esc(u.title||'Puzzle / passage')+'</strong>'+btn(showContext?'Hide':'Show','context','','ghost')+'</div>'+(showContext?'<div class="passage">'+esc(u.context)+'</div>':'')+'</section>':'')+
 '<section class="question"><div class="line"><span class="eyebrow">'+esc(title(q.label||u.topic))+'</span>'+btn(saved?'★ Saved':'☆ Save','save',q.id,'ghost')+'</div><h2>'+esc(q.prompt)+'</h2><div class="choices">'+q.choices.map((c,i)=>'<button class="choice '+(answered&&!hide&&i===q.correct?'correct':answered&&!hide&&i===chosen?'incorrect':answered&&i===chosen?'selected':'')+'" data-action="answer" data-value="'+i+'"'+(answered?' disabled':'')+'><b>'+String.fromCharCode(65+i)+'</b><span>'+esc(c)+'</span></button>').join('')+'</div>'+
 (answered&&!hide?'<div class="feedback '+(chosen===q.correct?'right':'wrong')+'"><strong>'+(chosen===q.correct?'Correct!':chosen===null?'Skipped':'Not quite')+'</strong><p>'+esc(q.explanation)+'</p></div>':'')+(answered&&hide?'<p class="muted">Answer locked. Feedback after submission.</p>':'')+'</section>'+
 '<div class="game-actions">'+(answered?btn(s.index===es.length-1?'Finish round →':'Next question →','next','','primary'):btn('Skip question','skip','','secondary'))+btn('Submit round','submit','','ghost')+'</div>';
 }
 function render(){root.innerHTML='<header><div class="brand"><span class="mark">C</span><strong>catos<span>.</span></strong></div><span class="offline">● OFFLINE</span></header><div class="content">'+(saveError?'<p role="alert">Unable to save progress. Device storage may be full.</p>':'')+(page==='home'?home():page==='review'?review():page==='game'?game():dashboard())+'</div>'+(page==='game'?'':nav());}
 root.addEventListener('click',ev=>{const b=ev.target.closest('button[data-action]');if(!b||b.disabled)return;const a=b.dataset.action,v=b.dataset.value;switch(a){
 case'go':go(v);break;case'topic':topic=v;render();window.scrollTo(0,0);break;case'quick':{const [g,m]=v.split(':');group=g;page=g;topic='all';hard=false;mode=m;render();window.scrollTo(0,0);break}
 case'daily':group='mixed';topic='all';mode='mixed';count=20;hard=false;start();break;case'start':start();break;case'resume':page='game';render();window.scrollTo(0,0);break;case'pause':go('home');break;case'answer':answer(Number(v));break;case'skip':answer(null);break;case'next':next();break;case'submit':if(confirm('Submit now? Remaining questions will count as skipped.'))finish();break;
 case'finish':{const g=session().group;data.session=null;persist();go(g==='mixed'?'home':g);break}case'context':showContext=!showContext;render();break;case'save':data.history[v]={...data.history[v],saved:!data.history[v]?.saved};persist();render();break;
 }});
 root.addEventListener('change',ev=>{const k=ev.target.dataset.setting,g=ev.target.dataset.goal,v=ev.target.value;if(k){if(k==='topic')topic=v;if(k==='mode')mode=v;if(k==='count')count=Number(v);if(k==='hard')hard=v==='true';render()}if(g){data.goals[g]=Math.max(1,Math.min(300,Math.round(Number(v)||1)));persist();render()}});
 window.catosBack=()=>{if(page==='game')go('home');else if(page!=='home')go('home')};
 setInterval(()=>{const s=session();if(!s||s.done)return;if(hidden(s)&&Date.now()>=s.deadline){finish(page==='game');if(page!=='game')render();return}const t=document.querySelector('#timer');if(t)t.textContent=clock(hidden(s)?(s.deadline-Date.now())/1000:(Date.now()-s.qStarted)/1000)},250);
 if(active()&&entries(session()).length===0){data.session=null;persist()}
 render();
})();
