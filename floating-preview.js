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
// After auto-opening, keep the layout stable until an explicit action or a hidden model.
export function shouldKeepPreview({ready,contextPresent,open,inScope,suppressed,needsPreview}){
 return Boolean(ready&&contextPresent&&(open||(!suppressed&&inScope&&needsPreview)));
}
export function previewWidthBounds(viewportWidth){
 const normal=Math.round(Math.max(320,Math.min(viewportWidth*.25,420)));
 const max=Math.max(normal,Math.round(Math.min(viewportWidth*.54,viewportWidth-620,920)));
 return {min:Math.min(300,normal),normal,max};
}
export function clampPreviewWidth(value,viewportWidth){
 const {min,normal,max}=previewWidthBounds(viewportWidth);
 return Math.round(Math.max(min,Math.min(max,Number.isFinite(value)?value:normal)));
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
 const jump=node('button','','Original'),sizeButton=node('button','','Enlarge'),toggle=node('button','','Minimize');
 for(const b of [jump,sizeButton,toggle])b.type='button';
 jump.title='Scroll to the full interactive diagram';sizeButton.title='Enlarge the live preview';toggle.title='Minimize or restore the live preview';
 sizeButton.setAttribute('aria-pressed','false');toggle.setAttribute('aria-expanded','true');
 actions.append(jump,sizeButton,toggle);head.append(heading,actions);dock.append(head);
 const content=node('div','vrcl-preview-content'),views=sources.map(s=>{
  const fig=node('figure'),caption=node('figcaption','',s.label),out=node(s.kind==='dom'?'div':'canvas',s.kind==='dom'?'vrcl-dom-mirror':'');
  if(s.kind!=='dom'){out.setAttribute('role','img');out.setAttribute('aria-label',s.label+' live preview')}
  fig.append(caption,out);content.append(fig);return {s,out};
 });
 const summary=node('div','vrcl-preview-metrics');summary.hidden=!metrics;content.append(summary);dock.append(content);
 const grip=node('div','vrcl-preview-grip');grip.tabIndex=0;grip.setAttribute('role','separator');grip.setAttribute('aria-orientation','vertical');
 grip.setAttribute('aria-label','Resize the live display horizontally');grip.title='Drag left to enlarge; arrow keys resize; double-click to reset';
 const gripMark=node('span','vrcl-preview-grip-mark');gripMark.setAttribute('aria-hidden','true');grip.append(gripMark);dock.append(grip);
 body.append(dock);
 let open=false,minimized=false,large=false,customWidth=null,queued=false,interacted=false,activeControl=null,suppressed=false,lastFrame=0,jumpY=null,jumpTimer=null,drag=null;
 const manual=node('button','vrcl-preview-toggle','Keep live diagram visible');manual.type='button';manual.dataset.narrationIgnore='';manual.setAttribute('aria-pressed','false');
 const location=get(anchor);if(location)location.insertAdjacentElement('afterend',manual);
 const toolbarTop=()=>{const bar=document.querySelector('.vrcl-audio');const r=bar?.getBoundingClientRect();return r&&r.top<=3?Math.max(0,r.bottom):0};
 const viewport=()=>({top:toolbarTop(),bottom:window.innerHeight});
 const visibleScopes=()=>scopes.map(get).filter(el=>el&&el.getClientRects().length);
 const insideScope=target=>visibleScopes().some(el=>el.contains(target));
 const sideMode=()=>!shelf&&window.innerWidth>=1180;
 const atPageBottom=()=>{const sc=document.scrollingElement;return sc&&sc.scrollHeight-window.innerHeight-window.scrollY<=3};
 function preserveBottom(wasBottom){if(wasBottom)window.scrollTo({top:document.scrollingElement.scrollHeight,behavior:'instant'})}
 function setRootProp(name,value){if(root.style.getPropertyValue(name)!==value)root.style.setProperty(name,value)}
 function applyLayout(){
  const expanded=open&&!minimized,side=expanded&&sideMode();
  const {min,normal,max}=previewWidthBounds(window.innerWidth);
  const width=clampPreviewWidth(customWidth??(large?max:normal),window.innerWidth);
  setRootProp('--vrcl-preview-width',width+'px');
  dock.classList.toggle('vrcl-preview-large',large);
  body.classList.toggle('vrcl-preview-side',side);
  body.classList.toggle('vrcl-preview-narrow-main',side&&window.innerWidth-width-28<920);
  // A minimized dock is also a bottom overlay: reserve room for the very last links.
  const bottom=open&&!side;
  body.classList.toggle('vrcl-preview-bottom',bottom);root.classList.toggle('vrcl-preview-bottom',bottom);
  setRootProp('--vrcl-preview-height',bottom?Math.ceil(dock.getBoundingClientRect().height)+16+'px':'0px');
  grip.hidden=!side;
  grip.setAttribute('aria-valuemin',String(min));grip.setAttribute('aria-valuemax',String(max));grip.setAttribute('aria-valuenow',String(width));grip.setAttribute('aria-valuetext',width+' pixels');
  const isLarge=large||(customWidth!==null&&width>normal+12);
  sizeButton.textContent=isLarge?'Reset size':'Enlarge';
  sizeButton.title=isLarge?'Restore the standard preview size':'Enlarge the live preview';
  sizeButton.setAttribute('aria-pressed',String(isLarge));sizeButton.hidden=minimized;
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
  open=next;dock.hidden=!open;
  manual.textContent=open?'Hide floating preview':'Keep live diagram visible';
  manual.setAttribute('aria-pressed',String(open));applyLayout();
  if(open)requestAnimationFrame(()=>paint());
 }
 function ensureControlVisible(control){
  // Only a new control interaction may request scrolling. Never chase a previously
  // focused control while the user scrolls, resizes, or reads the bottom of the page.
  if(!control||!open||minimized||!body.classList.contains('vrcl-preview-bottom'))return;
  if(!insideScope(control)||!control.getClientRects().length)return;
  const r=control.getBoundingClientRect(),cut=dock.getBoundingClientRect().top-12,top=toolbarTop();
  if(r.top>=top-4&&r.top<window.innerHeight&&r.bottom>cut)window.scrollBy({top:r.bottom-cut,behavior:'instant'});
 }
 function update(){
  queued=false;const {top,bottom}=viewport(),scopeRects=visibleScopes().map(dimensions);
  const inScope=scopeRects.some(r=>r.bottom>top+24&&r.top<bottom-24);
  const rects=sources.map(s=>{const el=get(s.element);return el&&!el.closest('details:not([open]),[hidden],.hidden')?dimensions(el):null}).filter(r=>r&&r.width&&r.height);
  const ready=sources.every(s=>s.paint||get(s.element));
  const missing=rects.length<sources.length;
  if(suppressed&&jumpY!==null&&Math.abs(window.scrollY-jumpY)>32){suppressed=false;jumpY=null}
  // Do not close on leaving a scrolled section: reflow would change the scroll
  // height, move the section back into view and reopen the preview indefinitely.
  const needed=shouldKeepPreview({ready,contextPresent:scopeRects.length>0,open,inScope,suppressed,needsPreview:(missing&&interacted)||previewNeeded(rects,top,bottom,false,interacted)});
  setOpen(needed);
  if(open){applyLayout();paint();if(interacted)ensureControlVisible(activeControl)}
  interacted=false;activeControl=null;
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(update)}}
 function minimize(value){
  const wasBottom=atPageBottom();minimized=value;dock.classList.toggle('vrcl-preview-minimized',value);content.hidden=value;toggle.textContent=value?'Expand':'Minimize';toggle.setAttribute('aria-expanded',String(!value));applyLayout();if(!value)paint();preserveBottom(wasBottom)
 }
 function changeSize(value,custom=null){
  const wasBottom=atPageBottom();large=value;customWidth=custom;applyLayout();paint();preserveBottom(wasBottom)
 }
 toggle.onclick=()=>minimize(!minimized);
 sizeButton.onclick=()=>{const {normal}=previewWidthBounds(window.innerWidth);changeSize(!(large||(customWidth!==null&&customWidth>normal+12)))};
 grip.addEventListener('pointerdown',e=>{
  if(e.button!==0||!sideMode()||minimized)return;
  e.preventDefault();grip.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,width:dock.getBoundingClientRect().width,wasBottom:atPageBottom()};body.classList.add('vrcl-preview-resizing');
 });
 grip.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  large=false;customWidth=clampPreviewWidth(drag.width+drag.x-e.clientX,window.innerWidth);applyLayout();paint();preserveBottom(drag.wasBottom);
 });
 const endDrag=e=>{if(drag&&e.pointerId===drag.id){drag=null;body.classList.remove('vrcl-preview-resizing')}};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])grip.addEventListener(event,endDrag);
 grip.addEventListener('dblclick',()=>changeSize(false));
 grip.addEventListener('keydown',e=>{
  const current=dock.getBoundingClientRect().width,{min,max}=previewWidthBounds(window.innerWidth);let next;
  if(e.key==='ArrowLeft')next=current+40;
  else if(e.key==='ArrowRight')next=current-40;
  else if(e.key==='Home')next=min;
  else if(e.key==='End')next=max;
  else return;
  e.preventDefault();changeSize(false,clampPreviewWidth(next,window.innerWidth));
 });
 jump.onclick=()=>{
  clearTimeout(jumpTimer);suppressed=true;jumpY=null;setOpen(false);
  const original=get(anchor)||get(sources[0].element);original?.scrollIntoView({block:'start',behavior:'smooth'});
  jumpTimer=setTimeout(()=>{jumpY=window.scrollY},850);
 };
 manual.onclick=()=>{
  clearTimeout(jumpTimer);jumpY=null;
  if(open){const wasBottom=atPageBottom();suppressed=true;setOpen(false);preserveBottom(wasBottom)}
  else{suppressed=false;if(minimized)minimize(false);setOpen(true)}
  schedule();
 };
 function controlEvent(e){
  if(!insideScope(e.target)||!e.target.closest('button,input,select,textarea,summary,[role="button"]')||e.target===manual)return;
  clearTimeout(jumpTimer);suppressed=false;jumpY=null;interacted=true;activeControl=e.target.closest('button,input,select,textarea,summary,[role="button"]');schedule();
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
