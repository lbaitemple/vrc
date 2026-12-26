// Independent educational experiment, sharing robot-core's generic teaching conventions.
import {geom,fk,ik,jointOK,defaultPoints,LIMITS,world} from './robot-core.js';
export const GEOMETRY={l1:350,l2:300,height:300};
export const DEFAULT_Q=[0,90,50,-90];
export const JOINTS=[
 {name:'J1',title:'Shoulder rotation',unit:'°',bounds:LIMITS[0]},
 {name:'J2',title:'Elbow rotation relative to link 1',unit:'°',bounds:LIMITS[1]},
 {name:'J3',title:'Vertical slide (positive down)',unit:'mm',bounds:LIMITS[2]},
 {name:'J4',title:'Wrist rotation relative to link 2',unit:'°',bounds:LIMITS[3]}
];
export const POINTS=defaultPoints();
export const WRAP=a=>((a+180)%360+360)%360-180;
export function calculate(q,tool=0){
 if(!jointOK(q))throw Error('Enter joint values within the teaching limits.');
 const g=geom('generic',tool),a=q[0]*Math.PI/180,b=(q[0]+q[1])*Math.PI/180;
 const x1=g.l1*Math.cos(a),y1=g.l1*Math.sin(a),x2=g.l2*Math.cos(b),y2=g.l2*Math.sin(b);
 const pose=fk(q,g),radius=Math.hypot(pose[0],pose[1]);
 return {q:q.slice(),g,elbow:[x1,y1],link2:[x2,y2],pose,radius,rawU:q[0]+q[1]+q[3]};
}
export function solve(target,tool=0,near=DEFAULT_Q){
 if(!Array.isArray(target)||target.length!==4||!target.every(Number.isFinite))throw Error('Enter all four finite target coordinates.');
 const g=geom('generic',tool),r=Math.hypot(target[0],target[1]),c2=(r*r-g.l1*g.l1-g.l2*g.l2)/(2*g.l1*g.l2);
 let solutions=[];
 for(let branch of ['up','down']){
  try{
   const q=ik(target,g,near,branch),p=fk(q,g);
   const xyzError=Math.hypot(...p.slice(0,3).map((v,i)=>v-target[i]));
   const orientationError=Math.abs(WRAP(p[3]-target[3]));
   if(!solutions.some(s=>s.q.every((v,i)=>Math.abs(v-q[i])<1e-6)))solutions.push({branch,q,pose:p,xyzError,orientationError})
  }catch{}
 }
 return {r,c2,solutions,reason:solutions.length?'':c2>1+1e-8||c2< -1-1e-8?'Outside the geometric XY annulus.':target[2]<g.upper-LIMITS[2][1]||target[2]>g.upper+1e-8?'Z is outside the teaching slide travel for this tool extension.':'No solution satisfies the teaching joint limits.'};
}
export function physicalExample(q,tool=0){
 const {pose}=calculate(q,tool);
 return world(pose,{x:-.36,y:0,z:.75,yaw:0});
}
export function makeTrial(q,tool,label){
 const {pose,radius}=calculate(q,tool);
 return {label:String(label||'Trial').slice(0,100),tool_mm:tool,q:q.slice(),pose,radius};
}
export function validateTrials(value){
 if(!Array.isArray(value)||value.length>200)throw Error('Invalid trial record.');
 return value.map(r=>makeTrial(r.q,r.tool_mm,r.label));
}
