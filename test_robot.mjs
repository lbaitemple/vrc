import assert from 'node:assert/strict';
import {defaultProject,Simulator,fk,ik,geom,world,local,baseOf,compile,planMotion,IO_SAMPLE,projectCheck,copy,jointOK} from './robot-core.js';
import {inspectArtifact} from './assessment-core.js';
const p=defaultProject(),g=geom(),base=baseOf(p.items);
for(let q of [[-40,70,20,-30],[40,-85,120,30],[0,0,0,0]]){
 let a=fk(q,g),b=fk(ik(a,g,q),g);a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<1e-6));
 let d=local(world(a,base),base);a.forEach((v,i)=>assert.ok(Math.abs(d[i]-v)<1e-6));
}
assert.throws(()=>ik([1000,0,100,0],g));
assert.throws(()=>ik([300,0,500,0],g));
assert.ok(compile('Function main\n Go P99\nFend',p.points).errors.length);
assert.ok(compile('Function main\n Unknown command\nFend',p.points).errors.length);
assert.equal(compile('Function main\n Print "it\'s okay" \'comment\nFend',p.points).errors.length,0);
assert.throws(()=>projectCheck({...p,profile:'invalid'}));
let s=new Simulator(p);s.start();s.stopOnCollision=true;
const advance=(s,limit=80000,breaks=new Set())=>{for(let i=0;i<limit&&s.state==='running';i++)s.tick(.025,breaks)};
advance(s,80000,new Set([12]));assert.equal(s.state,'paused');assert.equal(s.program[s.pc].line,12);
s.step();advance(s);assert.equal(s.state,'paused');assert.equal(s.program[s.pc].line,13);s.resume();advance(s);assert.equal(s.state,'finished');
assert.ok(s.log.some(x=>x.text==='Virtual gripper picked up part'));
assert.ok(s.log.some(x=>x.text==='Virtual part released (no gravity model)'));
assert.ok(Math.abs(s.part.x-.12)<1e-8&&Math.abs(s.part.y-.20)<1e-8);
assert.equal(s.collisions.length,0);
const ev={format:'vrcl-run-evidence-v1',state:s.state,virtual_time_s:s.clock,trace:s.trace.filter((_,i)=>i%20===0),logs:s.log,executed_lines:s.lines};
assert.ok(inspectArtifact({kind:'robotrun'},{name:'evidence.json',text:JSON.stringify(ev)}).ok);
assert.ok(!inspectArtifact({kind:'robotrun'},{name:'evidence.json',text:JSON.stringify({...ev,state:'paused'})}).ok);
assert.ok(inspectArtifact({kind:'robotproject'},{name:'project.json',text:JSON.stringify(p)}).ok);
let w=new Simulator(p);w.inputs[1]=false;w.start();advance(w);assert.equal(w.state,'fault');assert.ok(w.log.at(-1).text.includes('timed out'));
let io=new Simulator({...copy(p),source:IO_SAMPLE});io.inputs[2]=true;io.start();advance(io);assert.equal(io.state,'finished');assert.ok(io.log.some(r=>r.text==='Type A'));assert.equal(io.outputs[2],false);
let m=planMotion('move',ik(p.points.P1.pose,g),p.points.P2.pose,g,{power:'low',speed:25,accel:25,speeds:200});assert.ok(m.path.every(jointOK));for(let q of m.path){let f=fk(q,g);assert.ok(Math.abs(f[0]-460)<1e-6&&Math.abs(f[1]+200)<1e-6)}
console.log('Robot tests passed: FK/IK, frames, parser, path, breakpoint, step, transfer, wait timeout, I/O branch and assessment evidence.');
