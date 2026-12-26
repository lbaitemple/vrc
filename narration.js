import {buildSections,makeQueue,NarrationPlayer} from './narration-core.js';
const E=(tag,text,cls)=>{let el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el};
const IGNORE='[data-narration-ignore],nav,footer,script,style,template,noscript,pre,button,input,select,textarea,iframe,canvas,video,audio,svg,[hidden],[aria-hidden="true"],.hidden,[role="status"],[role="alert"],[aria-live],.enc-sidebar,.lab-sidebar,.feedback,.component-feedback,.artifact,.inline-error,.lab-meta,.review-item,.completion-status,.telemetry,.monitor-summary,.metrics,.pose-cards,.progress-row,#hardwareHost,#hardwarePanel,#hardwareProjectRecord,#reviewContent,#revisionMeta,#comparison,#trialTable,#pointRows,#log,#notice,#editorStatus,#contactnames,#status,#viewstatus,#editmsg,#jointDelta,#forwardStatus,#ikStatus,#recordStatus,#storeStatus';
const CANDIDATE='h1,h2,h3,h4,h5,h6,p,li,dt,dd,figcaption,summary,tr,blockquote,label,.callout,.hw-note,.warning,.minor,.caption,.note-prompt,.goal,.coord-live,[data-narration-block]';
const tidy=s=>String(s||'').replace(/\s+/g,' ').trim();
function visible(el,root){
 if(el.closest(IGNORE))return false;
 for(let n=el;n&&n!==root.parentElement;n=n.parentElement){
  if(n.tagName==='DETAILS'&&!n.open){
   const summary=Array.from(n.children).find(ch=>ch.tagName==='SUMMARY');
   if(!summary||!(summary===el||summary.contains(el)))return false;
  }
  const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden'||s.visibility==='collapse')return false;
 }
 return true;
}
function isCandidate(el,root){
 if(!el.matches(CANDIDATE)||!visible(el,root))return false;
 // Ignore ordinary form-field labels; read learning task checkboxes and quiz choices, not their values.
 if(el.tagName==='LABEL'&&!el.querySelector('input[type="checkbox"],input[type="radio"]'))return false;
 if(el.tagName!=='TR'&&el.closest('tr'))return false;
 return true;
}
function blockText(el,root){
 const out=[];
 function walk(n){
  if(n.nodeType===Node.TEXT_NODE){out.push(n.textContent);return}
  if(n.nodeType!==Node.ELEMENT_NODE)return;
  if(n!==el&&(!visible(n,root)||isCandidate(n,root)))return;
  if(n.tagName==='BR'){out.push(' ');return}
  const block=['DIV','P','SECTION','DT','DD','LI','TD','TH','OUTPUT','SMALL'].includes(n.tagName)||(n.parentElement===el&&el.hasAttribute('data-narration-block')&&['STRONG','B'].includes(n.tagName));
  if(block)out.push(' ');for(const c of n.childNodes)walk(c);if(block)out.push(' ');
 }
 walk(el);return tidy(out.join(''));
}
function tableText(tr,root){
 const cells=Array.from(tr.cells).map(td=>blockText(td,root));
 if(!cells.some(Boolean))return '';
 const headings=Array.from(tr.closest('table')?.tHead?.rows?.[0]?.cells||[]).map(td=>blockText(td,root));
 const isHeader=Array.from(tr.cells).every(td=>td.tagName==='TH');
 return cells.map((cell,i)=>cell?(!isHeader&&headings.length===cells.length&&headings[i]?headings[i]+': '+cell:cell):'').filter(Boolean).join('. ')+'.';
}
function collect(){
 const main=document.querySelector('main')||document.querySelector('article');if(!main)return [];
 // Start with the main title and only currently visible lesson material.
 const found=[];
 for(const node of main.querySelectorAll(CANDIDATE)){
  if(!isCandidate(node,main))continue;
  const text=node.tagName==='TR'?tableText(node,main):blockText(node,main);if(!text)continue;
  if(/^loading (laboratory|notebook)/i.test(text))continue;
  const heading=/^H[1-6]$/.test(node.tagName)?Number(node.tagName[1]):0;
  if(found.at(-1)?.text===text)continue;
  found.push({text,heading,element:node});
 }
 return buildSections(found);
}
// Shared section-navigation helpers. A heading remains below the measured sticky
// toolbar rather than disappearing beneath it, including at responsive widths.
export function findSectionAnchor(sections,selected,fallback=null){
 const section=selected==='all'?sections[0]:sections.find(s=>s.id===selected);
 if(!section)return fallback;
 const candidates=section.blocks.filter(b=>b.element?.isConnected).map(b=>b.element);
 const heading=section.blocks.find(b=>b.heading>0&&b.element?.isConnected)?.element;
 return heading||candidates[0]||fallback;
}
export function sectionScrollTop(elementTop,scrollY,toolbarHeight,gap=12){
 return Math.max(0,Math.round(elementTop+scrollY-Math.ceil(toolbarHeight)-gap));
}
const main=typeof document!=='undefined'?document.querySelector('main'):null;
if(main&&!document.querySelector('.vrcl-audio'))mount(main);
function mount(main){
 const bar=E('section',null,'vrcl-audio');bar.setAttribute('aria-label','Read aloud');
 const heading=E('div','Read aloud','audio-heading');const icon=E('span','🔊');icon.setAttribute('aria-hidden','true');heading.prepend(icon);
 const controls=E('div',null,'audio-controls'),options=E('div',null,'audio-options');
 const play=E('button','▶ Play','audio-play'),stop=E('button','■ Stop'),prev=E('button','‹ Back'),next=E('button','Next ›');
 for(const b of [play,stop,prev,next])b.type='button';
 prev.title='Previous spoken passage';next.title='Next spoken passage';stop.title='Stop and reset narration';
 controls.append(play,stop,prev,next);
 function select(label,cls){
  const l=E('label',label),s=E('select',null,cls);s.setAttribute('aria-label',label);l.append(s);options.append(l);return s
 }
 const scope=select('Listen to','audio-scope'),speed=select('Speed','audio-speed'),voice=select('Voice','audio-voice');
 for(const value of [.75,1,1.15,1.3,1.5])speed.add(new Option(value+'×',String(value)));speed.value='1';
 voice.add(new Option('System default',''));
 const status=E('div',null,'audio-status'),progress=E('progress'),statusText=E('span','Ready. Choose Play to listen to the current page.');progress.max=1;progress.value=0;progress.setAttribute('aria-label','Read-aloud progress');statusText.setAttribute('role','status');statusText.setAttribute('aria-live','polite');status.append(progress,statusText);bar.append(heading,controls,options,status);main.before(bar);
 // Match sticky sidebar and anchor offsets to the actual toolbar height,
 // including wrapped mobile controls and changes in the playback status.
 const measureToolbar=()=>document.documentElement.style.setProperty('--vrcl-audio-height',Math.ceil(bar.getBoundingClientRect().height)+'px');
 measureToolbar();
 if(typeof ResizeObserver==='function'){const audioResizeObserver=new ResizeObserver(measureToolbar);audioResizeObserver.observe(bar);}
 else window.addEventListener('resize',measureToolbar);
 let synth=null;try{if('speechSynthesis' in window&&'SpeechSynthesisUtterance' in window)synth=window.speechSynthesis}catch{}
 let sections=[],voices=[],highlight=null,player=null,lastView='';
 const SETTINGS='vrcl-audio-preferences-v1';let preferences={rate:'1',voice:''};
 try{const p=JSON.parse(localStorage.getItem(SETTINGS)||'{}');if(p&&Array.from(speed.options).some(o=>o.value===p.rate))preferences.rate=p.rate;if(p&&typeof p.voice==='string')preferences.voice=p.voice}catch{}
 speed.value=preferences.rate;
 function save(){preferences={rate:speed.value,voice:voice.value};try{localStorage.setItem(SETTINGS,JSON.stringify(preferences))}catch{}}
 function refreshScopes(reset=false){
  const choice=reset?'all':scope.value||'all';sections=collect();scope.replaceChildren(new Option('Entire current page','all'));
  for(const s of sections)if(s.blocks.length)scope.add(new Option(s.label,s.id));
  scope.value=Array.from(scope.options).some(o=>o.value===choice)?choice:'all';
 }
 refreshScopes(true);
 function refreshVoices(){
  if(!synth)return;try{
   voices=synth.getVoices().filter(v=>(v.lang||'').toLowerCase().startsWith('en'));
   voices.sort((a,b)=>Number(b.localService)-Number(a.localService)||Number(b.default)-Number(a.default)||a.name.localeCompare(b.name));
   const old=voice.value||preferences.voice;voice.replaceChildren(new Option('System default',''));
   voices.forEach((v,i)=>voice.add(new Option(v.name+(v.localService?' · local':''),v.voiceURI||'voice-'+i)));
   if(Array.from(voice.options).some(o=>o.value===old))voice.value=old;
   else if(!old){const v=voices.find(x=>x.localService&&x.default)||voices.find(x=>x.localService);if(v)voice.value=v.voiceURI||'voice-'+voices.indexOf(v)}
  }catch{}
 }
 function getSettings(){return {rate:Number(speed.value),voice:voices.find((v,i)=>(v.voiceURI||'voice-'+i)===voice.value)||null}}
 function show(s){
  if(highlight){highlight.classList.remove('vrcl-spoken-block');highlight=null}
  const active=s.state==='playing'||s.state==='paused';play.textContent=s.state==='playing'?'Ⅱ Pause':s.state==='paused'?'▶ Resume':s.state==='finished'?'↻ Replay':'▶ Play';play.setAttribute('aria-label',s.state==='playing'?'Pause narration':s.state==='paused'?'Resume narration':'Play narration');stop.disabled=!active;prev.disabled=!active||s.index===0;next.disabled=!active||s.index>=s.total-1;scope.disabled=false;speed.disabled=s.state==='playing';voice.disabled=s.state==='playing';progress.max=Math.max(1,s.total);progress.value=s.state==='finished'?s.total:Math.min(s.index,s.total);statusText.classList.toggle('audio-error',s.state==='error');
  if(s.state==='playing'){
   if(s.item?.element?.isConnected){highlight=s.item.element;highlight.classList.add('vrcl-spoken-block')}
   statusText.textContent='Playing '+s.item.section+' · passage '+(s.index+1)+' of '+s.total+'.';
  }else if(s.state==='paused')statusText.textContent='Paused · passage '+(s.index+1)+' of '+s.total+'. Resume restarts this short passage.';
  else if(s.state==='finished')statusText.textContent='Playback finished. Choose Replay or another section.';
  else if(s.state==='error')statusText.textContent='Playback unavailable ('+s.error+'). Choose another installed English voice or try a different browser.';
  else statusText.textContent='Ready. Narration uses browser voices; some voices require internet access.';
  if(typeof ResizeObserver!=='function')measureToolbar();
 }
 function navigateToSection(){
  if(player&&player.state!=='idle')player.stop();
  refreshScopes();
  const target=findSectionAnchor(sections,scope.value,main.querySelector('h1')||main);
  if(!target)return;
  measureToolbar();
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const top=sectionScrollTop(target.getBoundingClientRect().top,window.scrollY,bar.getBoundingClientRect().height);
  window.scrollTo({top,behavior:reduced?'auto':'smooth'});
 }
 scope.onchange=navigateToSection;
 if(!synth){
  [play,stop,prev,next,speed,voice].forEach(el=>el.disabled=true);
  statusText.textContent='Speech playback is not available in this browser. The section selector still navigates the written lab.';
  statusText.classList.add('audio-error');
  window.addEventListener('vrcl-narration-view-change',()=>refreshScopes(true));
  window.addEventListener('popstate',()=>refreshScopes(true));
  window.addEventListener('load',()=>refreshScopes());
  main.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS')refreshScopes()},true);
  return;
 }
 player=new NarrationPlayer(synth,(txt,settings)=>{
  const u=new SpeechSynthesisUtterance(txt);u.lang=settings.voice?.lang||'en-US';if(settings.voice)u.voice=settings.voice;u.rate=settings.rate||1;return u
 },show);
 refreshVoices();if(synth.addEventListener)synth.addEventListener('voiceschanged',refreshVoices);
 const reselect=()=>{save();if(player.state==='finished'||player.state==='error')player.stop()};
 speed.onchange=reselect;voice.onchange=reselect;
 function viewKey(){return location.pathname+location.search+'|'+(document.querySelector('main>section:not(.hidden)')?.id||'')+'|'+(document.querySelector('[data-pane].active')?.dataset.pane||'')}
 lastView=viewKey();
 play.onclick=()=>{
  if(player.state==='playing'){player.pause();return}
  if(player.state==='paused'){player.resume(getSettings());return}
  if(lastView!==viewKey()){lastView=viewKey();refreshScopes(true)}else refreshScopes();
  const queue=makeQueue(sections,scope.value);if(!queue.length){statusText.textContent='No visible instructional text is available yet. Try opening a lesson or article first.';return}
  save();player.start(queue,getSettings());
 };
 stop.onclick=()=>player.stop();prev.onclick=()=>player.skip(-1);next.onclick=()=>player.skip(1);
 function changed(){player.stop();lastView=viewKey();refreshScopes(true)}
 window.addEventListener('vrcl-narration-view-change',changed);
 window.addEventListener('popstate',changed);
 window.addEventListener('pagehide',()=>{if(player.state==='playing'||player.state==='paused')player.stop()});
 // Native details can be expanded while listening; the active queue is an explicit snapshot.
 main.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&!['playing','paused'].includes(player.state))refreshScopes()},true);
 // Deferred module pages may finish rendering after this script initializes.
 window.addEventListener('load',()=>{if(!['playing','paused'].includes(player.state))refreshScopes()});
 show({state:'idle',index:0,total:0});
}
