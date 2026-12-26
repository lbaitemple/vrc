// Client-side formative assessment. Nothing here is a credential, gradebook or robot interlock.
import {LABS,quizResult} from './labs-data.js';
import {validateScene} from './cell-model.js';
import {projectCheck,compile} from './robot-core.js';
import {calculate,DEFAULT_Q,POINTS,WRAP} from './scara-kinematics-core.js';
export const FORMAT='vrcl-lab-submission-v4', MAX_ARTIFACT=100000, MAX_NOTE=8000;
export const blankStep=()=>({checks:[],response:'',answer:'',first:null,last:null,attempts:0,artifact:null,done:false});
const sstr=(v,max)=>typeof v==='string'?v.slice(0,max):'';
function parsedCSV(text){
 let rows=[],row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){let c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else quoted=false}else cell+=c;}
 else if(c==='"'&&cell==='')quoted=true;else if(c===','){row.push(cell);cell=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}else cell+=c}
 if(quoted)throw Error('Unclosed CSV quote.');if(cell||row.length){row.push(cell);rows.push(row)}return rows.filter(r=>r.some(c=>c.trim()));
}
export function inspectArtifact(spec,file){
 if(!spec)return {ok:true,details:[]};
 if(!file||typeof file.text!=='string'||file.text.length>MAX_ARTIFACT)return {ok:false,details:['Attach the requested evidence file.']};
 try{
  if(spec.kind==='robotproject'){
   if(!/\.json$/i.test(file.name))throw Error('Expected project JSON.');
   let p=projectCheck(JSON.parse(file.text));let ok=Object.keys(p.points).length>=5;
   return {ok,details:[(ok?'PASS — ':'REVISE — ')+Object.keys(p.points).length+' points; need at least five.','Project structure only; point accuracy and program quality require instructor review.']};
  }
  if(spec.kind==='robotrun'){
   if(!/\.json$/i.test(file.name))throw Error('Expected run evidence JSON.');
   let r=JSON.parse(file.text);if(r.format!=='vrcl-run-evidence-v1'||!Array.isArray(r.trace)||!Array.isArray(r.logs)||!Array.isArray(r.executed_lines))throw Error('Use Export run evidence in the primary robot studio.');
   let positions=new Set(r.trace.filter(x=>Array.isArray(x.pose)&&x.pose.length===4&&x.pose.every(Number.isFinite)).map(x=>x.pose.slice(0,3).join(',')));
   let checks=[r.state==='finished',Number.isFinite(r.virtual_time_s)&&r.virtual_time_s>0,positions.size>=3,r.logs.some(x=>x.text==='Virtual gripper picked up part'),r.logs.some(x=>x.text==='Virtual part released (no gravity model)')];
   return {ok:checks.every(Boolean),details:['Finished run: '+(checks[0]?'YES':'NO'),'Positive estimated time: '+(checks[1]?'YES':'NO'),'Distinct trace positions: '+positions.size,'Virtual pickup / release logs: '+(checks[3]?'YES':'NO')+' / '+(checks[4]?'YES':'NO'),'File structure and reported events only; authenticity, correctness and safety require instructor review.']};
  }
  if(spec.kind==='layout'){
   if(!/\.json$/i.test(file.name))throw Error('Expected a metric layout .json file.');
   let x=JSON.parse(file.text);if(x.format!=='vrcl-metric-v2'||x.units!=='m')throw Error('Use Save layout JSON in the 3D MuJoCo studio (metric v2 format).');
   validateScene(x.items);let checks=[];
   for(let [t,n] of Object.entries(spec.required||{})){let have=x.items.filter(o=>o.type===t).length;checks.push({ok:have>=n,text:t+': '+have+' / '+n+' required'})}
   if(spec.stations){let a=x.items.filter(o=>o.type==='tray'||o.type==='fixture'),unique=new Set(a.map(o=>[o.x,o.y,o.z].join(','))).size;checks.push({ok:unique>=spec.stations,text:unique+' distinct tray/fixture base positions; '+spec.stations+' required'})}
   if(spec.points){let p=(Array.isArray(x.virtual_points)?x.virtual_points:[]).filter(p=>p&&Array.isArray(p.world_mm)&&p.world_mm.length===3&&p.world_mm.every(Number.isFinite)&&Array.isArray(p.joints_display)&&p.joints_display.length===4&&p.joints_display.every(Number.isFinite));let unique=new Set(p.map(o=>o.world_mm.join(','))).size;checks.push({ok:unique>=spec.points,text:unique+' distinct recorded virtual TCP positions; '+spec.points+' required'})}
   return {ok:checks.every(x=>x.ok),details:checks.map(x=>(x.ok?'PASS — ':'REVISE — ')+x.text).concat('Structure and simple counts only; reach, geometry, motion, coordinate calibration and safety are not validated.')};
  }
  if(spec.kind==='scaraTrials'){
   if(!/\.csv$/i.test(file.name))throw Error('Expected the SCARA trial CSV.');
   let rows=parsedCSV(file.text.replace(/^\uFEFF/,'')),header=['Trial','Tool_mm','J1_deg','J2_deg','J3_down_mm','J4_deg','X_mm','Y_mm','Z_mm','U_deg','XY_radius_mm'];
   if(rows.length<2||rows.length>201||rows[0].join(',')!==header.join(','))throw Error('Export the trial CSV using the interactive SCARA experiment.');
   let valid=rows.slice(1).map((r,i)=>{
    if(r.length!==header.length||!r[0].trim()||r.slice(1).some(v=>!v.trim()||!Number.isFinite(Number(v))))throw Error('Invalid SCARA trial row '+(i+2));
    let [tool,...a]=r.slice(1).map(Number),q=a.slice(0,4),p=a.slice(4,8),radius=a[8],live=calculate(q,tool);
    if(p.some((v,k)=>Math.abs(k===3?WRAP(v-live.pose[k]):v-live.pose[k])>.002)||Math.abs(radius-live.radius)>.002)throw Error('Kinematics mismatch in trial row '+(i+2));
    return {tool,q,p}
   });
   const close=(a,b)=>Math.abs(a-b)<.002,zero=valid.filter(r=>close(r.tool,0));
   let checks=[];
   if(spec.mode==='joints'){
    checks.push({ok:zero.some(r=>r.q.every((v,i)=>close(v,DEFAULT_Q[i]))),text:'worked example baseline recorded'});
    for(let i=0;i<4;i++)checks.push({ok:zero.some(r=>r.q.every((v,k)=>k===i?!close(v,DEFAULT_Q[k]):close(v,DEFAULT_Q[k]))),text:'independent J'+(i+1)+' variation recorded'});
   }else if(spec.mode==='points'){
    for(let id of ['P1','P2','P3','P4'])checks.push({ok:zero.some(r=>r.p.every((v,i)=>i===3?Math.abs(WRAP(v-POINTS[id].pose[i]))<.002:close(v,POINTS[id].pose[i]))),text:id+' '+POINTS[id].name+' recorded'});
   }else throw Error('Unknown SCARA evidence mode.');
   return {ok:checks.every(x=>x.ok),details:['PASS — '+valid.length+' rows consistent with teaching-model FK and tool units.',...checks.map(x=>(x.ok?'PASS — ':'REVISE — ')+x.text),'Numerical consistency only; instructor checks reasoning and authenticity. No path, hardware or safety validation.']};
  }
  if(spec.kind==='csv'){
   if(!/\.csv$/i.test(file.name))throw Error('Expected a .csv file.');
   let rows=parsedCSV(file.text.replace(/^\uFEFF/,'')),columns=rows[0]?.length||0;
   let ok=rows.length>=5&&columns>=3&&rows.every(r=>r.length===columns);
   return {ok,details:[(ok?'PASS — ':'REVISE — ')+Math.max(0,rows.length-1)+' trial rows, '+columns+' columns. Need a header, at least four trials and at least three consistent columns.','The content, accuracy and whether the trials were actually performed are for instructor review.']};
  }
  if(spec.kind==='prg'){
   if(!/\.prg$/i.test(file.name))throw Error('Expected a .prg file.');
   const code=file.text.split(/\r?\n/).map(l=>l.split("'")[0].trim()).filter(Boolean);
   // Only accept the simple main/Print/Fend teaching pattern; not a compiler or safety check.
   const ok=code.length>=3&&/^Function\s+main\s*$/i.test(code[0])&&/^Fend\s*$/i.test(code.at(-1))&&code.slice(1,-1).every(l=>/^Print\s+"[^"]*"\s*$/i.test(l));
   return {ok,details:[ok?'PASS — matches simple Function main / Print string / Fend teaching pattern.':'REVISE — attach the simple non-motion smoke test using only Function main, Print string, and Fend.','This is a narrow source-pattern check, not compilation, execution, safety certification or authorization.']};
  }
 }catch(e){return {ok:false,details:[String(e.message||e)]}}
 return {ok:false,details:['Unsupported evidence type.']};
}
export function isCurrentCorrect(step,state){return !!state.last&&String(state.last.answer)===String(state.answer)&&quizResult(step.q,state.last.answer)}
export function eligibility(step,state){
 let missing=[];
 if(!step.tasks.every((_,i)=>state.checks[i]===true))missing.push('Complete all task checkboxes.');
 if(state.response.trim().length<15)missing.push('Write your evidence response (at least 15 characters).');
 if(!isCurrentCorrect(step,state))missing.push('Check the current answer and reach a correct knowledge check.');
 if(step.artifact&&!inspectArtifact(step.artifact,state.artifact).ok)missing.push('Attach evidence that passes the structural check.');
 return missing;
}
export function summarize(lab,labstate){
 let values=lab.steps.map(st=>labstate?.[st.id]||blankStep());
 return {complete:values.filter((s,i)=>s.done&&eligibility(lab.steps[i],s).length===0).length,attempted:values.filter(s=>s.first!==null).length,
 firstCorrect:values.filter((s,i)=>s.first&&quizResult(lab.steps[i].q,s.first.answer)).length,mastered:values.filter((s,i)=>isCurrentCorrect(lab.steps[i],s)).length,total:lab.steps.length};
}
export function normalizeStep(raw,step){
 const s=blankStep();if(!raw||typeof raw!=='object')return s;
 s.checks=step.tasks.map((_,i)=>raw.checks?.[i]===true);s.response=sstr(raw.response,MAX_NOTE);s.answer=sstr(raw.answer,250);
 const normalizeAttempt=(r)=>r&&typeof r==='object'&&typeof r.answer==='string'?{answer:sstr(r.answer,250),correct:quizResult(step.q,r.answer)}:null;
 s.first=normalizeAttempt(raw.first);s.last=normalizeAttempt(raw.last);s.attempts=s.first?Math.max(1,Math.min(999,Number.isInteger(raw.attempts)?raw.attempts:1)):0;if(!s.first)s.last=null;
 if(raw.artifact&&typeof raw.artifact.name==='string'&&typeof raw.artifact.text==='string'&&raw.artifact.text.length<=MAX_ARTIFACT)s.artifact={name:sstr(raw.artifact.name,160),text:raw.artifact.text};
 s.done=!!raw.done&&eligibility(step,s).length===0;return s;
}
export function parseSubmission(raw){
 if(raw?.format!==FORMAT)throw Error('This is not a VRCL v4 student submission.');
 let lab=LABS.find(x=>x.id===raw.lab_id);if(!lab)throw Error('Unknown experiment.');
 let steps={};for(let t of lab.steps)steps[t.id]=normalizeStep(raw.steps?.[t.id],t);
 return {format:FORMAT,lab_id:lab.id,student:{name:sstr(raw.student?.name,150),course:sstr(raw.student?.course,150)},created:sstr(raw.created,80),steps};
}
