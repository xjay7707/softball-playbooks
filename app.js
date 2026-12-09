'use strict';
const books=window.PLAYBOOKS;
const keys=Object.keys(books);
const page=document.body.dataset.page||'';
const defenseKeys=keys.filter(k=>k!=='hitting');
const requested=new URLSearchParams(location.search).get('position');
const combined=page==='playbook';
const key=combined?(keys.includes(requested)?requested:''):page;
const here=new URL(document.currentScript?.src||new URL(page?'../app.js':'app.js',location.href));
const webRoot=new URL(/\/assets\/playbook-[a-f0-9]+\.js$/.test(here.pathname)?'../':'./',here);
const href=k=>new URL(k?k+'/':'./',webRoot).pathname;
const insidePlaybook=k=>href('playbook')+'?position='+encodeURIComponent(k);
const book=books[key];
const lesson=window.LESSONS[key];
const root=document.querySelector('main');
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const standalone=Boolean(page&&!combined);
if(standalone) document.querySelector('body > header')?.remove();
const navLinks=standalone?[]:combined?keys.map(k=>[books[k].name,insidePlaybook(k)]):[];
const mainNav=document.querySelector('nav');
if(mainNav)mainNav.hidden=!combined;
if(mainNav)mainNav.innerHTML=navLinks.map(([label,url])=>'<a href="'+url+'" '+(label===books[key]?.name?'aria-current="page"':'')+'>'+label+'</a>').join('');
const shareControl=(label,k,title)=>'<button type="button" data-share-url="'+new URL(href(k),location.origin).href+'" data-share-title="'+esc(title)+'">'+esc(label)+'</button>';
const shareBar=html=>'<div class="share-tools"><div class="row">'+html+'</div><p class="share-feedback" role="status" hidden></p><input class="share-copy" aria-label="Link to share" type="url" readonly hidden></div>';
document.addEventListener('click',async e=>{
 const button=e.target.closest('[data-share-url]');if(!button)return;
 const {shareUrl:url,shareTitle:title}=button.dataset;
 const area=button.closest('.share-tools'), feedback=area.querySelector('.share-feedback'), box=area.querySelector('.share-copy');
 const tell=t=>{feedback.hidden=false;feedback.textContent=t;};
 if(navigator.share){try{await navigator.share({title,url});return;}catch(err){if(err?.name==='AbortError')return;}}
 if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(url);tell('Link copied.');return;}catch{}}
 box.value=url;box.hidden=false;box.focus();box.select();tell('Copy this link to share it.');
});
const rule='<p><strong>Ball:</strong> If it’s yours, get it and make the play to the right base or cutoff. After your throw, move into the next coverage or backup if the play is still live.</p><p><strong>Base:</strong> If the ball isn’t yours, cover your assigned base if you have one.</p><p><strong>Backup:</strong> If you don’t have the ball or a base, back up the play. Move early and get beyond the receiving player, in line with the throw and safely clear of runners.</p>';
const quickList=()=>'<div class="grid">'+defenseKeys.map(k=>'<a class="tile" style="--accent:'+books[k].color+'" href="'+href(k)+'"><span class="pill">POSITION '+books[k].num+'</span><strong>'+books[k].name+'</strong><span>'+books[k].motto+'</span></a>').join('')+'</div>';
if (!book) {
 if(combined){
  document.title='All-in-one Softball Playbook';
  root.innerHTML='<div class="hero"><span class="hero-art" aria-hidden="true"></span><p class="eyebrow">Fastpitch · hitting and defense</p><h1>Softball Playbook</h1><p class="lead">Switch between Hitting and all six defensive guides without leaving the playbook.</p></div><section class="band"><h2>Ball, Base, Backup</h2>'+rule+'</section><section aria-labelledby="all-pos"><h2 id="all-pos">Hitting and defensive positions</h2>'+shareBar(shareControl('Share whole playbook','playbook','All-in-one Softball Playbook'))+'<div class="grid">'+keys.map(k=>'<article class="panel" style="--accent:'+books[k].color+'"><p class="pill">POSITION '+books[k].num+'</p><h3>'+books[k].name+'</h3><p>'+books[k].intro+'</p><ul>'+window.LESSONS[k].rules.map(x=>'<li>'+x+'</li>').join('')+'</ul><p><a href="'+insidePlaybook(k)+'">Read '+books[k].name+' in this playbook</a></p><a href="'+href(k)+'">Open separate '+books[k].name+' link</a></article>').join('')+'</div></section>';
 }else{
  root.innerHTML='<div class="hero"><span class="hero-art" aria-hidden="true"></span><p class="eyebrow">Fastpitch · skills series</p><h1>Softball Playbooks</h1><p class="lead">Open the all-in-one guide, or send a player a link just for their skill or position.</p></div><section aria-labelledby="main-guides"><h2 id="main-guides">Main playbooks</h2><div class="grid"><a class="tile" style="--accent:#ffc976" href="'+href('hitting')+'"><span class="pill">OFFENSE</span><strong>Hitting</strong><span>Swing mechanics, contact, bunting, and game decisions.</span></a><a class="tile" href="'+href('playbook')+'"><span class="pill">ALL SEVEN GUIDES</span><strong>All-in-one Softball Playbook</strong><span>Hitting, catching, the infield, and all three outfield spots.</span></a></div></section><section aria-labelledby="pick"><h2 id="pick">Individual defensive positions</h2>'+quickList()+'</section>';
 }
} else {
document.documentElement.style.setProperty('--accent',book.color);
document.title=book.name+' Playbook | Softball Playbooks';
let blocked=false;
const id='softball-defense-v1:'+key;
const empty=()=>({levels:{},goal:'',log:[],check:{date:'',items:{}}});
let state=empty();
try{const raw=localStorage.getItem(id);if(raw)state={...empty(),...JSON.parse(raw)};}catch{blocked=true;}
let filter='All';
const batting=key==='hitting';
const sections={start:'🚀 Start Here',warm:'🔥 Warm-Up',ready:'👟 '+lesson.tabs.ready[0],fielding:'🧤 '+lesson.tabs.fielding[0],throwing:'🎯 '+lesson.tabs.throwing[0],team:'🤝 '+lesson.tabs.team[0],where:batting?'📍 Box & Bases':'📍 Where Do I Stand?',three:'🥎 Three B’s',advanced:'⭐ Advanced',game:'🧭 Field IQ',drills:'💪 Drills',leader:'🧠 Leadership',progress:'📈 Progress',film:'🎥 Film Review'};
const head=(tag,title,note='')=>'<div class="section-head"><span class="section-tag">'+tag+'</span><h2>'+title+'</h2>'+(note?'<p>'+note+'</p>':'')+'</div>';
const pane=(id,html)=>'<section class="lesson-pane" id="'+id+'" data-section="'+id+'" role="tabpanel" aria-labelledby="t-'+id+'" hidden>'+html+'</section>';
const card=([title,level,why,steps,cue])=>'<article class="panel lesson-card"><header class="card-heading"><span class="lesson-icon" aria-hidden="true">🥎</span><div><h3>'+title+'</h3><span class="skill-level '+level.toLowerCase()+'">'+level+'</span></div></header><div class="lesson-why"><strong>WHY IT MATTERS</strong><p>'+why+'</p></div><ol class="lesson-steps">'+steps.map(t=>'<li>'+t+'</li>').join('')+'</ol><p class="lesson-cue"><strong>Coach’s cue:</strong> '+cue+'</p></article>';
const skillPanes=Object.entries(lesson.tabs).map(([id,[title,cards]])=>pane(id,head({ready:'THE FOUNDATION',fielding:'READ IT AND SECURE IT',throwing:'FINISH THE PLAY',team:'TEAM ROTATIONS'}[id],title)+cards.map(card).join(''))).join('');
const tabBar='<div id="section-tabs" class="section-tabs" role="tablist" aria-label="Playbook sections">'+Object.entries(sections).map(([id,label])=>'<button type="button" role="tab" id="t-'+id+'" data-tab="'+id+'" aria-controls="'+id+'" aria-selected="false" tabindex="-1">'+label+'</button>').join('')+'</div>';
const checkHTML='<div class="panel gap"><h3>Today’s checklist</h3><p id="check-count" role="status"></p><div id="checks"></div></div>';
root.classList.add('playbook');
root.innerHTML='<div class="play-hero"><p class="hero-badge">🥎 '+book.name+' Playbook</p><h1 aria-label="'+book.name+' Playbook">'+lesson.slogan.map((word,i)=>'<span class="hero-word w'+i+'">'+word+'</span>').join('')+'</h1><p class="hero-sub">'+lesson.sub+'<br>Beginner to advanced · Fastpitch</p><div class="hero-chips">'+lesson.chips.map(x=>'<span>'+x+'</span>').join('')+'</div></div>'+tabBar+'<div class="lesson-body">'+
pane('start',head('READ THIS FIRST','Welcome to '+book.name)+
'<div class="panel"><h3>What this position needs from you</h3><p>'+lesson.welcome+'</p><p>Start with beginner cards. At practice, set one goal, do one drill and check one game read. Mark skills Learning, Solid or Owned as you go.</p><button type="button" id="quick-start" class="solid">Start the warm-up</button></div><div class="panel gap"><h3>Your four fundamentals</h3><ol class="lesson-steps">'+lesson.rules.map(x=>'<li>'+x+'</li>').join('')+'</ol></div><div class="band gap"><h3>The Three B’s</h3>'+rule+'</div><div class="panel gap"><h3>Keep it on your phone</h3><p>In Safari, use Share and then Add to Home Screen. Goals, checklist and practice stay in this browser. They don’t sync to a coach or another device.</p></div>')+
pane('warm',head('EVERY SESSION','Warm up right','Use this approximate progression, and have your coach adjust for space, weather, team workload and your comfort.')+'<div class="warm-timeline">'+lesson.warm.map((w,i)=>'<article class="panel"><p class="eyebrow">'+['MINUTES 1–3','MINUTES 3–6','MINUTES 6–10'][i]+'</p><h3>'+['Get moving','Position footwork','Easy catch and glove work'][i]+'</h3><p>'+w+'</p></article>').join('')+'</div>')+
skillPanes+
pane('where',head('BEFORE THE PITCH','Where Do I Stand?')+(batting?'<article class="panel"><h3>Start in the batter’s box</h3><p>Use a comfortable stance that lets you cover the plate without crowding your swing. Confirm where the box is marked and keep your feet legal under league rules.</p><h3>No runners</h3><p>Know the count. Once the ball is fair, run through first on a routine infield ball unless your coach directs otherwise.</p><h3>Runners on</h3><p>Know the outs and team call. If a runner needs to advance, execute the coach’s swing or bunt plan, then read the first-base coach.</p></article>':CoverageGuide.beginner(key)))+
pane('advanced',head('READ THE GAME','Advanced Coverage')+(batting?'<article class="panel"><h3>Runner on second, fewer than two outs</h3><p>Confirm the team plan. Practice driving a pitch you can handle or laying down a called bunt. Don’t give away a swing at a bad pitch just to force direction.</p><h3>Runner on third</h3><p>Check outs, infield depth, and whether the coach wants a particular play. Rehearse soft ground-ball, line-drive, and fly-ball decisions with a coach.</p><h3>Two-strike at-bat</h3><p>Protect your reachable zone. Track your swing/take choice separately from where the ball goes.</p></article>':CoverageGuide.advanced(key)))+
pane('three',head('EVERY POSITION · EVERY BALL','Ball. Base. Backup.','If you’re not taking the ball and you don’t own a base, you have a backup job.')+'<div class="band">'+rule+'<p>Confirm your team’s coverage before the pitch. When a throw leaves your hand, stay in the play and move to the next open job your rotation calls for.</p></div><div class="panel gap diagram-panel"><h3>See where to move</h3><div id="diagram-options" class="row" role="group" aria-label="Show a defensive assignment">'+book.assign.map((x,i)=>'<button type="button" data-scene="'+i+'" aria-pressed="false">'+x[1]+'</button>').join('')+'</div><div class="diagram-layout"><div id="field-drawing"></div><div id="diagram-text" aria-live="polite"></div></div><p class="muted">Illustrative routes, not fixed assignments. Your coach’s calls and the live throw decide the route.</p></div><div class="grid gap">'+book.assign.map(([s,t,d])=>'<article class="panel"><p class="eyebrow">'+t+'</p><h3>'+s+'</h3><p>'+d+'</p></article>').join('')+'</div>')+
pane('leader',head('BETWEEN REPS AND BETWEEN PITCHES','Lead from your spot')+'<div class="panel"><h3>What to say on the field</h3><p>'+lesson.leader+'</p><h3>After a mistake</h3><p>Take a breath. Pick one thing to do on the next ball. Before the pitch, say the outs, check the runners and name your most likely job.</p></div>')+
pane('drills','<h2>Drill library</h2><p>New to the position? Start with one beginner drill. Work with a coach or adult when a drill uses a ball, partners or field space. Keep throwing lanes clear and follow your league’s equipment rules.</p><div id="filters" class="row" aria-label="Filter drills"></div><div id="drill-grid"></div>')+
pane('game','<h2>Game reads</h2><p>Pick an answer, then check the reason.</p><div id="questions"></div>')+
pane('progress','<h2>My practice log</h2><div class="panel stack"><div><p id="progress-label"></p><progress id="meter" aria-label="Drills marked solid or owned"></progress></div><form id="goal-form"><label for="goal">My goal for this position</label><div class="row"><input id="goal" maxlength="120" placeholder="Example: Make 7 clean pickups out of 10"><button class="solid">Save goal</button></div></form><p class="muted">Use a skill goal, not a player name. Saved in this browser only; nothing is sent to a coach or synced to other devices.</p><p id="notice" role="status"></p><form id="log-form"><label for="reps">Log a session: '+book.metric+'</label><div class="row"><input id="clean" aria-label="Successful reps" type="number" min="0" max="100" required placeholder="Clean reps"><input id="reps" aria-label="Total reps" type="number" min="1" max="100" required placeholder="Total reps"><button class="solid">Log practice</button></div></form><ol class="log-list" id="log-list"></ol><div><button id="reset" type="button">Reset this position’s progress</button></div></div>'+checkHTML)
+pane('film',head('WATCH ONE THING AT A TIME','Film review','No video is uploaded to this site. Film only with parent and coach permission and keep the camera and filmer out of live play.')+'<div class="panel"><h3>What to film for '+book.name+'</h3><p>'+lesson.film+'</p><h3>Watch, change, retest</h3><ol class="lesson-steps"><li>Watch a good rep once at normal speed.</li><li>Watch a tough rep and pick only one thing to change.</li><li>Do another set and log whether the change helped.</li></ol></div>')+'</div>';
const q=s=>document.querySelector(s);
function tell(msg){q('#notice').textContent=msg;}
function save(msg){try{localStorage.setItem(id,JSON.stringify(state));tell(msg);}catch{tell('This browser blocked saving. Your changes last only while this page is open.');}}
function stats(){const n=book.drills.filter(d=>['Solid','Owned'].includes(state.levels[d[0]])).length;q('#progress-label').textContent=n+' of '+book.drills.length+' drills marked Solid or Owned';q('#meter').max=book.drills.length;q('#meter').value=n;q('#log-list').innerHTML=state.log.length?state.log.map(x=>'<li>'+esc(x.date)+' • '+esc(x.clean)+' / '+esc(x.reps)+' successful reps</li>').join(''):'<li>No practices logged yet.</li>';}
function drills(){const labels=['All','Beginner','Intermediate','Advanced','Home','Field'];q('#filters').innerHTML=labels.map(f=>'<button type="button" aria-pressed="'+(filter===f)+'" data-filter="'+f+'">'+f+'</button>').join('');q('#drill-grid').innerHTML=book.drills.filter(d=>filter==='All'||d[1]===filter||d[2]===filter).map(([k,l,place,n,gear,steps,reps,cue])=>'<details'+(k==='three-bs'?' open':'')+'><summary>'+n+' <span class="pill"> · '+l+' / '+place+'</span></summary><div class="drill-body"><p><strong>Setup:</strong> '+gear+'</p><p><strong>Do it:</strong> '+steps+'</p><p><strong>Reps:</strong> '+reps+'</p><p><strong>Coach’s cue:</strong> '+cue+'</p><div class="row" role="group" aria-label="Progress: '+n+'">'+['Learning','Solid','Owned'].map(s=>'<button type="button" data-drill="'+k+'" data-level="'+s+'" aria-pressed="'+(state.levels[k]===s)+'">'+s+'</button>').join('')+'</div></div></details>').join('');}
q('#filters').addEventListener('click',e=>{const t=e.target.closest('[data-filter]');if(t){filter=t.dataset.filter;drills();q('[data-filter="'+filter+'"]').focus();}});
q('#drill-grid').addEventListener('click',e=>{const t=e.target.closest('[data-drill]');if(!t)return;state.levels[t.dataset.drill]=t.dataset.level;for(const u of t.parentElement.children)u.setAttribute('aria-pressed',String(u===t));save('Drill progress saved.');stats();});
q('#questions').innerHTML=book.quiz.map(([s,a],i)=>'<article class="panel question"><h3>'+s+'</h3><div class="quiz" role="group" aria-label="Answer choices">'+a.map((v,j)=>'<button type="button" data-question="'+i+'" data-answer="'+j+'" aria-pressed="false">'+v+'</button>').join('')+'</div><p class="feedback" aria-live="polite"></p></article>').join('');
q('#questions').addEventListener('click',e=>{const t=e.target.closest('[data-question]');if(!t)return;const v=book.quiz[+t.dataset.question];for(const u of t.parentElement.children)u.setAttribute('aria-pressed',String(u===t));t.parentElement.nextElementSibling.textContent=(+t.dataset.answer===v[2]?'Correct. ':'Not quite. ')+v[3];});
q('#goal').value=state.goal;
q('#goal-form').addEventListener('submit',e=>{e.preventDefault();state.goal=q('#goal').value.trim();save('Goal saved.');});
q('#log-form').addEventListener('submit',e=>{e.preventDefault();const clean=Number(q('#clean').value),reps=Number(q('#reps').value);if(clean>reps){tell('Successful reps can’t exceed total reps.');return;}state.log.unshift({clean,reps,date:new Date().toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})});state.log=state.log.slice(0,30);e.target.reset();save('Practice logged.');stats();});
q('#reset').addEventListener('click',()=>{if(!window.confirm('Clear the goal, drill progress and practice log for '+book.name+' on this device?'))return;state=empty();state.check.date=dateKey();q('#goal').value='';checklist();save('This position’s progress was reset.');drills();stats();});
const dateKey=()=>new Date().toDateString();
const checkLabels=['Warmed up','Picked one skill cue',batting?'Practiced swing and take decisions':'Practiced Ball, Base, Backup','Ran one game situation','Recorded my best practice set'];
if(!state.check || state.check.date!==dateKey())state.check={date:dateKey(),items:{}};
function checklist(){q('#checks').innerHTML=checkLabels.map((label,i)=>'<label class="check-line"><input type="checkbox" data-check="'+i+'" '+(state.check.items[i]?'checked':'')+'>'+label+'</label>').join('');q('#check-count').textContent=Object.values(state.check.items).filter(Boolean).length+' of '+checkLabels.length+' done today';}
q('#checks').addEventListener('change',e=>{if(!e.target.matches('[data-check]'))return;state.check.items[e.target.dataset.check]=e.target.checked;save('Checklist updated.');q('#check-count').textContent=Object.values(state.check.items).filter(Boolean).length+' of '+checkLabels.length+' done today';});
const tabs=document.querySelector('#section-tabs');
const tabButtons=[...tabs.querySelectorAll('button')];
function openLesson(id,move=false){
 if(!sections[id])id='start';
 for(const el of document.querySelectorAll('[data-section]')) el.hidden=el.dataset.section!==id;
 for(const b of tabButtons){const active=b.dataset.tab===id;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;}
 if(move)tabs.scrollIntoView({block:'start',behavior:'instant'});
 const active=tabButtons.find(b=>b.dataset.tab===id);
 const left=active.offsetLeft;
 if(left<tabs.scrollLeft || left+active.offsetWidth>tabs.scrollLeft+tabs.clientWidth)tabs.scrollLeft=Math.max(0,left-(tabs.clientWidth-active.offsetWidth)/2);
}
function pickLesson(id){history.replaceState(null,'','#'+id);openLesson(id,true);}
tabs.addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)pickLesson(b.dataset.tab);});
tabs.addEventListener('keydown',e=>{const delta={ArrowLeft:-1,ArrowRight:1}[e.key];if(delta===undefined&&e.key!=='Home'&&e.key!=='End')return;e.preventDefault();const i=tabButtons.indexOf(document.activeElement);const next=e.key==='Home'?0:e.key==='End'?tabButtons.length-1:(i+delta+tabButtons.length)%tabButtons.length;pickLesson(tabButtons[next].dataset.tab);tabButtons[next].focus({preventScroll:true});});
addEventListener('hashchange',()=>openLesson(location.hash.slice(1),true));
q('#quick-start').addEventListener('click',()=>pickLesson('warm'));
const paths={ catching:[[[180,280],[170,242]],[[180,292],[180,280]],[[180,280],[174,300]]], shortstop:[[[137,123],[281,180]],[[137,123],[180,100]],[[137,123],[155,80]]], hitting:[[[193,269],[268,183]],[[270,180],[184,108]],[[137,123],[155,80]]], 'first-base':[[[256,153],[281,180]],[[256,153],[281,180]],[[256,153],[48,168]]], 'second-base':[[[222,107],[281,180]],[[222,107],[180,100]],[[222,107],[182,68]]], 'third-base':[[[103,157],[127,205]],[[103,157],[79,180]],[[103,157],[48,168]]], outfield:[[[180,53],[213,84]],[[276,101],[281,180]],[[276,101],[316,172]]]};
function diagram(i){
 const [a,b]=paths[key][i];const [scene,role,note]=book.assign[i];
 q('#diagram-text').innerHTML='<p class="eyebrow">'+role+'</p><h3>'+scene+'</h3><p>'+note+'</p>';
 q('#field-drawing').innerHTML='<svg viewBox="0 0 360 300" role="img" aria-label="'+esc(role+' route: '+scene)+'"><defs><pattern id="mow" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#17443a"/><rect width="15" height="30" fill="#1b4e40"/></pattern><marker id="tip-end" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#ffd166"/></marker></defs><rect width="360" height="300" rx="18" fill="url(#mow)"/><path d="M180 280 L20 120 Q180 -75 340 120 Z" fill="none" stroke="#cae9d8" stroke-width="2" opacity=".45"/><path d="M180 280 L79 180 L180 100 L281 180 Z" fill="#956444" stroke="#f8dabb" stroke-width="2"/><path d="M180 257 L106 181 L180 123 L254 181 Z" fill="#206649"/><circle cx="180" cy="193" r="18" fill="#a97347"/>'+[[180,275,'HP'],[281,180,'1B'],[180,100,'2B'],[79,180,'3B']].map(([x,y,n])=>'<rect x="'+(x-5)+'" y="'+(y-5)+'" width="10" height="10" fill="#fff6df" transform="rotate(45 '+x+' '+y+')"/><text x="'+(x+11)+'" y="'+(y+4)+'" fill="white" font-size="12" font-weight="bold">'+n+'</text>').join('')+'<text x="57" y="90" fill="#d5efdc" font-size="13">LF</text><text x="171" y="35" fill="#d5efdc" font-size="13">CF</text><text x="286" y="90" fill="#d5efdc" font-size="13">RF</text><path d="M'+a.join(' ')+' L'+b.join(' ')+'" fill="none" stroke="#ffd166" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 5" marker-end="url(#tip-end)"/><circle cx="'+a[0]+'" cy="'+a[1]+'" r="8" fill="#2dd4bf" stroke="#fff" stroke-width="2"/></svg>';
 for(const el of q('#diagram-options').children)el.setAttribute('aria-pressed',String(+el.dataset.scene===i));
}
q('#diagram-options').addEventListener('click',e=>{const t=e.target.closest('[data-scene]');if(t)diagram(+t.dataset.scene);});
const sharePanel=document.createElement('div');sharePanel.className='guide-share';sharePanel.innerHTML=shareBar(shareControl('Share just '+book.name,key,book.name+' Playbook')+(combined?shareControl('Share whole playbook','playbook','All-in-one Softball Playbook'):''));root.querySelector('.play-hero').after(sharePanel);
if(combined&&book){const bar=document.createElement('div');bar.className='defense-back';bar.innerHTML='<a href="'+href('playbook')+'">All playbook sections</a><a href="'+href(key)+'">Open separate '+book.name+' link</a>';root.prepend(bar);}
if(!batting)CoverageGuide.mount(key);q('[data-go-advanced]')?.addEventListener('click',()=>{pickLesson('advanced');document.getElementById('t-advanced').focus({preventScroll:true});});
diagram(0);checklist();openLesson(location.hash.slice(1));
drills();stats();if(blocked)tell('Browser storage may be unavailable. Progress may not survive a reload.');
}
