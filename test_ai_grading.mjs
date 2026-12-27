import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import {LABS} from './labs-data.js';
import {FORMAT} from './assessment-core.js';
import {createGradingPacket,AI_FORMAT} from './ai-grading-packet.js';
import {EXAMPLE} from './cell-model.js';
const lab=LABS[0],pts=[{world_mm:[100,0,800],joints_display:[1,2,3,4]},{world_mm:[200,0,800],joints_display:[6,7,8,9]}];
const layout={name:'PRIVATE-NAME.json',text:JSON.stringify({format:'vrcl-metric-v2',units:'m',items:EXAMPLE,virtual_points:pts})};
const sub={format:FORMAT,status:'completed',lab_id:lab.id,student:{name:'FORGED-NAME',course:'FORGED-COURSE'},steps:Object.fromEntries(lab.steps.map(t=>[t.id,{response:'Detailed test response with assumptions and calculations.',answer:String(t.q.answer),first:{answer:String(t.q.answer)},last:{answer:String(t.q.answer)},attempts:1,done:true,checks:t.tasks.map(()=>true),artifact:t.artifact?layout:null}]))};
const packet=createGradingPacket(sub),packetText=JSON.stringify(packet);
assert.equal(packet.format,AI_FORMAT);assert.equal(packet.steps.length,5);for(const t of ['FORGED-NAME','FORGED-COURSE','PRIVATE-NAME'])assert.ok(!packetText.includes(t));
const props={OPENAI_API_KEY:'FAKE-SECRET',OPENAI_MODEL:'mock-model',WORKSPACE_DOMAIN:'example.edu',GRADEBOOK_ID:'fake-sheet'};
let email='teacher@example.edu',requestBody,calls=0,fail=false;const sheets=new Map();
const lock={waitLock(){},releaseLock(){}};
class Sheet{
 constructor(){this.rows=[];}
 appendRow(row){this.rows.push([...row]);}
 getLastRow(){return this.rows.length}
 setFrozenRows(){}
 getRange(r,c,n,w){const self=this;return {getValues(){return Array.from({length:n},(_,i)=>Array.from({length:w},(_,j)=>self.rows[r+i-1]?.[c+j-1]??''))},setValues(values){for(let i=0;i<n;i++){self.rows[r+i-1] ||= [];for(let j=0;j<w;j++){const val=values[i][j];self.rows[r+i-1][c+j-1]=typeof val==='string'&&val.startsWith("'")?val.slice(1):val}}}}}
}
const answer={checkpoints:lab.steps.map(t=>({id:t.id,score:16,feedback:'Review the calculations.',evidence_gap:'Check original file.'})),overall:'Instructor review required.'};
const ctx=vm.createContext({PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]||null,setProperties:o=>Object.assign(props,o)})},
 Session:{getActiveUser:()=>({getEmail:()=>email})},LockService:{getScriptLock:()=>lock},
 Utilities:{getUuid:()=>crypto.randomUUID(),computeHmacSha256Signature:(data,key)=>crypto.createHmac('sha256',key).update(data).digest(),base64EncodeWebSafe:b=>Buffer.from(b).toString('base64url'),base64Encode:b=>Buffer.from(b).toString('base64'),base64Decode:s=>Buffer.from(s,'base64'),newBlob:x=>({getBytes:()=>Buffer.from(x),getDataAsString:()=>Buffer.from(x).toString('utf8')})},
 UrlFetchApp:{fetch(url,options){calls++;requestBody=JSON.parse(options.payload);assert.equal(url,'https://api.openai.com/v1/responses');assert.equal(options.headers.Authorization,'Bearer FAKE-SECRET');return {getResponseCode:()=>fail?429:200,getContentText:()=>JSON.stringify({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(answer)}]}]})}}},
 SpreadsheetApp:{openById:()=>({getSheetByName:n=>sheets.get(n)||null,insertSheet:n=>{const s=new Sheet();sheets.set(n,s);return s}}),flush(){}}
});
vm.runInContext(['Rubrics','Assessment','Code','Portal'].map(f=>readFileSync('google-apps-script/'+f+'.gs','utf8')).join('\n'),ctx);
const call=(name,...args)=>{ctx.args=args;return vm.runInContext(name+'(...args)',ctx)};
call('initializePortal_');
const users=sheets.get('Users');users.appendRow(['student@example.edu','student01','student','ECE',true]);users.appendRow(['other@example.edu','student02','student','ECE',true]);users.appendRow(['teacher@example.edu','teacher01','teacher','ECE',true]);users.appendRow(['otherteacher@example.edu','teacher02','teacher','OTHER',true]);users.appendRow(['disabled@example.edu','disabled','student','ECE',false]);
assert.equal(vm.runInContext('Object.keys(VRCL_RUBRICS).length',ctx),6);
for(const l of LABS){ctx.labId=l.id;assert.equal(vm.runInContext('JSON.stringify(VRCL_RUBRICS[labId].steps.map(t=>t.rubric))',ctx),JSON.stringify(l.steps.map(t=>t.rubric)))}
email='';assert.throws(()=>call('getProfile'),/Access denied/);
email='disabled@example.edu';assert.throws(()=>call('getProfile'),/Access denied/);
email='notrostered@example.edu';assert.throws(()=>call('getProfile'),/roster/);
email='student@example.edu';assert.equal(call('getProfile').username,'student01');assert.throws(()=>call('listSubmissions'),/Access denied/);assert.throws(()=>call('requestAI','x','x'),/Access denied/);
assert.throws(()=>call('submitLab',JSON.stringify({...sub,status:'draft'})),/completed/);
const receipt=call('submitLab',JSON.stringify(sub));assert.equal(receipt.status,'Pending');assert.equal(call('mySubmissions').length,1);assert.throws(()=>call('submitLab',JSON.stringify(sub)),/pending submission/);
assert.equal(sheets.get('Submissions').rows[1][3],'student01');assert.equal(sheets.get('Submissions').rows[1][4],'ECE');
email='other@example.edu';assert.equal(call('mySubmissions').length,0);assert.throws(()=>call('openSubmission',receipt.id),/Access denied/);
email='otherteacher@example.edu';assert.equal(call('listSubmissions').length,0);assert.throws(()=>call('openSubmission',receipt.id),/course/);
email='teacher@example.edu';assert.equal(call('listSubmissions').length,1);const opened=call('openSubmission',receipt.id);assert.equal(opened.submission.student.name,'student01');assert.equal(opened.summary.completed,5);assert.ok(!opened.packet.includes('student01'));
assert.throws(()=>call('requestAI',receipt.id,JSON.stringify({...packet,steps:packet.steps.slice(1)})),/five/);
const result=call('requestAI',receipt.id,opened.packet);assert.equal(calls,1);assert.equal(result.draft.grade.checkpoints.length,5);assert.equal(requestBody.store,false);assert.equal(requestBody.text.format.strict,true);assert.ok(!JSON.stringify(result).includes('FAKE-SECRET'));assert.ok(!JSON.stringify(requestBody).includes('student@example.edu'));
const req={id:receipt.id,serialized:result.serialized,signature:result.signature,overall:'Final instructor comment',final:result.draft.grade.checkpoints.map(c=>({id:c.id,score:17.5,feedback:'Instructor reviewed.'}))};
assert.throws(()=>call('approveSubmission',{...req,serialized:req.serialized+' '}),/Invalid AI/);assert.throws(()=>call('approveSubmission',{...req,final:req.final.map(c=>({...c,score:21}))}),/0–20/);
const approved=call('approveSubmission',req);assert.equal(approved.total,87.5);assert.equal(sheets.get('Submissions').rows[1][11],80);assert.equal(sheets.get('Submissions').rows[1][12],87.5);assert.throws(()=>call('approveSubmission',req),/already/);
email='student@example.edu';const own=call('mySubmissions')[0];assert.equal(own.finalTotal,87.5);assert.equal(own.aiTotal,null);assert.equal(own.feedback.overall,'Final instructor comment');assert.throws(()=>call('approveSubmission',req),/Access denied/);
const another=call('submitLab',JSON.stringify(sub));email='teacher@example.edu';fail=true;assert.throws(()=>call('requestAI',another.id,opened.packet),/HTTP 429/);fail=false;answer.checkpoints[0].score=99;assert.throws(()=>call('requestAI',another.id,opened.packet),/Invalid numeric/);
const manual=call('approveSubmission',{id:another.id,overall:'Manual',final:req.final});assert.equal(manual.total,87.5);assert.equal(sheets.get('Submissions').rows[2][11],'');
console.log('Portal tests passed: roster authentication, student and course isolation, server-rechecked evidence, identity override, submission storage, AI validation/signature, manual and AI grade approval, student-visible results (mock services).');
