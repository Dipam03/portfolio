'use strict';
const $=(q,root=document)=>root.querySelector(q),$$=(q,root=document)=>[...root.querySelectorAll(q)];
const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)');
let motionOff=reduce.matches;
try{const saved=localStorage.getItem('dg-v5-theme');if(saved==='dark'||saved==='light')root.dataset.theme=saved;motionOff=reduce.matches||localStorage.getItem('dg-v5-motion')==='off';}catch{}
const theme=$('#theme-toggle'),motion=$('#motion-toggle');
function syncTheme(){const light=root.dataset.theme==='light';theme.textContent=light?'☾':'☼';theme.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');$('meta[name=theme-color]').content=light?'#f3f3ee':'#101215';}
syncTheme();theme.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('dg-v5-theme',root.dataset.theme);}catch{}syncTheme();});
function syncMotion(){root.classList.toggle('motion-off',motionOff);motion.textContent=motionOff?'▶':'Ⅱ';motion.setAttribute('aria-pressed',String(motionOff));motion.setAttribute('aria-label',motionOff?'Play animations':'Pause animation');if(motionOff){$$('.project-mock,.hero-photo').forEach(el=>{['--tilt-x','--tilt-y','--vx','--vy','--px','--py'].forEach(v=>el.style.removeProperty(v));});$$('.reveal').forEach(el=>el.classList.add('in-view'));}requestFrame();}
motion.addEventListener('click',()=>{motionOff=!motionOff;try{localStorage.setItem('dg-v5-motion',motionOff?'off':'on');}catch{}syncMotion();});
reduce.addEventListener('change',e=>{if(e.matches){motionOff=true;syncMotion();}});
const menu=$('#menu-toggle'),nav=$('#nav');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu');}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu');});
$$('#nav a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))closeMenu();});
const links=$$('#nav a'),sections=links.map(a=>$(a.getAttribute('href'))),workCards=$$('.work-card'),workNav=$$('.work-nav a');
const controls=$('#archive-controls'),cards=$$('.archive-card'),filterButtons=$$('.filter'),search=$('#project-search'),more=$('#show-more'),count=$('#project-count'),empty=$('#empty-projects');
let category='all',expanded=false;controls.hidden=false;
function renderProjects(){const q=search.value.toLowerCase().trim();const matching=cards.filter(c=>(category==='all'||c.dataset.category.split(' ').includes(category))&&(!q||c.textContent.toLowerCase().includes(q)));const shown=expanded||category!=='all'||q?matching.length:6;const visible=new Set(matching.slice(0,shown));cards.forEach(c=>c.hidden=!visible.has(c));count.textContent=matching.length?'Showing '+visible.size+' of '+matching.length+' projects':'0 projects';empty.hidden=matching.length!==0;more.hidden=category!=='all'||!!q||matching.length<=6;more.textContent=expanded?'Show fewer projects ↑':'Show all '+cards.length+' projects ↓';requestFrame();}
filterButtons.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;filterButtons.forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});renderProjects();}));
search.addEventListener('input',renderProjects);more.addEventListener('click',()=>{expanded=!expanded;renderProjects();if(!expanded)$('#projects').scrollIntoView({behavior:motionOff?'auto':'smooth'});});
const copy=$('#copy-email'),status=$('#copy-status');if(navigator.clipboard){copy.hidden=false;copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('dipamg13@gmail.com');status.textContent='Email copied.';}catch{status.textContent='Email: dipamg13@gmail.com';}});}
$('#year').textContent=new Date().getFullYear();
const reveals=$$('.reveal');
if('IntersectionObserver' in window){
 const revealObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');revealObserver.unobserve(entry.target);}});},{threshold:.05,rootMargin:'0px 0px 24px 0px'});
 reveals.forEach((el,i)=>{if(el.matches('.archive-card,.skill-card,.mini-work'))el.style.setProperty('--delay',i%3*55+'ms');revealObserver.observe(el);});
 const visibilityObserver=new IntersectionObserver(entries=>{entries.forEach(e=>e.target.classList.toggle('motion-visible',e.isIntersecting));requestFrame();},{rootMargin:'110px 0px',threshold:0});
 workCards.forEach(c=>visibilityObserver.observe(c));
}else{reveals.forEach(e=>e.classList.add('in-view'));workCards.forEach(c=>c.classList.add('motion-visible'));}
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const glow=$('#page-glow'),hero=$('#hero-image'),photo=$('.hero-photo');
let goalX=innerWidth*.7,goalY=innerHeight*.3,currentX=goalX,currentY=goalY,frame=0;
const depth=workCards.map(c=>({card:c,mock:$('.project-mock',c),x:0,y:0,tx:0,ty:0}));
function frameUpdate(){
 frame=0;
 const max=document.documentElement.scrollHeight-innerHeight;
 root.style.setProperty('--progress',max>0?clamp(scrollY/max,0,1).toFixed(4):'0');
 let current=sections[0];for(const section of sections){if(section&&section.getBoundingClientRect().top<150)current=section;}
 if(max-scrollY<20)current=sections.at(-1);
 links.forEach(a=>{const active=a.getAttribute('href')==='#'+current.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
 // Work navigation tracks the closest on-screen flagship card without scrolling automatically.
 const focus=workCards.map(c=>({c,r:c.getBoundingClientRect()})).filter(x=>x.r.bottom>110&&x.r.top<innerHeight*.75).sort((a,b)=>Math.abs(a.r.top-150)-Math.abs(b.r.top-150))[0];
 if(focus)workNav.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+focus.c.id));
 if(motionOff||document.hidden)return;
 let moving=false;
 currentX+=(goalX-currentX)*.18;currentY+=(goalY-currentY)*.18;
 glow.style.setProperty('--mouse-x',currentX.toFixed(1)+'px');glow.style.setProperty('--mouse-y',currentY.toFixed(1)+'px');
 if(Math.abs(goalX-currentX)+Math.abs(goalY-currentY)>.6)moving=true;
 const hr=hero.getBoundingClientRect();
 if(hr.bottom>0&&hr.top<innerHeight){const v=clamp((innerHeight*.5-(hr.top+hr.height*.5))/12,-18,18);photo.style.setProperty('--py',v.toFixed(1)+'px');}
 for(const d of depth){
  if(!d.card.classList.contains('motion-visible'))continue;
  const r=d.card.getBoundingClientRect();
  const scrollDepth=clamp((innerHeight*.5-(r.top+r.height*.5))/32,-13,13);
  const dy=d.ty+scrollDepth;
  d.x+=(d.tx-d.x)*.20;d.y+=(dy-d.y)*.20;
  d.mock.style.setProperty('--vx',d.x.toFixed(2)+'px');d.mock.style.setProperty('--vy',d.y.toFixed(2)+'px');
  d.mock.style.setProperty('--tilt-x',clamp(-d.ty*.45+3,-7,7).toFixed(2)+'deg');d.mock.style.setProperty('--tilt-y',clamp(d.tx*.5-4,-10,10).toFixed(2)+'deg');
  if(Math.abs(d.tx-d.x)+Math.abs(dy-d.y)>.5)moving=true;
 }
 if(moving)requestFrame();
}
function requestFrame(){if(!frame)frame=requestAnimationFrame(frameUpdate);}
addEventListener('scroll',requestFrame,{passive:true});addEventListener('resize',requestFrame,{passive:true});
addEventListener('pointermove',e=>{if(!motionOff&&fine.matches){goalX=e.clientX;goalY=e.clientY;requestFrame();}},{passive:true});
depth.forEach(d=>{d.card.addEventListener('pointermove',e=>{if(motionOff||!fine.matches)return;const r=d.card.getBoundingClientRect();d.tx=clamp((e.clientX-r.left-r.width*.5)*.035,-12,12);d.ty=clamp((e.clientY-r.top-r.height*.5)*.035,-12,12);requestFrame();});d.card.addEventListener('pointerleave',()=>{d.tx=d.ty=0;requestFrame();});});
$$('.magnet').forEach(el=>{el.addEventListener('pointermove',e=>{if(motionOff||!fine.matches)return;const r=el.getBoundingClientRect();el.style.transform='translate('+((e.clientX-r.left-r.width/2)*.09)+'px,'+((e.clientY-r.top-r.height/2)*.14)+'px)';});el.addEventListener('pointerleave',()=>el.style.transform='');});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestFrame();});
root.classList.add('js');syncMotion();renderProjects();requestFrame();
