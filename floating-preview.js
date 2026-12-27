/* A read-only live mirror. It never duplicates controls or creates a second simulation. */
export function visibleFraction(rect,top,bottom){
 if(!rect||rect.height<=0||rect.width<=0)return 0;
 return Math.max(0,Math.min(rect.bottom,bottom)-Math.max(rect.top,top))/rect.height;
}
export function previewNeeded(rects,top,bottom,wasOpen=false,interacted=false){
 if(!rects.length)return false;
 // Hysteresis avoids flicker while the viewport or the diagram itself is resizing.
 const cutoff=(wasOpen||interacted) ? .92 : .75;
 return rects.some(r=>visibleFraction(r,top,bottom)<cutoff)&&
   (interacted||wasOpen||rects.some(r=>r.top<top+8));
}
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
function get(el){return typeof el==='function'?el():el}
const dimensions=el=>el?.getBoundingClientRect();
function fitCanvas(source,dest){
 if(!source?.width||!source.height)return;
 const r=dimensions(dest);if(!r?.width||!r.height)return;
 const d=Math.min(window.devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);
 if(dest.width!==w||dest.height!==h){dest.width=w;dest.height=h}
 const c=dest.getContext('2d');if(!c)return;
 const scale=Math.min(w/source.width,h/source.height),sw=source.width*scale,sh=source.height*scale;
 c.fillStyle='#f9fbfd';c.fillRect(0,0,w,h);c.drawImage(source,(w-sw)/2,(h-sh)/2,sw,sh);
}
function copyLayout(source,dest){
 if(!source?.clientWidth||!source.clientHeight)return;
 const r=dimensions(dest);if(!r.width||!r.height)return;
 // The conceptual board has no form controls. Clone only its visual components.
 const clone=source.cloneNode(true);clone.removeAttribute('id');clone.removeAttribute('aria-label');
 clone.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
 clone.querySelectorAll('[tabindex]').forEach(e=>e.removeAttribute('tabindex'));
 clone.setAttribute('aria-hidden','true');clone.inert=true;
 const w=source.offsetWidth,h=source.offsetHeight,scale=Math.min(r.width/w,r.height/h);
 Object.assign(clone.style,{width:w+'px',height:h+'px',left:(r.width-w*scale)/2+'px',top:(r.height-h*scale)/2+'px',transform:'scale('+scale+')'});
 dest.replaceChildren(clone);
}
export function createFloatingPreview({title,sources,scopes,anchor,metrics,shelf=false}){
 const root=document.documentElement,body=document.body,dock=node('aside','vrcl-preview'+(shelf?' vrcl-preview-shelf':''));
 dock.hidden=true;dock.dataset.count=String(sources.length);dock.dataset.narrationIgnore='';dock.setAttribute('aria-label',title+' floating live preview');
 const head=node('div','vrcl-preview-head'),heading=node('strong','',title+' · Live'),actions=node('div','vrcl-preview-actions');
 const jump=node('button','','Original'),toggle=node('button','','Minimize');
 jump.type=toggle.type='button';jump.title='Scroll to the full interactive diagram';toggle.title='Minimize or expand the live preview';
 actions.append(jump,toggle);head.append(heading,actions);dock.append(head);
 const content=node('div','vrcl-preview-content'),views=sources.map(s=>{
  const fig=node('figure'),caption=node('figcaption','',s.label),out=node(s.kind==='dom'?'div':'canvas',s.kind==='dom'?'vrcl-dom-mirror':'');
  if(s.kind!=='dom'){out.setAttribute('role','img');out.setAttribute('aria-label',s.label+' live preview')}
  fig.append(caption,out);content.append(fig);return {s,out};
 });
 const summary=node('div','vrcl-preview-metrics');summary.hidden=!metrics;content.append(summary);dock.append(content);body.append(dock);
 let open=false,minimized=false,pinned=false,queued=false,interacted=false,activeControl=null,manualClose=false,lastFrame=0,jumpY=null;
 const manual=node('button','vrcl-preview-toggle','Keep live diagram visible');manual.type='button';manual.dataset.narrationIgnore='';manual.setAttribute('aria-pressed','false');
 const location=get(anchor);if(location)location.insertAdjacentElement('afterend',manual);
 const toolbarTop=()=>{const bar=document.querySelector('.vrcl-audio');const r=bar?.getBoundingClientRect();return r&&r.top<=3?Math.max(0,r.bottom):0};
 const viewport=()=>({top:toolbarTop(),bottom:window.innerHeight});
 const visibleScopes=()=>scopes.map(get).filter(el=>el&&el.getClientRects().length);
 const insideScope=target=>visibleScopes().some(el=>el.contains(target));
 function applyLayout(){
  const expanded=open&&!minimized;
  const side=expanded&&!shelf&&window.innerWidth>=1180;
  body.classList.toggle('vrcl-preview-side',side);
  const bottom=expanded&&!side;
  body.classList.toggle('vrcl-preview-bottom',bottom);root.classList.toggle('vrcl-preview-bottom',bottom);
  root.style.setProperty('--vrcl-preview-height',bottom?Math.ceil(dock.getBoundingClientRect().height)+16+'px':'0px');
 }
 function paint(webgl=false){
  if(!open||minimized)return;
  if(metrics){const value=metrics();if(summary.textContent!==value)summary.textContent=value}
  for(const {s,out} of views){
   const src=get(s.element);
   if(s.kind==='webgl'&&!webgl)continue;
   if(s.kind==='dom'){copyLayout(src,out);continue}
   if(s.paint){s.paint(out);continue}
   if(src){try{fitCanvas(src,out);const desc=src.getAttribute('aria-label');if(desc)out.setAttribute('aria-label',desc)}catch{/* context unavailable; next render retries */}}
  }
 }
 function setOpen(next){
  if(next===open)return;
  open=next;dock.hidden=!open;applyLayout();
  if(open)requestAnimationFrame(()=>{paint();ensureControlVisible()});
 }
 function ensureControlVisible(){
  if(!activeControl||!open||minimized||!body.classList.contains('vrcl-preview-bottom'))return;
  if(!insideScope(activeControl)||!activeControl.getClientRects().length)return;
  const r=activeControl.getBoundingClientRect(),cut=dock.getBoundingClientRect().top-12,top=toolbarTop();
  if(r.top>=top-4&&r.top<window.innerHeight&&r.bottom>cut)window.scrollBy({top:r.bottom-cut,behavior:'instant'});
 }
 function update(){
  queued=false;const {top,bottom}=viewport(),scopeRects=visibleScopes().map(dimensions);
  const inScope=scopeRects.some(r=>r.bottom>top+24&&r.top<bottom-24);
  const rects=sources.map(s=>{const el=get(s.element);return el&&!el.closest('details:not([open]),[hidden],.hidden')?dimensions(el):null}).filter(r=>r&&r.width&&r.height);
  const ready=sources.every(s=>s.paint||get(s.element));
  // Collapsed coordinate help may have zero-size originals; its direct painter still has live data.
  const missing=rects.length<sources.length;
  if(manualClose&&jumpY!==null&&Math.abs(window.scrollY-jumpY)>32){manualClose=false;jumpY=null}
  const needed=ready&&inScope&&(pinned||(!manualClose&&((missing&&(interacted||open))||previewNeeded(rects,top,bottom,open,interacted))));
  setOpen(needed);
  if(open){applyLayout();paint();if(interacted)ensureControlVisible()}
  interacted=false;
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(update)}}
 function minimize(value){minimized=value;dock.classList.toggle('vrcl-preview-minimized',value);content.hidden=value;toggle.textContent=value?'Expand':'Minimize';toggle.setAttribute('aria-expanded',String(!value));applyLayout();if(!value){paint();ensureControlVisible()}}
 toggle.onclick=()=>minimize(!minimized);
 jump.onclick=()=>{pinned=false;manualClose=true;manual.textContent='Keep live diagram visible';manual.setAttribute('aria-pressed','false');setOpen(false);const original=get(anchor)||get(sources[0].element);original?.scrollIntoView({block:'start',behavior:'smooth'});setTimeout(()=>{jumpY=window.scrollY},800)};
 manual.onclick=()=>{pinned=!pinned;manualClose=false;manual.textContent=pinned?'Return to automatic preview':'Keep live diagram visible';manual.setAttribute('aria-pressed',String(pinned));if(pinned)minimize(false);schedule()};
 function controlEvent(e){
  if(!insideScope(e.target)||!e.target.closest('button,input,select,textarea,summary,[role="button"]')||e.target===manual)return;
  manualClose=false;jumpY=null;interacted=true;activeControl=e.target.closest('button,input,select,textarea,summary,[role="button"]');schedule();
 }
 for(const event of ['input','change','click','focusin'])document.addEventListener(event,controlEvent);
 for(const e of ['scroll','resize','vrcl-narration-view-change'])window.addEventListener(e,schedule,{passive:true});
 const ro=new ResizeObserver(schedule);for(const scope of visibleScopes())ro.observe(scope);
 for(const s of sources){const src=get(s.element);if(src)ro.observe(src)}
 if(location)ro.observe(location);
 // For DOM-based layouts, observe component position/add/remove changes.
 for(const s of sources.filter(s=>s.kind==='dom')){const src=get(s.element);if(src)new MutationObserver(schedule).observe(src,{subtree:true,childList:true,attributes:true})}
 schedule();
 return {refresh:schedule,frame(now=performance.now()){
   // Capture synchronously just after WebGL rendering; do not rely on preserveDrawingBuffer.
   if(open&&!minimized&&now-lastFrame>=33){lastFrame=now;paint(true)}
 }};
}
