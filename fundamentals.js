import {createFloatingPreview} from './floating-preview.js?v=6.12';
import {mountCoordinateHelp} from './coordinates-help.js?v=6.12';
import {defaultLayout,geom,ik} from './robot-core.js';
import {STAGES,METRICS,TARGETS,STORAGE_KEY,frameConvert,emptyNotebook,loadNotebook,saveNotebook,validateNotebook} from './fundamentals-core.js';
const $=id=>document.getElementById(id),el=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n};
const format=(v,d=3)=>Number.isFinite(v)?Number(v.toFixed(d)).toLocaleString('en-US',{maximumFractionDigits:d}):'—';
function read(ids){const a=ids.map(id=>$(id).value.trim()===''?NaN:Number($(id).value));return a.every(Number.isFinite)?a:null}
function drawMap(){
 const canvas=$('cellMap'),r=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);if(r.width<2)return;
 canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);const c=canvas.getContext('2d');if(!c)return;c.scale(dpr,dpr);
 const w=r.width,h=r.height,s=Math.min((w-28)/2.65,(h-36)/1.95),cx=w/2+.17*s,cy=h/2;
 const x=v=>cx+v*s,y=v=>cy-v*s;
 c.fillStyle='#f8fafc';c.fillRect(0,0,w,h);c.strokeStyle='#e3e9ef';c.lineWidth=1;
 for(let v=-1.5;v<1.5;v+=.1){c.beginPath();c.moveTo(x(v),0);c.lineTo(x(v),h);c.stroke()}
 for(let v=-1;v<1;v+=.1){c.beginPath();c.moveTo(0,y(v));c.lineTo(w,y(v));c.stroke()}
 const items=defaultLayout(),pal={table:'#dbe3e9',conveyor:'#b6dcd9',guard:'#a9aeb6',plc:'#aeb8c5',robot:'#9e1b34',tray:'#93bfd4',fixture:'#a0d0b5',camera:'#bec8da',part:'#d68238'};
 const labels={table:'Workbench',conveyor:'Conveyor',plc:'Controller',robot:'SCARA',tray:'Pick tray',fixture:'Fixture',camera:'Vision',guard:'Illustrative guard'};
 c.font='600 11px system-ui';c.textAlign='center';c.textBaseline='middle';
 for(const o of items.filter(o=>o.type!=='part')){c.fillStyle=pal[o.type];c.strokeStyle='#596879';c.fillRect(x(o.x-o.w/2),y(o.y+o.d/2),o.w*s,Math.max(4,o.d*s));c.strokeRect(x(o.x-o.w/2),y(o.y+o.d/2),o.w*s,Math.max(4,o.d*s));if(o.type==='table')continue;c.fillStyle=o.type==='robot'?'white':'#24374c';let yy=y(o.y);if(o.type==='guard')yy-=12;if(o.type==='tray'||o.type==='fixture')yy+=o.type==='tray'?14:-14;c.fillText(labels[o.type]||o.name,x(o.x),yy);}
 const b=items.find(o=>o.type==='robot'),p=items.find(o=>o.type==='part');c.strokeStyle='#9e1b3488';c.lineWidth=1.4;c.setLineDash([4,4]);c.beginPath();c.arc(x(b.x),y(b.y),.65*s,0,Math.PI*2);c.stroke();c.setLineDash([]);
 c.fillStyle='#d68238';c.fillRect(x(p.x-p.w/2),y(p.y+p.d/2),p.w*s,p.d*s);
 c.strokeStyle='#a83a41';c.lineWidth=1.8;c.beginPath();c.moveTo(x(0),y(0));c.lineTo(x(.34),y(0));c.stroke();c.fillStyle='#a83a41';c.fillText('+X',x(.39),y(0));c.strokeStyle='#178358';c.beginPath();c.moveTo(x(0),y(0));c.lineTo(x(0),y(.34));c.stroke();c.fillStyle='#178358';c.fillText('+Y',x(.0),y(.39));c.fillStyle='#24374c';c.fillText('World origin',x(0),y(0)+13);
 c.strokeStyle='#24374c';c.lineWidth=2;const sx=14,sy=h-13;c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+.5*s,sy);c.stroke();c.textAlign='left';c.fillText('0.5 m',sx,sy-10);
}
new ResizeObserver(drawMap).observe($('cellMap'));drawMap();
const poseGuide=mountCoordinateHelp($('poseDiagram'));$('poseDiagram').querySelector('details').open=true;
let livePreview=null;
function updatePose(){
 let pose=read(['px','py','pz','pu']),b=read(['bx','by','bz','bu']);
 poseGuide.setPose(pose,650,'Practice TCP');
 let reach='Enter all four coordinates.';if(pose){try{ik(pose,geom());reach='Reachable by teaching-model inverse kinematics.'}catch(e){reach='Not reachable: '+e.message+'.'}}
 $('poseReach').textContent=reach;
 const w=pose&&b?frameConvert('toWorld',pose,{x:b[0],y:b[1],z:b[2],yaw:b[3]}):null;
 ['wx','wy','wz','wu'].forEach((id,i)=>$(id).textContent=w?format(w[i]):'—');
 livePreview?.refresh();
 $('frameExplanation').textContent=w?'Local target '+pose.slice(0,3).map(v=>format(v)).join(' / ')+' mm, U '+format(pose[3])+'° transformed to world.':'Enter every coordinate and base field.';
}
for(const id of ['px','py','pz','pu','bx','by','bz','bu'])$(id).addEventListener('input',updatePose);
function setPose(p){['px','py','pz','pu'].forEach((id,i)=>$(id).value=p[i]);updatePose()}
$('approach').onclick=()=>setPose([460,-200,250,0]);$('pick').onclick=()=>setPose([460,-200,105,0]);$('rotate').onclick=()=>{let p=read(['px','py','pz','pu']);if(p){p[3]=((p[3]+90+180)%360+360)%360-180;setPose(p)}};updatePose();
livePreview=createFloatingPreview({
 title:'Coordinate frames',anchor:()=>$('poseDiagram').querySelector('.coord-diagrams'),
 sources:[{label:'Top · X / Y / U',element:()=>$('poseDiagram').querySelector('[data-coord=top]'),paint:poseGuide.paintTop},{label:'Side · Z height',element:()=>$('poseDiagram').querySelector('[data-coord=side]'),paint:poseGuide.paintSide}],
 scopes:[()=>$('coordinates')],
 metrics:()=>{const p=read(['px','py','pz','pu']);return p?'Base TCP: '+p.slice(0,3).map(v=>format(v)).join(' / ')+' mm · '+format(p[3])+'° | World: '+['wx','wy','wz'].map(id=>$(id).textContent).join(' / ')+' m · '+$('wu').textContent+'°':'Enter valid coordinates'}
});
const conversions={'mm/m':[.001,'m'],'m/mm':[1000,'mm'],'deg/rad':[Math.PI/180,'rad'],'rad/deg':[180/Math.PI,'°'],'mm/s':[.001,'m/s'],'m/s':[1000,'mm/s'],'g/kg':[.001,'kg'],'ms/s':[.001,'s'],'bar/kPa':[100,'kPa']};
function calc(){
 let a=read(['unitValue']),[f,u]=conversions[$('unitMode').value];$('unitResult').textContent=a&&Number.isFinite(a[0]*f)?format(a[0]*f,8)+' '+u:'Enter a finite value';
 a=read(['toolMass','partMass']);$('massResult').textContent=a&&a.every(v=>v>=0)&&Number.isFinite(a[0]+a[1])?format(a[0]+a[1],6)+' kg total':'Enter nonnegative masses';
 a=read(['cycle','parts']);$('throughput').textContent=a&&a[0]>0&&Number.isInteger(a[1])&&a[1]>=1&&Number.isFinite(3600*a[1]/a[0])?format(3600*a[1]/a[0],2)+' parts/h':'Enter positive cycle time and whole parts';
}
for(const id of ['unitValue','unitMode','toolMass','partMass','cycle','parts'])$(id).addEventListener('input',calc);$('unitMode').addEventListener('change',calc);calc();
let notebook=emptyNotebook(),storageValid=true,selectionA='',selectionB='';
function storageStatus(txt,err=false){$('storeStatus').textContent=txt;$('storeStatus').classList.toggle('error',err)}
function readNotebook(){try{notebook=loadNotebook(localStorage);storageValid=true;storageStatus('Notebook saved locally in this browser. Export a backup before leaving.')}catch(e){storageValid=false;storageStatus('Could not read saved notebook: '+e.message+'. Changes remain in memory; export your notebook.',true)}}
function persist(){if(!storageValid){storageStatus('Local storage unavailable or unreadable. Export to keep your changes.',true);return;}try{saveNotebook(localStorage,notebook);storageStatus('Saved locally · '+new Date().toLocaleTimeString())}catch(e){storageStatus('Could not save locally: '+e.message+'. Export to keep your changes.',true)}}
function download(name,text,type){const b=new Blob([text],{type}),url=URL.createObjectURL(b),a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
const targetInputs={},stageInputs={};
for(const [key,title,unit,placeholder] of TARGETS){let l=el('label',title+(unit?' ('+unit+')':'')),i=el('input');i.type='text';i.placeholder=placeholder;i.maxLength=500;i.oninput=()=>{notebook.targets[key]=i.value;persist();renderComparison()};l.append(i);$('targets').append(l);targetInputs[key]=i}
for(const [key,title,hint] of STAGES){let row=el('div'),l=el('label'),c=el('input'),p=el('p',hint),note=el('label','Evidence / findings'),t=el('textarea');row.className='milestone';c.type='checkbox';l.append(c,document.createTextNode(title));t.rows=2;t.maxLength=3000;t.placeholder='File name, observations, measurements, open issues…';note.append(t);row.append(l,p,note);$('stages').append(row);stageInputs[key]={c,t};c.onchange=()=>{if(c.checked&&!t.value.trim()){c.checked=false;t.focus();storageStatus('Record some evidence before marking this milestone documented.',true);return;}notebook.stages[key]={done:c.checked,note:t.value};persist();renderProgress();};t.oninput=()=>{if(!t.value.trim())c.checked=false;notebook.stages[key]={done:c.checked,note:t.value};persist();renderProgress()}}
$('notebookName').oninput=()=>{notebook.name=$('notebookName').value;persist()}
function renderProgress(){let done=STAGES.filter(([key])=>notebook.stages[key]?.done&&notebook.stages[key]?.note.trim()).length;$('completion').value=done;$('progressText').textContent=done+' / '+STAGES.length+' documented'}
function renderForm(){
 $('notebookName').value=notebook.name;for(const [k,i] of Object.entries(targetInputs))i.value=notebook.targets[k]||'';
 for(const [k,{c,t}] of Object.entries(stageInputs)){t.value=notebook.stages[k]?.note||'';c.checked=!!(notebook.stages[k]?.done&&t.value.trim())}
 renderProgress();renderRevisions();
}
const stamp=s=>new Date(s.time).toLocaleString();
function renderRevisions({latest=false}={}){
 const ss=notebook.snapshots;$('revisionEmpty').hidden=ss.length>0;$('revisionPanel').hidden=!ss.length;if(!ss.length)return;
 for(const id of ['compareA','compareB']){$(id).replaceChildren(...ss.map((s,i)=>new Option('Rev '+(i+1)+' · '+s.project+' · '+stamp(s),s.id)))}
 if(!ss.some(s=>s.id===selectionA))selectionA=ss[0].id;
 if(latest||!ss.some(s=>s.id===selectionB))selectionB=ss.at(-1).id;
 $('compareA').value=selectionA;$('compareB').value=selectionB;renderComparison();
}
function getPair(){return [notebook.snapshots.find(s=>s.id===selectionA),notebook.snapshots.find(s=>s.id===selectionB)]}
function metricText(v,unit){return v===null?'—':format(v)+(unit==='count'?'':' '+unit)}
function target(k,s){
 let actual=s.metrics[k];if(k==='reachable')return [actual===s.metrics.points&&actual>0?'All taught points reachable':actual===0&&s.metrics.points===0?'Teach required points':'Review unreachable points',actual===s.metrics.points&&actual>0?'pass':'review'];
 if(k==='build_errors')return [actual===0?'No teaching build errors':'Resolve build errors',actual===0?'pass':'review'];
 if(k==='overlaps')return [actual===null?'No matching completed run':actual===0?'No proxy overlaps reported':'Inspect proxy overlaps',actual===0?'':'review'];
 if(['width_m','depth_m','cycle_s'].includes(k)){
  let raw=notebook.targets[k]?.trim(),limit=Number(raw);
  if(!raw)return ['No target set',''];if(!Number.isFinite(limit)||limit<=0)return ['Use a positive numeric target','review'];
  if(actual===null)return ['Target '+format(limit)+' · not measured','review'];
  return ['Target ≤ '+format(limit)+' · '+(actual<=limit?'Met in model':'Above target'),actual<=limit?'pass':'review'];
 }return ['—',''];
}
function renderComparison(){
 let [a,b]=getPair();if(!a||!b)return;$('revisionMeta').replaceChildren();for(const [label,s] of [['Baseline',a],['Candidate',b]]){const box=el('div');box.className='revision-meta';box.append(el('strong',label+': '+s.project),el('small',stamp(s)+' · '+s.profile),el('small','Tool extension '+format(s.tool_mm)+' mm · Run: '+s.run_state),el('small','Base: '+[s.base.x,s.base.y,s.base.z].map(v=>format(v)).join(' / ')+' m, yaw '+format(s.base.yaw)+'°'));$('revisionMeta').append(box)}
 let rows=[];for(const [k,label,unit] of METRICS){const av=a.metrics[k],bv=b.metrics[k],delta=av===null||bv===null||a.id===b.id?'—':(bv-av>0?'+':'')+metricText(bv-av,unit),[check,cls]=target(k,b),tr=el('tr');for(const v of [label,metricText(av,unit),metricText(bv,unit),delta,check])tr.append(el('td',v));tr.lastChild.className=cls;rows.push(tr)}
 $('comparison').replaceChildren(...rows);$('revisionNote').value=b.note;
}
$('compareA').onchange=()=>{selectionA=$('compareA').value;renderComparison()};$('compareB').onchange=()=>{selectionB=$('compareB').value;renderComparison()};
$('revisionNote').oninput=()=>{const [,b]=getPair();if(b){b.note=$('revisionNote').value;persist()}};
$('deleteRevision').onclick=()=>{const [,b]=getPair();if(b&&confirm('Remove this captured revision?')){notebook.snapshots=notebook.snapshots.filter(s=>s.id!==b.id);persist();renderRevisions()}};
$('resetNotebook').onclick=()=>{if(confirm('Start a new notebook? Export the current notebook first if needed. This clears local requirements, milestones and revisions.')){notebook=emptyNotebook();storageValid=true;selectionA=selectionB='';persist();renderForm()}};
$('exportNotebook').onclick=()=>download('vrcl-design-notebook.json',JSON.stringify(notebook,null,2),'application/json');
$('importNotebook').onclick=()=>$('notebookFile').click();$('notebookFile').onchange=async e=>{const f=e.target.files[0];try{if(!f)return;if(f.size>5e6)throw Error('Notebook file exceeds 5 MB');const n=validateNotebook(JSON.parse(await f.text()));if(!confirm('Replace the current local notebook with this imported notebook?'))return;notebook=n;storageValid=true;selectionA=selectionB='';persist();renderForm()}catch(err){storageStatus('Import failed: '+err.message,true)}finally{e.target.value=''}};
function csv(v){let s=String(v??'');if(/^[=+@\-]/.test(s)&&typeof v==='string')s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
$('exportComparison').onclick=()=>{let [a,b]=getPair();if(!a||!b)return;let rows=[['Metric','Unit','Baseline: '+a.project+' @ '+a.time,'Candidate: '+b.project+' @ '+b.time,'Change','Target/check']];for(let [k,l,u] of METRICS){let av=a.metrics[k],bv=b.metrics[k];rows.push([l,u,av,bv,av===null||bv===null||a.id===b.id?null:bv-av,target(k,b)[0]])}download('vrcl-design-comparison.csv',rows.map(r=>r.map(csv).join(',')).join('\n'),'text/csv')};
window.addEventListener('storage',e=>{if(e.key===STORAGE_KEY||e.key===null){readNotebook();renderForm();renderRevisions({latest:true})}});
readNotebook();renderForm();
