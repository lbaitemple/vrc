import assert from 'node:assert/strict';
import loadMujoco from './vendor/mujoco.js';
import {EXAMPLE,makeXML,newItem,validateScene} from './cell-model.js';
const mj=await loadMujoco();
assert.equal(mj.mj_versionString(),'3.17.0');
for (let items of [EXAMPLE,[],[newItem('part','part')],[newItem('robot','robot')],EXAMPLE.filter(o=>o.type!=='robot')]) {
 let model=mj.MjModel.from_xml_string(makeXML(items)),data=new mj.MjData(model);
 mj.mj_forward(model,data);
 for(let k=0;k<1000;k++)mj.mj_step(model,data);
 assert.ok([...data.qpos].every(Number.isFinite));
 assert.ok(data.time>1.99);
 console.log('Model passed:',items.length,'items;',model.ngeom,'geoms;',data.ncon,'contacts');
 data.delete();model.delete();
}
const model=mj.MjModel.from_xml_string(makeXML(EXAMPLE)),data=new mj.MjData(model);
data.ctrl[0]=.6;data.ctrl[1]=.4;
for(let k=0;k<1500;k++)mj.mj_step(model,data);
assert.ok(data.qpos[0]>.4);
for(let k=0;k<10;k++){const contacts=data.contact;for(let i=0;i<data.ncon;i++){const c=contacts.get(i);assert.ok(Number.isFinite(c.dist));c.delete()}contacts.delete()}
console.log('Actuator test:',data.qpos[0],data.qpos[1]);
data.delete();model.delete();
assert.throws(()=>validateScene([{...EXAMPLE[0],z:-1}]));
console.log('All model tests passed.');
