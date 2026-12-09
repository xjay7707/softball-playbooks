'use strict';
window.CoverageGuide=(()=>{
const plays=window.COVERAGES;
const names=['First Base','Second Base','Third Base','Left Field','Center Field','Right Field','Catching','Shortstop'];
const short=['1B','2B','3B','LF','CF','RF','C','SS'];
const byPage={'first-base':0,'second-base':1,'third-base':2,outfield:3,catching:6,shortstop:7};
const start=[
 ['On the fair side near first, usually a little toward home from the bag. Leave yourself room to move sideways and beat a throw to first.','Watch bunt or slap signals and the coach’s depth call. Start in only if your team asks.'],
 ['Between first and second, roughly toward the back of the infield at normal depth if you can still field and throw comfortably.','With a runner on first and fewer than two outs, your coach may bring you closer to second for two. Confirm who has the bag.'],
 ['In fair territory near third, often a little toward home from the bag. Set only as close as you can safely react.','Bunt threat or an infield-in call may bring you forward; protect the line or play deeper only when your coach calls it.'],
 ['In left field between the line and the left-center gap. Set enough depth to get behind a deep ball without giving away every shallow one.','Primary job: balls on your side. When it stays in the infield, close behind left-side fielders and get beyond a throw to third when assigned.'],
 ['In the middle of the outfield, lined up with the hitter unless shifted. Be ready to move into either gap.','Primary job: middle and your called gap. On an infield play, support the middle and get beyond a throw to second when assigned.'],
 ['In right field between the right-field line and the right-center gap. Set your depth for the hitter and your range.','Primary job: balls on your side. When it stays in the infield, close behind right-side fielders and get beyond a throw to first when assigned.'],
 ['Start behind home with a clear view and a safe distance from the bat, as your coach directs.','Use full gear for live receiving. With runners on, confirm the likely throw, home coverage, and your priority if the pitch gets away.'],
 ['Start between second and third at a depth where you can reach the hole and still make a controlled throw.','With runners on, check double-play depth, confirm who covers second and know when the team wants you at third or in the relay.']
];
const xy={CP:[180,294],SP:[138,130],HP:[180,280],1:[276,183],2:[180,108],3:[84,183], '1P':[259,163],'2P':[224,123],'2NEAR':[204,123],'3P':[101,162],L:[66,71],C:[180,48],R:[292,71],B1:[315,149],B2:[180,68],B2S:[201,90],B3:[45,149],B3R:[41,179],LC:[122,86],RC:[238,86],LCB:[108,59],'1IN':[246,201],'2IN':[215,163],'3IN':[112,202],BUNT1:[209,233],BUNT3:[148,232],CUT:[218,140]};
const loc=['1P','2P','3P','L','C','R','CP','SP'];
const preOverride={run1:{1:'2NEAR'},run3:{0:'1IN',1:'2IN',2:'3IN'},loaded:{0:'1IN',1:'2IN',2:'3IN'},bunt:{0:'1IN',1:'2P',2:'3IN'},secondThird:{1:'2IN',2:'3IN'}};
const runnerNames=['bases empty','runner on first','runner on second','runners on first and second','runner on third','runners on first and third','runners on second and third','bases loaded'];
const choices=(role,id)=>byPage[id]===3?'<div class="coverage-roles row" role="group" aria-label="Outfield position">'+[3,4,5].map(i=>'<button type="button" data-coverage-role="'+i+'" aria-pressed="'+(i===role)+'">'+names[i]+'</button>').join('')+'</div>':'';
const beginner=(id)=>'<div class="panel"><p>Pick your position. These are starting spots, not marks in the dirt. Adjust for the hitter, your range, the score, outs, runners, and your coach’s call.</p><div id="starter-pos">'+choices(byPage[id],id)+'</div><div class="coverage-layout"><div id="starter-map"></div><div id="starter-copy" aria-live="polite"></div></div><p class="lesson-cue"><strong>Before each pitch:</strong> Know the outs and runners. Ask: If it’s hit to me, what’s my play? If it’s away, what base or backup is mine?</p></div><div class="band gap"><h3>Ready for game situations?</h3><p>See where to go with runners on, on bunts, steals and pickoffs, and when the throw comes from the outfield.</p><button type="button" class="solid" data-go-advanced>Open Advanced</button></div>';
const advanced=(id)=>'<div class="panel"><p>These are <strong>example fastpitch rotations</strong>, not universal assignments. Rehearse your team’s call and check your league’s rules before using steals, pickoffs or special coverage. Keep runners’ paths clear.</p><div id="advanced-pos">'+choices(byPage[id],id)+'</div><label for="coverage-play">Game situation</label><select id="coverage-play">'+[['Runners and starting depth',plays.slice(0,8)],['Steals and pickoffs',plays.slice(8,14)],['Bunts, outfield and relays',plays.slice(14)]].map(([m,rows])=>'<optgroup label="'+m+'">'+rows.map(([k,b,title])=>'<option value="'+k+'">'+title+'</option>').join('')+'</optgroup>').join('')+'</select><div class="coverage-layout"><div><div id="coverage-map"></div><p class="coverage-key"><b>●</b> Pre-pitch spot · <b>➜</b> Example move · <b>◆</b> Runner</p></div><div id="coverage-copy" aria-live="polite"></div></div><details class="gap"><summary>See all eight fielders’ jobs on this play</summary><div id="all-cover"></div></details></div><div class="band gap"><h3>Ball, Base, Backup</h3><p>If it’s yours, field it and make the called play. If it isn’t, cover your assigned base. If you have neither job, get behind the play along the actual throw line. After throwing, ask what job is open next.</p><p>Start with a walk-through: call out the ball, the base and who backs up before adding live reps.</p></div><p class="muted gap">Coaching reference: <a href="https://softball.redondosunset.com/wp-content/uploads/sites/3/2023/05/playbook-of-defensive-situations.pdf" target="_blank" rel="noopener">USA Softball defensive situations</a> · <a href="https://www.usasoftball.com/official-rulebook/" target="_blank" rel="noopener">USA Softball rulebook</a>. Follow your league’s own adaptations.</p>';
function map(role,bits,to,startAt,prefix){
const [x,y]=xy[startAt], [u,v]=xy[to]||xy[startAt];
const normal=loc.map((at,i)=>{const [a,b]=xy[at];if(i===role)return '';return '<text x="'+a+'" y="'+(b-8)+'" fill="#cbe5d8" font-size="12" text-anchor="middle">'+short[i]+'</text><circle cx="'+a+'" cy="'+b+'" r="3" fill="#cbe5d8"/>';}).join('');
const bases=[[xy[1],1,'1B'],[xy[2],2,'2B'],[xy[3],4,'3B']].map(([[a,b],mask,m])=>'<rect x="'+(a-5)+'" y="'+(b-5)+'" width="10" height="10" fill="'+(bits&mask?'#ffd166':'#fff')+'" transform="rotate(45 '+a+' '+b+')"/><text x="'+(a+12)+'" y="'+(b+6)+'" font-size="12" fill="white">'+m+'</text>').join('');
return '<svg viewBox="0 0 360 306" role="img" aria-label="'+names[role]+', '+runnerNames[bits]+(to!==startAt?', showing a starting spot and movement':', showing starting spot')+'"><defs><marker id="'+prefix+'-point" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#ffd166"/></marker></defs><rect width="360" height="306" rx="14" fill="#225047"/><path d="M180 280 L22 130 Q180 -70 338 130 Z" fill="#2a6252" stroke="#c7ddcc" stroke-width="2"/><path d="M180 280 L84 183 L180 108 L276 183 Z" fill="#a27152" stroke="#fae2bd" stroke-width="2"/><path d="M180 254 L111 184 L180 130 L249 184 Z" fill="#2a6252"/><circle cx="180" cy="196" r="17" fill="#a27152"/><circle cx="180" cy="280" r="5" fill="#fff"/>'+normal+bases+(u!==x||v!==y?'<path d="M'+x+' '+y+'L'+u+' '+v+'" fill="none" stroke="#ffd166" stroke-width="4" stroke-dasharray="6 4" marker-end="url(#'+prefix+'-point)"/>':'')+'<circle cx="'+x+'" cy="'+y+'" r="7" fill="#6cf1da" stroke="#12282a" stroke-width="2"/><text x="'+x+'" y="'+(y-10)+'" fill="#fff" font-size="12" font-weight="bold" stroke="#19352d" stroke-width="3" paint-order="stroke" text-anchor="middle">'+short[role]+'</text></svg>';
}
function mount(id){
const q=s=>document.querySelector(s);
const select=q('#coverage-play');
let role=byPage[id], starterRole=role;
function normal(){q('#starter-copy').innerHTML='<p class="eyebrow">Bases empty · before the pitch</p><h3>'+names[starterRole]+'</h3><p>'+start[starterRole][0]+'</p><p>'+start[starterRole][1]+'</p>';q('#starter-map').innerHTML=map(starterRole,0,loc[starterRole],loc[starterRole],'starter');}
function next(){
const [k,b,title,rows,moves]=plays.find(p=>p[0]===select.value)||plays[0];
const pre=preOverride[k]?.[role]??loc[role];
q('#coverage-map').innerHTML=map(role,b,moves[role],pre,'cover');
q('#coverage-copy').innerHTML='<p class="eyebrow">'+runnerNames[b]+' · '+names[role]+'</p><h3>'+title+'</h3><p>'+rows[role]+'</p>';
q('#all-cover').innerHTML='<dl>'+rows.map((r,i)=>'<dt><strong>'+names[i]+'</strong></dt><dd>'+r+'</dd>').join('')+'</dl>';
}
function switchRole(container,fn){container.addEventListener('click',e=>{const t=e.target.closest('[data-coverage-role]');if(!t)return;for(const b of container.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===t));fn(+t.dataset.coverageRole);});}
switchRole(q('#starter-pos'),i=>{starterRole=i;normal();});switchRole(q('#advanced-pos'),i=>{role=i;next();});select.addEventListener('change',next);
normal();next();
}
return {mount,beginner,advanced};
})();
