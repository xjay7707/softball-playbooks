const {readFileSync:read,writeFileSync:write,mkdirSync}=require('node:fs');
const {createHash}=require('node:crypto');
const vm=require('node:vm');
const sources=['data.js','lessons.js','coverage-data.js','coverage.js','app.js'];
const parts=sources.map(f=>read(f,'utf8'));
const bytes="(function () {\n'use strict';\n"+parts.join('\n;\n')+"\n})();\n";
const fingerprint=createHash('sha256').update(bytes).digest('hex').slice(0,16);
const asset='assets/playbook-'+fingerprint+'.js';
mkdirSync('assets',{recursive:true});write(asset,bytes);
const window={};
vm.runInNewContext(parts[0]+'\n'+parts[1],{window});
const books=window.PLAYBOOKS, lessons=window.LESSONS;
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fallback(key,up){
 if(books[key]){
  const b=books[key], l=lessons[key];
  return '<section><p class="eyebrow">Fastpitch training</p><h1>'+e(b.name)+' Playbook</h1><p class="lead">'+e(b.intro)+'</p><article class="panel"><h2>Start here</h2><ul>'+l.rules.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul></article></section><section><h2>Practice drills</h2><div class="grid">'+b.drills.map(([,level,place,name,setup,steps,reps,cue])=>'<article class="panel"><p class="pill">'+e(level)+' · '+e(place)+'</p><h3>'+e(name)+'</h3><p>'+e(setup)+'</p><p>'+e(steps)+'</p><p><strong>'+e(reps)+'</strong> · '+e(cue)+'</p></article>').join('')+'</div></section>';
 }
 const combined=key==='playbook';
 return '<section><h1>'+ (combined?'All-in-one Softball Playbook':'Softball Playbooks') +'</h1><p class="lead">Pick a guide to get started.</p>'+(!combined?'<p><a href="'+up+'playbook/">Open the all-in-one Softball Playbook</a></p>':'')+'<div class="grid">'+Object.entries(books).map(([k,b])=>'<a class="tile" href="'+up+k+'/"><strong>'+e(b.name)+'</strong><span>'+e(b.motto)+'</span></a>').join('')+'</div></section>';
}
for(const k of ['', 'playbook', ...Object.keys(books)]){
 const path=(k?k+'/':'')+'index.html',up=k?'../':'./';
 let html=read(path,'utf8');
 html=html.replace(/<script defer src="[^"]+(?:data|lessons|coverage|app|playbook-[a-f0-9]+)\.js"><\/script>/g,'');
 const title=books[k]?books[k].name+' Playbook':k==='playbook'?'All-in-one Softball Playbook':'Softball Playbooks';
 html=html.replace(/<title>[^<]*<\/title>/,'<title>'+e(title)+'</title>').replace(/<meta property="og:title" content="[^"]*">/g,'');
 html=html.replace(/<meta (?:property|name)="(?:og:[^"]+|twitter:card)" content="[^"]*">/g,'').replace(/<link rel="apple-touch-icon" href="[^"]*">/g,'');
 const publicBase='https://xjay7707.github.io/softball-playbooks/';
 const preview=publicBase+'previews/'+(books[k]?k:'playbook')+'-square.jpg';
 const description=books[k]?books[k].motto+' Drills and game reads for fastpitch players.':'Hitting, catching, infield, and outfield training guides in one place.';
 const metadata={'og:type':'website','og:title':title,'og:description':description,'og:site_name':'Softball Playbooks','og:url':publicBase+(k?k+'/':''),'og:image':preview,'og:image:width':'1080','og:image:height':'1080','og:image:alt':title+' preview with a softball and field diagram.'};
 const tags=Object.entries(metadata).map(([n,v])=>'<meta property="'+n+'" content="'+e(v)+'">').join('')+'<meta name="twitter:card" content="summary_large_image"><link rel="apple-touch-icon" href="'+publicBase+'previews/icon.png">';
 html=html.replace('</head>',tags+'<script defer src="'+up+asset+'"></script></head>');
 html=html.replace(/<main id="content">[\s\S]*?<\/main>/,'<main id="content">'+fallback(k,up)+'</main>');
 html=html.replace('These interactive playbooks require JavaScript.','The written guide works without JavaScript. Enable it for interactive tabs, quizzes, and progress.');
 write(path,html);
}
console.log(asset);
