import assert from 'node:assert/strict';
import {HARDWARE_PROFILES,matchHardwareModel,validateDetection} from './hardware-models.js';
import {PROFILES,geom,fk,ik} from './robot-core.js';
const mapping=[
 ['GX4-A251SSTSD','gx4_250',250],['GX4-A301S','gx4_300',300],['RGX4-A351SSTSD','gx4',350],
 ['GX8-A452SSTD','gx8_450',450],['GX8-A552S','gx8_550',550],['GX8-A652S','gx8',650],
 ['T3-B401S','t3',400],['RT6B-602SS','t6',600],['LS3-B401S','ls3',400],
 ['LS6-B502S','ls6_500',500],['LS6-B602S','ls6_600',600],['LS6-B702S','ls6_700',700]
];
for(const [name,id,reach] of mapping){
 const m=matchHardwareModel(name,'Scara');assert.equal(m.id,id);assert.equal(m.reach,reach);assert.equal(PROFILES[id].reach,reach);
 const g=geom(id);assert.equal(Math.round(g.l1+g.l2),reach);
 const q=[-20,70,50,-20],p=fk(q,g),back=fk(ik(p,g,q),g);p.forEach((v,i)=>assert.ok(Math.abs(v-back[i])<1e-6));
}
for(const model of ['GX8','VT6L','GX8-A602S','GX4-A2519','unknown','','GX8-A6529S'])assert.equal(matchHardwareModel(model,'Scara'),null);
assert.equal(matchHardwareModel('GX8-A652S','SixAxis'),null);
const r={format:'vrcl-epson-identification-v1',status:'identified',source:'rcplus',observed_at:new Date().toISOString(),connection:{type:'USB'},robot:{number:1,model:'GX8-A652S',type:'Scara'}};
assert.equal(validateDetection(r),r);
for(const bad of [{...r,connection:{type:'Virtual'}},{...r,status:'error'},{...r,source:'fake'},{...r,robot:{...r.robot,number:0}},{...r,observed_at:'yesterday'}])assert.throws(()=>validateDetection(bad));
assert.equal(Object.keys(HARDWARE_PROFILES).length,12);
console.log('Hardware model tests passed: twelve profile mappings, unsupported model rejection, one-shot report validation, and geometry.');
