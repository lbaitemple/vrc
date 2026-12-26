import {baseOf,compile,geom,ik,PROFILES,world,local} from './robot-core.js';
export const STORAGE_KEY='vrcl-fundamentals-v1';
export const STAGES=[
 ['requirements','Define the task','Record part size/mass, input/output locations, expected cycle time and placement tolerance.'],
 ['layout','Build the metric layout','Choose the robot, gripper, sensing, fixtures, and a world datum; record component dimensions and placement.'],
 ['points','Teach and check points','Identify the TCP and base frame; record approach, pick, place and retreat poses; check reach and travel.'],
 ['program','Program and debug','Build the program; test sequence, I/O and waits. Record evidence for normal and exception cases.'],
 ['evaluate','Evaluate and revise','Compare layout dimensions, reachable points, virtual cycle time, overlaps, and task outcome across revisions.'],
 ['review','Prepare instructor review','Document model assumptions, open issues, real equipment measurements and required RC+ verification. This is not approval to operate.']
];
export const METRICS=[
 ['components','Equipment items','count'],['width_m','Equipment span X','m'],['depth_m','Equipment span Y','m'],['area_m2','Bounding rectangle area','m²'],
 ['reach_mm','Nominal teaching reach','mm'],['points','Taught points','count'],['reachable','Reachable points','count'],['max_radius_mm','Farthest target XY radius','mm'],
 ['build_errors','Teaching build errors','count'],['cycle_s','Completed virtual cycle','s'],['overlaps','Run proxy overlaps','count']
];
export const TARGETS=[
 ['part_mm','Part dimensions L × W × H','mm','e.g. 75 × 75 × 45'],
 ['part_kg','Part mass','kg','e.g. 0.10'],
 ['tool_kg','Tool and attachment mass','kg','e.g. 0.35'],
 ['width_m','Max equipment span X','m','e.g. 1.80'],
 ['depth_m','Max equipment span Y','m','e.g. 1.20'],
 ['cycle_s','Target completed cycle time','s','e.g. 15'],
 ['tolerance_mm','Placement tolerance (±)','mm','e.g. 0.50'],
 ['task','Task / success criteria','','e.g. Move one part from tray to fixture']
];
export function footprint(items){
 if(!items.length)return null;
 let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
 for(const o of items){let t=o.yaw*Math.PI/180,dx=(Math.abs(Math.cos(t))*o.w+Math.abs(Math.sin(t))*o.d)/2,dy=(Math.abs(Math.sin(t))*o.w+Math.abs(Math.cos(t))*o.d)/2;xmin=Math.min(xmin,o.x-dx);xmax=Math.max(xmax,o.x+dx);ymin=Math.min(ymin,o.y-dy);ymax=Math.max(ymax,o.y+dy)}
 return {width_m:xmax-xmin,depth_m:ymax-ymin,area_m2:(xmax-xmin)*(ymax-ymin)};
}
export function frameConvert(direction,pose,base){if(!pose.every(Number.isFinite)||!Object.values(base).every(Number.isFinite))throw Error('All coordinates must be finite');return direction==='toWorld'?world(pose,base):local(pose,base)}
export function makeSnapshot(project,run=null,now=new Date().toISOString()){
 const g=geom(project.profile,project.tool),pts=Object.values(project.points),base=baseOf(project.items);
 let reachable=0;for(const p of pts){try{ik(p.pose,g,project.q);reachable++}catch{}}
 let metrics={components:project.items.length,...footprint(project.items),reach_mm:PROFILES[project.profile].reach,points:pts.length,reachable,max_radius_mm:pts.length?Math.max(...pts.map(p=>Math.hypot(p.pose[0],p.pose[1]))):null,build_errors:compile(project.source,project.points).errors.length,cycle_s:run?.state==='finished'?run.clock:null,overlaps:run?.state==='finished'?run.collisions.length:null};
 for(const k in metrics)if(typeof metrics[k]==='number')metrics[k]=Math.round(metrics[k]*1000)/1000;
 return {id:globalThis.crypto?.randomUUID?.()||now+'-'+Math.random().toString(36).slice(2),time:now,project:project.name,profile:PROFILES[project.profile].label,tool_mm:project.tool,base:{x:base.x,y:base.y,z:base.z,yaw:base.yaw},run_state:run?.state||'not captured',metrics,note:''};
}
export function emptyNotebook(){return {format:'vrcl-design-notebook-v1',name:'',targets:{},stages:{},snapshots:[]}}
const isRecord=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str=(v,limit=3000)=>typeof v==='string'?v.slice(0,limit):'';
export function validateNotebook(v){
 if(!isRecord(v)||v.format!=='vrcl-design-notebook-v1'||!isRecord(v.targets)||!isRecord(v.stages)||!Array.isArray(v.snapshots)||v.snapshots.length>200)throw Error('Expected a VRCL design notebook JSON (up to 200 snapshots).');
 const ret=emptyNotebook();ret.name=str(v.name,100);
 for(const [k] of TARGETS)ret.targets[k]=str(v.targets[k],500);
 for(const [k] of STAGES){const s=v.stages[k];ret.stages[k]={done:s?.done===true,note:str(s?.note)};}
 const ids=new Set();
 ret.snapshots=v.snapshots.map(s=>{
  if(!isRecord(s)||typeof s.id!=='string'||!s.id||s.id.length>160||ids.has(s.id)||typeof s.time!=='string'||!Number.isFinite(Date.parse(s.time))||!isRecord(s.metrics)||!isRecord(s.base))throw Error('Invalid snapshot record.');
  ids.add(s.id);let metrics={};for(const [k] of METRICS){let x=s.metrics[k];if(x!==null&&(!Number.isFinite(x)||x<0))throw Error('Invalid snapshot metric '+k);metrics[k]=x;}
  const base={};for(const k of ['x','y','z','yaw']){if(!Number.isFinite(s.base[k]))throw Error('Invalid snapshot base');base[k]=s.base[k]}
  if(!Number.isFinite(s.tool_mm)||s.tool_mm<0)throw Error('Invalid tool extension');
  return {id:s.id,time:s.time,project:str(s.project,100),profile:str(s.profile,100),tool_mm:s.tool_mm,base,run_state:str(s.run_state,80),metrics,note:str(s.note)};
 });return ret;
}
export function loadNotebook(storage){const raw=storage.getItem(STORAGE_KEY);return raw?validateNotebook(JSON.parse(raw)):emptyNotebook()}
export function saveNotebook(storage,n){storage.setItem(STORAGE_KEY,JSON.stringify(validateNotebook(n)))}
export function appendSnapshot(storage,snapshot){let n=loadNotebook(storage);if(n.snapshots.length>=200)throw Error('Notebook limit reached. Export your notebook, then start a new one.');n.snapshots.push(snapshot);saveNotebook(storage,n);return n}
