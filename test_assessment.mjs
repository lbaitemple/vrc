import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LABS,quizResult} from './labs-data.js';
import {blankStep,inspectArtifact,eligibility,summarize,parseSubmission,FORMAT} from './assessment-core.js';
import {EXAMPLE} from './cell-model.js';
assert.equal(LABS.length,6);assert.equal(LABS.flatMap(l=>l.steps).length,30);
for(let lab of LABS)for(let step of lab.steps){let value=String(step.q.answer);assert.ok(quizResult(step.q,value));assert.ok(!quizResult(step.q,''));let r=blankStep();assert.ok(eligibility(step,r).length>0)}
const lab=LABS[0],layoutStep=lab.steps[2],simStep=lab.steps[3];
const pack=(items,pts=[])=>({name:'layout.json',text:JSON.stringify({format:'vrcl-metric-v2',units:'m',items,virtual_points:pts})});
assert.ok(inspectArtifact(layoutStep.artifact,pack(EXAMPLE)).ok);
assert.ok(!inspectArtifact(layoutStep.artifact,pack(EXAMPLE.filter(x=>x.type!=='guard'))).ok);
assert.ok(!inspectArtifact(simStep.artifact,pack(EXAMPLE)).ok);
const pts=[{world_mm:[100,0,800],joints_display:[1,2,3,4]},{world_mm:[200,0,800],joints_display:[6,7,8,9]}];
assert.ok(inspectArtifact(simStep.artifact,pack(EXAMPLE,pts)).ok);
assert.ok(!inspectArtifact(simStep.artifact,pack(EXAMPLE,[pts[0],pts[0]])).ok);
assert.ok(inspectArtifact({kind:'csv'},{name:'test.csv',text:'event,expected,observed\nA,A,A\nB,B,B\nmissing,unknown,unknown\ntimeout,fault,fault'}).ok);
assert.ok(!inspectArtifact({kind:'csv'},{name:'test.csv',text:'a,b,c\n1,2,3'}).ok);
assert.ok(inspectArtifact({kind:'prg'},{name:'test.prg',text:'Function main\n Print "Hello"\nFend'}).ok);
assert.ok(!inspectArtifact({kind:'prg'},{name:'test.prg',text:'Function main\n Motor On\n Go P1\nFend'}).ok);
let state={};for(let t of lab.steps){let r=blankStep();r.checks=t.tasks.map(()=>true);r.response='An adequate test response for the workflow.';r.answer=String(t.q.answer);r.first={answer:r.answer,correct:true};r.last={...r.first};r.attempts=1;r.done=true;if(t.artifact)r.artifact=t.id==='simulation'?pack(EXAMPLE,pts):pack(EXAMPLE);state[t.id]=r}
assert.equal(summarize(lab,state).complete,5);assert.equal(summarize(lab,state).firstCorrect,5);
const imported=parseSubmission({format:FORMAT,lab_id:lab.id,student:{name:'Student'},steps:state});assert.equal(summarize(lab,imported.steps).complete,5);
imported.steps.requirements.answer='500';assert.equal(summarize(lab,imported.steps).complete,4);
assert.deepEqual([...LABS].sort((a,b)=>a.number-b.number).map(l=>l.number),[1,2,3,4,5,6]);
assert.match(readFileSync('experiments.js','utf8'),/\[\.\.\.LABS\]\.sort\(\(a,b\)=>a\.number-b\.number\)/);
assert.equal(LABS.find(l=>l.id==='scara-kinematics').number,6);
console.log('All assessment data, objective scoring, structural checks and submission normalization tests passed.');
