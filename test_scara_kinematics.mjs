import assert from 'node:assert/strict';
import {calculate,solve,physicalExample,makeTrial,validateTrials,POINTS,DEFAULT_Q,WRAP} from './scara-kinematics-core.js';
import {LABS} from './labs-data.js';
import {inspectArtifact} from './assessment-core.js';
const approx=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,`${a} not within ${tol} of ${b}`);
const eq=(a,b)=>a.forEach((v,i)=>approx(v,b[i]));
let p=calculate(DEFAULT_Q);eq(p.pose,[350,300,250,0]);eq(physicalExample(DEFAULT_Q),[-.01,.3,1,0]);
let q=DEFAULT_Q.slice();q[2]+=10;eq(calculate(q).pose,[350,300,240,0]);q=DEFAULT_Q.slice();q[3]+=15;eq(calculate(q).pose,[350,300,250,15]);
assert.equal(calculate(DEFAULT_Q,20).pose[2],230);approx(calculate([0,0,50,0]).radius,650);
assert.throws(()=>calculate([0,151,50,0]));assert.throws(()=>calculate(DEFAULT_Q,101));
let sol=solve([350,300,250,0]);assert.equal(sol.solutions.length,2);for(let s of sol.solutions){eq(s.pose,[350,300,250,0]);approx(s.xyzError,0);approx(s.orientationError,0)}
for(let p of Object.values(POINTS)){let sol=solve(p.pose);assert.ok(sol.solutions.length,p.name);eq(sol.solutions[0].pose,p.pose)}
assert.equal(solve([700,0,250,0]).solutions.length,0);assert.match(solve([700,0,250,0]).reason,/XY/);
assert.match(solve([350,300,400,0]).reason,/Z/);assert.equal(solve([650,0,250,0]).solutions.length,1);assert.equal(solve([0,0,250,0]).solutions.length,0);
assert.equal(WRAP(270),-90);
let r=makeTrial(DEFAULT_Q,0,'Worked example');eq(r.pose,[350,300,250,0]);let checked=validateTrials([{...r,pose:[0,0,0,0]}]);eq(checked[0].pose,r.pose);assert.throws(()=>validateTrials([{q:[1000,0,0,0],tool_mm:0,label:'bad'}]));
const lab=LABS.find(l=>l.id==='scara-kinematics');assert.equal(lab.steps.length,5);assert.equal(lab.steps[1].artifact.kind,'scaraTrials');
const header='Trial,Tool_mm,J1_deg,J2_deg,J3_down_mm,J4_deg,X_mm,Y_mm,Z_mm,U_deg,XY_radius_mm';
function pack(trials){return {name:'trials.csv',text:[header,...trials.map(r=>[r.label,r.tool_mm,...r.q.map(v=>+v.toFixed(6)),...r.pose.map(v=>+v.toFixed(6)),+r.radius.toFixed(6)].join(','))].join('\n')}}
const jt=[makeTrial(DEFAULT_Q,0,'baseline'),...DEFAULT_Q.map((v,i)=>{let q=DEFAULT_Q.slice();q[i]+=10;return makeTrial(q,0,'J'+(i+1))})];
assert.ok(inspectArtifact(lab.steps[1].artifact,pack(jt)).ok);
assert.ok(!inspectArtifact(lab.steps[1].artifact,pack(jt.slice(0,4))).ok);
const pt=['P1','P2','P3','P4'].map(id=>makeTrial(solve(POINTS[id].pose).solutions[0].q,0,id));
assert.ok(inspectArtifact(lab.steps[3].artifact,pack(pt)).ok);
assert.ok(!inspectArtifact(lab.steps[3].artifact,pack(pt.slice(0,3))).ok);
const fake=structuredClone(pt);fake[0].pose[0]+=10;assert.ok(!inspectArtifact(lab.steps[3].artifact,pack(fake)).ok);
console.log('SCARA Lab 6: physical poses, independent joint effects, IK branches, limits, records and assessment integration passed.');
