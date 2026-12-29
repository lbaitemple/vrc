import {ARTICLES} from './encyclopedia-data.js';
import {COMPONENT_CHECKS} from './component-checks.js';
const $=id=>document.getElementById(id);
const tags=[...new Set(ARTICLES.map(a=>a.category))];
const el=(tag,{cls='',text='',attrs={}}={})=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;for(let [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
const link=(text,href,cls='')=>el('a',{text,cls,attrs:{href}});
const outside=(text,href)=>el('a',{text,attrs:{href,target:'_blank',rel:'noopener noreferrer'}});
const urlFor=id=>'encyclopedia.html?component='+encodeURIComponent(id);
const chosen=()=>new URLSearchParams(location.search).get('component');
let active=ARTICLES.find(a=>a.id===chosen())||null;
function thumbnail(video,kind){
 let panel=el('div',{cls:kind});let fallback=el('span',{cls:'thumb-fallback',text:'▶ '+video.publisher});panel.append(fallback);
 let img=el('img',{attrs:{src:video.poster||'https://i.ytimg.com/vi/'+video.id+'/hqdefault.jpg',alt:'',loading:'lazy',decoding:'async',referrerpolicy:'strict-origin-when-cross-origin'}});img.onerror=()=>img.remove();panel.append(img);return panel;
}
function videoCard(v){
 let box=el('div',{cls:'video-card'}), player=thumbnail(v,'video-player'),button=el('button',{cls:'play',text:'▶ Play video',attrs:{type:'button','aria-label':'Play '+v.title}});player.append(button);
 button.onclick=()=>{let f=el('iframe',{attrs:{src:'https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1&rel=0',title:v.title,allow:'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',allowfullscreen:'',referrerpolicy:'strict-origin-when-cross-origin'}});player.replaceChildren(f)};
 let info=el('div',{cls:'video-info'});info.append(el('h3',{text:v.title}),el('p',{cls:'publisher',text:v.publisher}),el('p',{text:'What to observe: '+v.observe}),outside('Watch on YouTube ↗','https://www.youtube.com/watch?v='+v.id));box.append(player,info);return box;
}
function matchArticles(){let q=$('enc-search').value.toLowerCase().trim(),cat=$('enc-category').value;return ARTICLES.filter(a=>(cat==='all'||cat===a.category)&&(!q||[a.name,a.category,a.type,a.intro,...a.capabilities.flat(),...(a.variants||[]).flat()].join(' ').toLowerCase().includes(q)))}
for(let t of tags)$('enc-category').append(new Option(t,t));
function renderNav(){
 let root=$('enc-nav');root.replaceChildren();let entries=matchArticles();
 for(let cat of tags){let group=entries.filter(a=>a.category===cat);if(!group.length)continue;root.append(el('div',{cls:'nav-category',text:cat}));for(let a of group){let l=link(a.name,urlFor(a.id),'enc-navlink');if(active?.id===a.id)l.setAttribute('aria-current','page');root.append(l)}}
 if(!entries.length)root.append(el('p',{cls:'quiet',text:'No matching entries.'}));
}
function showCatalog(){
 active=null;$('article').replaceChildren();$('article').hidden=true;$('catalog').hidden=false;document.title='Robotic Cell Encyclopedia | VRCL';let root=$('catalog');root.replaceChildren();
 let header=el('div',{cls:'enc-heading'});header.append(el('h1',{text:'Robotic Cell Encyclopedia'}),el('p',{text:'Explore real industrial components, watch demonstrations, compare capabilities, and learn how each device fits into a manufacturing cell.'}));
 let entries=matchArticles();header.append(el('p',{cls:'quiet',text:entries.length+' of '+ARTICLES.length+' entries'}));root.append(header);
 let grid=el('div',{cls:'enc-catalog-grid'});for(let a of entries){let card=link('',urlFor(a.id),'entry-card'),thumb=thumbnail(a.videos[0],'thumb');thumb.append(el('span',{cls:'thumb-play',text:'▶ '+a.videos.length+' video'+(a.videos.length>1?'s':'')}));let body=el('div',{cls:'entry-body'});body.append(el('span',{cls:'category',text:a.category}),el('h2',{text:a.name}),el('p',{text:a.intro}),el('span',{cls:'entry-link',text:'Read article →'}));card.append(thumb,body);grid.append(card)}if(entries.length)root.append(grid);else root.append(el('div',{cls:'no-results',text:'No results. Try a broader search or choose All categories.'}));renderNav();
}
function section(id,title){let s=el('section',{cls:'article-section',attrs:{id}});s.append(el('h2',{text:title}));return s}
function definitions(items){let dl=el('dl',{cls:'definition-list'});for(let [k,val] of items){let row=el('div');row.append(el('dt',{text:k}),el('dd',{text:val}));dl.append(row)}return dl}
function showArticle(a){
 active=a;document.title=a.name+' | VRCL Encyclopedia';$('catalog').hidden=true;let root=$('article');root.hidden=false;root.className='enc-article';root.replaceChildren();
 let crumb=el('div',{cls:'breadcrumb'});crumb.append(link('Encyclopedia','encyclopedia.html'),document.createTextNode(' / '+a.category));
 root.append(crumb,el('h1',{text:a.name}),el('p',{cls:'subtitle',text:a.intro}));
 if(a.id==='overview'){
  const clip=a.videos[0];
  const video=el('video',{cls:'overview-player',attrs:{controls:'',playsinline:'',preload:'metadata',poster:clip.poster,src:clip.src,'aria-label':a.name}});
  root.append(video,outside('Open the one-minute video in a new tab',clip.src));
  const cycle=section('cycle','How the robots pass the dice');
  cycle.append(definitions(a.capabilities));
  const related=section('related','Explore the equipment');
  for(const id of ['epson','conv','grip','plc','guard']){
   const item=ARTICLES.find(entry=>entry.id===id);
   related.append(link(item.name,urlFor(id),'enc-navlink'));
  }
  root.append(cycle,related);
  renderNav();
  return;
 }
 let action=el('div',{cls:'article-action'});action.append(link(a.labLabel,a.lab,'btn'));if(a.id==='epson')action.append(link('Epson RC+ deployment guide','epson.html','button secondary'));root.append(action);
 let toc=[['videos','Videos'],...(a.variants?[['models','Epson model comparison']]:[]),['capabilities','Capabilities'],['role','Cell placement'],['integration','Interfaces'],['design','Selection criteria'],['exercise','Student exercise'],['knowledge','Knowledge check'],['references','References']];
 let nav=el('nav',{cls:'article-toc',attrs:{'aria-label':'Article sections'}});nav.style.background='none';nav.style.paddingInline='0';for(let [id,s] of toc){let item=link(s,'#'+id);item.style.color='var(--cherry)';item.style.border='none';item.style.padding='0';nav.append(item)}root.append(nav);
 let videos=section('videos','Video demonstrations');videos.append(el('p',{cls:'article-video-note',text:'Select Play to load the video, or use the direct YouTube link. Internet access is required; the description remains available offline.'}));
 let grid=el('div',{cls:'video-grid '+(a.videos.length===1?'single':a.videos.length===3?'three':'')});a.videos.forEach(v=>grid.append(videoCard(v)));videos.append(grid);root.append(videos);
 if(a.variants){
  let s=section('models','Representative Epson robot models'),wrap=el('div',{cls:'data-table'}),table=el('table'),thead=el('thead'),tr=el('tr');
  ['Model','Robot type','Reach','Max payload','Typical application'].forEach(t=>tr.append(el('th',{text:t,attrs:{scope:'col'}})));thead.append(tr);table.append(thead);let tbody=el('tbody');
  a.variants.forEach(m=>{let row=el('tr'),t=el('td');t.append(outside(m[0],m[5]));row.append(t);for(let i=1;i<5;i++)row.append(el('td',{text:m[i]}));tbody.append(row)});table.append(tbody);wrap.append(table);s.append(wrap,el('p',{cls:'quiet',text:a.modelNote}));root.append(s)
 }
 let caps=section('capabilities','What it can do in a robotic cell'),cg=el('div',{cls:'capability-grid'});
 for(let [name,p]of a.capabilities){let c=el('div',{cls:'capability'});c.append(el('h3',{text:name}),el('p',{text:p}));cg.append(c)}caps.append(cg);root.append(caps);
 let role=section('role','Role and physical placement');role.append(el('p',{text:a.role}));if(a.notice)role.append(el('div',{cls:'callout',text:a.notice}));root.append(role);
 let interfaces=section('integration','Integration and interfaces');interfaces.append(definitions(a.integration));root.append(interfaces);
 let design=section('design','Engineering selection criteria');design.append(definitions(a.design));root.append(design);
 let exercise=section('exercise','Student design exercise'),ex=el('div',{cls:'exercise'});ex.append(el('h3',{text:'Apply the component to a cell'}),el('p',{text:a.exercise}));exercise.append(ex);root.append(exercise);
 let self=COMPONENT_CHECKS[a.id];
 if(self){let k=section('knowledge','Check your understanding'),box=el('div',{cls:'component-check'});box.append(el('p',{text:self.prompt,cls:'question-prompt'}));let selected=null,group=el('div',{cls:'component-options'});
 self.options.forEach((op,i)=>{let label=el('label'),r=el('input',{attrs:{type:'radio',name:'component-quiz',value:String(i)}});r.onchange=()=>{selected=i;result.textContent='';result.className='component-feedback'};label.append(r,el('span',{text:op}));group.append(label)});
 let button=el('button',{text:'Check answer',attrs:{type:'button'}}),result=el('div',{cls:'component-feedback',attrs:{role:'status'}});button.onclick=()=>{if(selected===null){result.className='component-feedback wrong';result.textContent='Select an answer first.';return}let correct=selected===self.correct;result.className='component-feedback '+(correct?'correct':'wrong');result.textContent=(correct?'Correct. ':'Not yet correct. ')+self.feedback;try{let key='vrcl-component-mastery-v4',saved=JSON.parse(localStorage.getItem(key)||'{}');saved[a.id]={mastered:correct};localStorage.setItem(key,JSON.stringify(saved))}catch{}};
 box.append(group,button,result,el('p',{cls:'quiet',text:'This is a formative self-check. Practice again or apply this component in the guided experiment.'}),link('Apply your knowledge in the guided lab →','experiments.html?lab='+self.lab,'btn'));k.append(box);root.append(k)}
 let related=section('related','Related components'),rel=el('div',{cls:'related-links'});for(let id of a.related){let r=ARTICLES.find(t=>t.id===id);if(r)rel.append(link(r.name,urlFor(id)))}related.append(rel);root.append(related);
 let sources=section('references','References and further reading'),ul=el('ul');for(let v of a.videos){let li=el('li');li.append(outside(v.title+' — '+v.publisher,'https://www.youtube.com/watch?v='+v.id));ul.append(li)}for(let r of a.sources){let li=el('li');li.append(outside(r.name,r.url));ul.append(li)}sources.append(ul,el('p',{cls:'quiet',text:'Descriptions are educational summaries. Consult the selected component’s datasheet, installation manual, and approved laboratory procedures before using physical equipment.'}));root.append(sources);renderNav();
}
function onFilter(){if(active){history.replaceState({},'', 'encyclopedia.html');showCatalog()}else showCatalog();window.dispatchEvent(new Event('vrcl-narration-view-change'))}
$('enc-search').addEventListener('input',onFilter);$('enc-category').addEventListener('change',onFilter);
if(active)showArticle(active);else showCatalog();
