import {createFloatingPreview} from './floating-preview.js?v=6.12';
import {JOINTS,DEFAULT_Q,POINTS,GEOMETRY,calculate,solve,physicalExample,makeTrial,validateTrials,WRAP} from './scara-kinematics-core.js';
const $=id=>document.getElementById(id),E=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const F=(v,n=2)=>Number.isFinite(v)?(Math.abs(v)<.5*10**-n?0:v).toFixed(n):'—';
const R=Math.PI/180,colors={x:'#b63a42',y:'#187854',z:'#1379bc',tool:'#8250ab',link1:'#4f697e',link2:'#b84c58',dark:'#24394d',grid:'#dce5ed'};
const inputs=[],sliders=[];
const numbers=ids=>ids.map(id=>$(id).value.trim()===''?NaN:Number($(id).value));
let current=null,ikResult=null,targetPreview=false,livePreview=null;
function message(id,text,error=false){const n=$(id);n.textContent=text;n.classList.toggle('error',error)}
function tool(){return numbers(['tool'])[0]}
function qNow(){return inputs.map(n=>n.value.trim()===''?NaN:Number(n.value))}
function targets(){return numbers(['tx','ty','tz','tu'])}
function line(c,x1,y1,x2,y2,color,width=1,dashed=false){c.beginPath();c.setLineDash(dashed?[4,4]:[]);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.setLineDash([])}
function arrow(c,x1,y1,x2,y2,color,width=1.6){line(c,x1,y1,x2,y2,color,width);const a=Math.atan2(y2-y1,x2-x1),s=7;c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-s*Math.cos(a-.5),y2-s*Math.sin(a-.5));c.lineTo(x2-s*Math.cos(a+.5),y2-s*Math.sin(a+.5));c.closePath();c.fillStyle=color;c.fill()}
function text(c,label,x,y,color=colors.dark,align='center',bold=false){c.textAlign=align;c.textBaseline='middle';c.font=(bold?'700 ':'')+'11px system-ui,sans-serif';c.fillStyle='#f9fbfdf0';const w=c.measureText(label).width;c.fillRect(x-(align==='center'?w/2:align==='right'?w:0)-2,y-7,w+4,14);c.fillStyle=color;c.fillText(label,x,y)}
function dot(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke()}
function canvasBox(canvas){const rect=canvas.getBoundingClientRect();if(rect.width<2||rect.height<2)return null;const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(rect.width*d);canvas.height=Math.round(rect.height*d);const c=canvas.getContext('2d');if(!c)return null;c.scale(d,d);c.fillStyle='#f9fbfd';c.fillRect(0,0,rect.width,rect.height);return {c,w:rect.width,h:rect.height}}
function arc(c,x,y,r,start,end,color){c.beginPath();const n=32;for(let i=0;i<=n;i++){const t=start+(end-start)*i/n,a=x+r*Math.cos(t),b=y-r*Math.sin(t);i?c.lineTo(a,b):c.moveTo(a,b)}c.strokeStyle=color;c.lineWidth=1.5;c.stroke()}
function drawTop(canvas=$('top')){
 const box=canvasBox(canvas);if(!box)return;const {c,w,h}=box;if(!current){text(c,'Enter valid joint values',w/2,h/2);return}
 const {q,pose,elbow}=current,cx=w/2,cy=h/2,s=Math.min(w-42,h-42)/1300;
 const x=v=>cx+v*s,y=v=>cy-v*s;
 for(let v=-600;v<=600;v+=100){line(c,x(v),y(-650),x(v),y(650),colors.grid);line(c,x(-650),y(v),x(650),y(v),colors.grid)}
 c.setLineDash([4,4]);c.beginPath();c.arc(cx,cy,650*s,0,2*Math.PI);c.strokeStyle='#93a9bb';c.lineWidth=1;c.stroke();c.setLineDash([]);
 arrow(c,x(-650),cy,x(650)+8,cy,colors.x);arrow(c,cx,y(-650),cx,y(650)-8,colors.y);text(c,'+X',w-5,cy+14,colors.x,'right',true);text(c,'+Y',cx+8,10,colors.y,'left',true);
 const ex=x(elbow[0]),ey=y(elbow[1]),px=x(pose[0]),py=y(pose[1]);
 line(c,cx,cy,ex,ey,colors.link1,10);line(c,ex,ey,px,py,colors.link2,8);
 line(c,ex,ey,ex+21*Math.cos(q[0]*R),ey-21*Math.sin(q[0]*R),colors.link1,1,true);arc(c,cx,cy,22,0,q[0]*R,colors.x);arc(c,ex,ey,18,q[0]*R,(q[0]+q[1])*R,colors.link2);
 dot(c,cx,cy,8,colors.link1);dot(c,ex,ey,7,colors.link2);dot(c,px,py,6,colors.tool);
 const a=pose[3]*R,head=23;arrow(c,px,py,px+head*Math.cos(a),py-head*Math.sin(a),colors.tool,2.5);
 const keepX=v=>Math.min(w-35,Math.max(35,v)),keepY=v=>Math.min(h-11,Math.max(11,v));
 text(c,'J1 / base',keepX(cx-25),cy+18,colors.link1);text(c,'J2',keepX(ex+13),keepY(ey-13),colors.link2,'center',true);text(c,'J4 / TCP',keepX(px),keepY(py-17),colors.tool,'center',true);
 const l1x=(cx+ex)/2,l1y=(cy+ey)/2,l2x=(ex+px)/2,l2y=(ey+py)/2;
 text(c,'L1',keepX(l1x+10*Math.sin(q[0]*R)),keepY(l1y+10*Math.cos(q[0]*R)),colors.link1,'center',true);
 text(c,'L2',keepX(l2x+10*Math.sin((q[0]+q[1])*R)),keepY(l2y+10*Math.cos((q[0]+q[1])*R)),colors.link2,'center',true);
 if(targetPreview){
  const t=targets();if(t.every(Number.isFinite)){
   const tx=x(t[0]),ty=y(t[1]),mx=Math.max(12,Math.min(w-12,tx)),my=Math.max(12,Math.min(h-12,ty));
   c.strokeStyle='#087d8a';c.lineWidth=2;c.setLineDash([3,3]);c.beginPath();c.arc(mx,my,7,0,Math.PI*2);c.stroke();c.setLineDash([]);
   arrow(c,mx,my,mx+16*Math.cos(t[3]*R),my-16*Math.sin(t[3]*R),'#087d8a',1.5);
   text(c,tx!==mx||ty!==my?'Target ↗ (off scale)':'Target',keepX(mx),keepY(my+18),'#087d8a','center',true);
  }
 }
 text(c,'650 mm max',w-8,h-10,colors.dark,'right');canvas.setAttribute('aria-label','Top view: shoulder '+F(q[0])+' degrees, elbow '+F(q[1])+' degrees, TCP X '+F(pose[0])+' mm, Y '+F(pose[1])+' mm, U '+F(pose[3])+' degrees.');
}
function drawSide(canvas=$('side')){
 const box=canvasBox(canvas);if(!box)return;const {c,w,h}=box;if(!current){text(c,'Enter valid joint values',w/2,h/2);return}
 const {q,g,pose,radius}=current,zScale=(h-54)/340,by=h-25,z=v=>by-v*zScale,x0=28,shaftX=Math.min(w-65,Math.max(65,x0+(w-93)*radius/650)),H=GEOMETRY.height,flangeZ=H-q[2];
 line(c,8,by,w-8,by,'#8294a3',1.4);arrow(c,x0,by,x0,z(330),colors.z,2);text(c,'+Z',x0+10,z(330),colors.z,'left',true);text(c,'0 mm',10,by+12,colors.dark,'left');
 line(c,x0,z(H),shaftX,z(H),'#96a9b7',8);line(c,x0,by,x0,z(H),'#657f91',12);
 line(c,shaftX,z(H),shaftX,z(flangeZ),colors.link2,9);
 line(c,shaftX,z(flangeZ),shaftX,z(pose[2]),colors.tool,6);
 dot(c,shaftX,z(pose[2]),5,colors.tool);
 line(c,shaftX,z(pose[2]),x0,z(pose[2]),colors.z,1,true);
 line(c,shaftX,z(H),w-28,z(H),'#8294a3',1,true);
 arrow(c,w-25,z(H),w-25,z(flangeZ),colors.link2,1.5);
 text(c,'H = 300',8,z(H)-12,colors.dark,'left',true);
 text(c,'J3 '+F(q[2],0)+' mm',w-6,Math.min(by-12,z(H)+Math.max(14,(z(flangeZ)-z(H))/2)),colors.link2,'right',true);
 if(g.tool>0)text(c,'Tool '+F(g.tool,0),w-6,Math.min(by-5,(z(flangeZ)+z(pose[2]))/2+10),colors.tool,'right');
 text(c,'TCP Z '+F(pose[2],1),Math.min(w-8,shaftX+10),Math.max(12,z(pose[2])+12),colors.z,'right',true);
 if(targetPreview){const t=targets();if(t.every(Number.isFinite)){
  const ty=z(t[2]),marker=Math.max(12,Math.min(h-12,ty));
  line(c,x0+10,marker,w-8,marker,'#087d8a',1.5,true);
  text(c,'Target Z '+F(t[2],1)+(ty!==marker?' (off scale)':''),w-8,Math.max(12,Math.min(h-12,marker-9)),'#087d8a','right',true);
 }}

 canvas.setAttribute('aria-label','Side view: H 300 mm, J3 '+F(q[2])+' mm downward, tool extension '+F(g.tool)+' mm, TCP Z '+F(pose[2])+' mm.');
}
function draw(){drawTop();drawSide();livePreview?.refresh()}
function renderForward(){
 try{current=calculate(qNow(),tool());message('forwardStatus','Four joint values are inside the teaching limits.');}
 catch(e){current=null;message('forwardStatus',e.message,true)}
 const p=current?.pose||[];['outX','outY','outZ','outU'].forEach((id,i)=>$(id).textContent=F(p[i],2));
 $('radius').textContent=current?F(current.radius)+' mm':'—';$('outWorld').textContent=current?physicalExample(current.q,tool()).slice(0,3).map(v=>F(v,3)).join(' / '):'—';
 for(let id of ['eqX','eqY','eqZ','eqU'])$(id).textContent='—';
 if(current){const [a,b,d,j4]=current.q,angle=a+b;const [x1,y1]=current.elbow,[x2,y2]=current.link2;
 $('eqX').textContent='350 cos('+F(a)+'°) + 300 cos('+F(angle)+'°) = '+F(x1)+' + '+F(x2)+' = '+F(p[0])+' mm';
 $('eqY').textContent='350 sin('+F(a)+'°) + 300 sin('+F(angle)+'°) = '+F(y1)+' + '+F(y2)+' = '+F(p[1])+' mm';
 $('eqZ').textContent='300 − '+F(tool())+' − '+F(d)+' = '+F(p[2])+' mm';
 $('eqU').textContent='wrap('+F(a)+' + '+F(b)+' + '+F(j4)+') = '+F(current.rawU)+'° → '+F(p[3])+'°';
 }
 $('validZ').textContent=Number.isFinite(tool())&&tool()>=0&&tool()<=100?F(100-tool(),0)+' to '+F(300-tool(),0)+' mm':'Enter valid tool extension';
 $('record').disabled=!current;$('copyCurrent').disabled=!current;draw();
}
function clearIK(messageText='Target or tool changed. Solve again.'){ikResult=null;$('solutions').replaceChildren();$('targetRadius').textContent='—';$('targetCos').textContent='—';message('ikStatus',messageText)}
function setQ(q){inputs.forEach((n,i)=>{n.value=String(q[i]);sliders[i].value=String(q[i])});renderForward()}
for(const [i,j] of JOINTS.entries()){
 let row=E('div'),label=E('label'),b=E('strong',j.name),desc=E('span',j.title+' · '+j.unit),line=E('div'),range=E('input'),num=E('input');row.className='joint-row';line.className='joint-values';
 label.htmlFor='joint-'+i;label.append(b,desc);range.type='range';range.min=j.bounds[0];range.max=j.bounds[1];range.step='.1';range.value=String(DEFAULT_Q[i]);range.setAttribute('aria-label',j.name+' '+j.title+' slider ('+j.unit+')');
 num.type='number';num.id='joint-'+i;num.min=j.bounds[0];num.max=j.bounds[1];num.step='any';num.value=String(DEFAULT_Q[i]);num.setAttribute('aria-label',j.name+' '+j.title+' ('+j.unit+')');
 range.oninput=()=>{num.value=range.value;renderForward()};num.oninput=()=>{let v=Number(num.value);if(num.value.trim()&&Number.isFinite(v)&&v>=j.bounds[0]&&v<=j.bounds[1])range.value=num.value;renderForward()};line.append(range,num);row.append(label,line);$('jointInputs').append(row);inputs.push(num);sliders.push(range)
}
$('tool').oninput=()=>{renderForward();clearIK()};
$('worked').onclick=()=>{targetPreview=false;$('tool').value='0';setQ(DEFAULT_Q);clearIK('Worked example loaded. Solve a target to investigate IK.');message('jointDelta','Baseline: J1=0°, J2=90°, J3=50 mm, J4=−90°.')}
$('straight').onclick=()=>{setQ([0,0,50,0]);message('jointDelta','Straight arm: nominal horizontal reach 650 mm.')};
for(const b of document.querySelectorAll('[data-delta]'))b.onclick=()=>{if(!current)return;const i=+b.dataset.delta,before=current.pose.slice(),q=current.q.slice(),next=q[i]+(i===2?10:15);if(next>JOINTS[i].bounds[1]){message('jointDelta','Joint change exceeds the teaching limit. Reduce the joint value first.',true);return;}q[i]=next;setQ(q);let delta=current.pose.map((v,k)=>k===3?WRAP(v-before[k]):v-before[k]);message('jointDelta',JOINTS[i].name+' changed: ΔX '+F(delta[0])+' mm · ΔY '+F(delta[1])+' mm · ΔZ '+F(delta[2])+' mm · ΔU '+F(delta[3])+'°')};
function setTarget(p,label){['tx','ty','tz','tu'].forEach((id,i)=>$(id).value=String(p[i]));if(label)$('trialLabel').value=label;clearIK();solveTarget()}
function solveTarget(){
 targetPreview=true;draw();
 try{ikResult=solve(targets(),tool(),current?.q||DEFAULT_Q);const s=ikResult;$('targetRadius').textContent=F(s.r)+' mm';$('targetCos').textContent=F(s.c2,5);$('solutions').replaceChildren();if(!s.solutions.length){message('ikStatus','No valid IK result: '+s.reason,true);return}
 message('ikStatus',s.solutions.length+' distinct feasible joint solution'+(s.solutions.length===1?'':'s')+' in this teaching model.');
 for(const item of s.solutions){const box=E('div'),title=E('strong',item.branch==='up'?'J2 nonnegative branch':'J2 nonpositive branch'),vals=E('p',item.q.map((v,i)=>'J'+(i+1)+' = '+F(v,3)+(i===2?' mm':'°')).join(' · ')),error=E('small','FK residual: '+F(item.xyzError,6)+' mm · '+F(item.orientationError,6)+'°'),btn=E('button','Apply this solution');box.className='solution-card';btn.type='button';btn.onclick=()=>{setQ(item.q);message('ikStatus','Solution applied. Compare the TCP and record the pose.');};box.append(title,vals,error,E('p'),btn);$('solutions').append(box)}
 }catch(e){clearIK('Unable to solve: '+e.message);$('ikStatus').classList.add('error')}
}
$('solve').onclick=solveTarget;$('copyCurrent').onclick=()=>{if(current)setTarget(current.pose,'Current TCP')};$('unreachable').onclick=()=>setTarget([700,0,250,0],'Unreachable test');
for(let id of ['tx','ty','tz','tu'])$(id).oninput=()=>{targetPreview=true;clearIK();draw()};
for(const [id,p] of Object.entries(POINTS)){let tr=E('tr');for(const v of [id,p.name,...p.pose])tr.append(E('td',String(v)));const td=E('td'),btn=E('button','Load target');btn.className='secondary';btn.onclick=()=>{setTarget(p.pose,id+' · '+p.name);document.getElementById('ik').scrollIntoView({behavior:'smooth'})};td.append(btn);tr.append(td);$('sequenceTable').tBodies[0].append(tr)}
const KEY='vrcl-scara-trials-v1';let trials=[],storageReady=true;
try{trials=validateTrials(JSON.parse(localStorage.getItem(KEY)||'[]'));message('recordStatus',trials.length+' saved trial(s).')}catch(e){storageReady=false;message('recordStatus','Saved trials could not be read. Export new records before leaving this page.',true)}
function persist(){if(!storageReady){message('recordStatus',trials.length+' trial(s) in memory only. Export a CSV.',true);return}try{localStorage.setItem(KEY,JSON.stringify(trials));message('recordStatus',trials.length+' trial(s) saved in this browser.')}catch(e){message('recordStatus','Storage unavailable. Export a CSV before leaving.',true)}}
function showTrials(){const tbody=$('trialTable').tBodies[0];tbody.replaceChildren();if(!trials.length){const tr=E('tr'),td=E('td','No trials recorded yet.');td.colSpan=12;tr.append(td);tbody.append(tr)}for(const [i,r] of trials.entries()){const tr=E('tr');for(const value of [r.label,F(r.tool_mm),...r.q.map(v=>F(v,3)),...r.pose.map(v=>F(v,3)),F(r.radius,3)])tr.append(E('td',value));const td=E('td'),btn=E('button','Remove');btn.setAttribute('aria-label','Remove '+r.label);btn.className='secondary';btn.onclick=()=>{trials.splice(i,1);persist();showTrials()};td.append(btn);tr.append(td);tbody.append(tr)}$('export').disabled=!trials.length;$('clear').disabled=!trials.length}
$('record').onclick=()=>{if(!current)return;if(trials.length>=200){message('recordStatus','200-trial limit. Export your data, then clear trials.',true);return}trials.push(makeTrial(current.q,tool(),$('trialLabel').value.trim()||'Trial '+(trials.length+1)));persist();showTrials()};
$('clear').onclick=()=>{if(confirm('Clear all recorded trials? Export the CSV first if needed.')){trials=[];storageReady=true;persist();showTrials()}};
function csv(v){let s=String(v);if(typeof v==='string'&&/^[=+@\-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
$('export').onclick=()=>{const rows=[['Trial','Tool_mm','J1_deg','J2_deg','J3_down_mm','J4_deg','X_mm','Y_mm','Z_mm','U_deg','XY_radius_mm'],...trials.map(t=>[t.label,t.tool_mm,...t.q.map(v=>+v.toFixed(6)),...t.pose.map(v=>+v.toFixed(6)),+t.radius.toFixed(6)])];const u=URL.createObjectURL(new Blob([rows.map(r=>r.map(csv).join(',')).join('\n')],{type:'text/csv'})),a=E('a');a.href=u;a.download='vrcl-scara-kinematics-trials.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
new ResizeObserver(draw).observe($('top'));new ResizeObserver(draw).observe($('side'));
showTrials();renderForward();
livePreview=createFloatingPreview({
 title:'SCARA pose',anchor:()=>$('fk').querySelector('h2'),
 sources:[{label:'Top · X / Y / U',element:()=>$('top'),paint:drawTop},{label:'Side · Z height',element:()=>$('side'),paint:drawSide}],
 scopes:['fk','ik','sequence','records'].map(id=>()=>$(id)),
 metrics:()=>current?'TCP: X '+F(current.pose[0])+' · Y '+F(current.pose[1])+' · Z '+F(current.pose[2])+' mm · U '+F(current.pose[3])+'°'+(targetPreview&&targets().every(Number.isFinite)?' | Target: '+targets().slice(0,3).map(v=>F(v,1)).join(' / ')+' mm · '+F(targets()[3],1)+'°':''):'Enter valid joints to view the pose'
});
