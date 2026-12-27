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
const props={OPENAI_API_KEY:'FAKE-SECRET',OPENAI_MODEL:'mock-model',AUTH_SECRET:crypto.randomBytes(32).toString('hex'),GRADEBOOK_ID:'fake-sheet'};
let requestBody,calls=0,fail=false;const sheets=new Map(),mail=[];
const lock={waitLock(){},releaseLock(){}};
class Sheet{
 constructor(){this.rows=[];}
 appendRow(row){this.rows.push([...row]);}
 getLastRow(){return this.rows.length}
 setFrozenRows(){}
 getRange(r,c,n,w){const self=this;return {getValues(){return Array.from({length:n},(_,i)=>Array.from({length:w},(_,j)=>self.rows[r+i-1]?.[c+j-1]??''))},setValues(values){for(let i=0;i<n;i++){self.rows[r+i-1] ||= [];for(let j=0;j<w;j++){const val=values[i][j];self.rows[r+i-1][c+j-1]=typeof val==='string'&&val.startsWith("'")?val.slice(1):val}}}}}
}
const answer={checkpoints:lab.steps.map(t=>({id:t.id,score:16,feedback:'Review the calculations.',evidence_gap:'Check original file.'})),overall:'Instructor review required.'};
const ctx=vm.createContext({PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]||null,setProperties:o=>Object.assign(props,o),setProperty:(k,v)=>{props[k]=v},deleteProperty:k=>{delete props[k]},getProperties:()=>({...props})})},
 MailApp:{getRemainingDailyQuota:()=>200,sendEmail:msg=>mail.push(msg)},LockService:{getScriptLock:()=>lock},
 Utilities:{getUuid:()=>crypto.randomUUID(),computeHmacSha256Signature:(data,key)=>crypto.createHmac('sha256',key).update(data).digest(),base64EncodeWebSafe:b=>Buffer.from(b).toString('base64url'),base64Encode:b=>Buffer.from(b).toString('base64'),base64Decode:s=>Buffer.from(s,'base64'),newBlob:x=>({getBytes:()=>Buffer.from(x),getDataAsString:()=>Buffer.from(x).toString('utf8')})},
 UrlFetchApp:{fetch(url,options){calls++;requestBody=JSON.parse(options.payload);assert.equal(url,'https://api.openai.com/v1/responses');assert.equal(options.headers.Authorization,'Bearer FAKE-SECRET');return {getResponseCode:()=>fail?429:200,getContentText:()=>JSON.stringify({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(answer)}]}]})}}},
 SpreadsheetApp:{openById:()=>({getSheetByName:n=>sheets.get(n)||null,insertSheet:n=>{const s=new Sheet();sheets.set(n,s);return s}}),flush(){}}
});
vm.runInContext(['Rubrics','Assessment','Code','Auth','Portal'].map(f=>readFileSync('google-apps-script/'+f+'.gs','utf8')).join('\n'),ctx);
const call=(name,...args)=>{ctx.args=args;return vm.runInContext(name+'(...args)',ctx)};
call('initializePortal_');
const users=sheets.get('Users');users.appendRow(['student@temple.edu','student01','student','ECE',true]);users.appendRow(['other@gmail.com','student02','student','ECE',true]);users.appendRow(['teacher@ieee.org','teacher01','teacher','ECE',true]);users.appendRow(['otherteacher@psu.edu','teacher02','teacher','OTHER',true]);users.appendRow(['disabled@example.edu','disabled','student','ECE',false]);users.appendRow(['lockout@example.edu','lockout','student','ECE',true]);users.appendRow(['expire@example.edu','expire','student','ECE',true]);
assert.equal(vm.runInContext('Object.keys(VRCL_RUBRICS).length',ctx),6);
for(const l of LABS){ctx.labId=l.id;assert.equal(vm.runInContext('JSON.stringify(VRCL_RUBRICS[labId].steps.map(t=>t.rubric))',ctx),JSON.stringify(l.steps.map(t=>t.rubric)))}
function request(email){
 const before=mail.length,challenge=call('requestLoginCode',email);
 assert.equal(challenge.challenge.length,43);assert.equal(mail.length,before+1);
 const message=mail.at(-1);assert.equal(message.to,email);
 const code=message.body.match(/code is: (\d{8})/)[1];assert.ok(code);assert.ok(!JSON.stringify(challenge).includes(code));
 return {challenge:challenge.challenge,code};
}
function login(email){
 const {challenge,code}=request(email),response=call('verifyLoginCode',email,challenge,code);
 assert.equal(response.profile.email,email);assert.match(response.token,/^[A-Za-z0-9_-]{43}\.[A-Za-z0-9_-]{43}$/);
 assert.throws(()=>call('verifyLoginCode',email,challenge,code),/invalid/i);return response.token;
}
const n=mail.length;
for(const email of ['disabled@example.edu','unlisted@example.edu','evil@example.edu,other@gmail.com'])assert.equal(call('requestLoginCode',email).challenge.length,43);
assert.equal(mail.length,n);
assert.throws(()=>call('getProfile',''),/AUTH_REQUIRED/);
assert.throws(()=>call('getProfile','teacher@ieee.org'),/AUTH_REQUIRED/);
const lockout=request('lockout@example.edu'),before=mail.length;call('requestLoginCode','lockout@example.edu');assert.equal(mail.length,before);
const wrong=lockout.code==='00000000'?'11111111':'00000000';
for(let i=0;i<5;i++)assert.throws(()=>call('verifyLoginCode','lockout@example.edu',lockout.challenge,wrong),/invalid/i);
assert.throws(()=>call('verifyLoginCode','lockout@example.edu',lockout.challenge,lockout.code),/invalid/i);
const exp=request('expire@example.edu');for(const [k,v] of Object.entries(props)){if(k.startsWith('VRCL_AUTH_C_')&&JSON.parse(v).challenge===exp.challenge){const r=JSON.parse(v);r.expires=Date.now()-1;props[k]=JSON.stringify(r);}}
assert.throws(()=>call('verifyLoginCode','expire@example.edu',exp.challenge,exp.code),/invalid/i);
const student=login('student@temple.edu'),other=login('other@gmail.com'),teacher=login('teacher@ieee.org'),otherteacher=login('otherteacher@psu.edu');
assert.equal(call('getProfile',student).username,'student01');assert.equal(call('getProfile',teacher).role,'teacher');
assert.throws(()=>call('listSubmissions',student),/Access denied/);assert.throws(()=>call('requestAI',student,'x','x'),/Access denied/);
assert.throws(()=>call('submitLab',student,JSON.stringify({...sub,status:'draft'})),/completed/);
const receipt=call('submitLab',student,JSON.stringify(sub));assert.equal(receipt.status,'Pending');assert.equal(call('mySubmissions',student).length,1);assert.throws(()=>call('submitLab',student,JSON.stringify(sub)),/pending submission/);
assert.equal(sheets.get('Submissions').rows[1][3],'student01');assert.equal(sheets.get('Submissions').rows[1][4],'ECE');
assert.equal(call('mySubmissions',other).length,0);assert.throws(()=>call('openSubmission',other,receipt.id),/Access denied/);
assert.equal(call('listSubmissions',otherteacher).length,0);assert.throws(()=>call('openSubmission',otherteacher,receipt.id),/course/);
assert.equal(call('listSubmissions',teacher).length,1);const opened=call('openSubmission',teacher,receipt.id);assert.equal(opened.submission.student.name,'student01');assert.equal(opened.summary.completed,5);assert.ok(!opened.packet.includes('student01'));
assert.throws(()=>call('requestAI',teacher,receipt.id,JSON.stringify({...packet,steps:packet.steps.slice(1)})),/five/);
const result=call('requestAI',teacher,receipt.id,opened.packet);assert.equal(calls,1);assert.equal(result.draft.grade.checkpoints.length,5);assert.equal(requestBody.store,false);assert.equal(requestBody.text.format.strict,true);assert.ok(!JSON.stringify(result).includes('FAKE-SECRET'));assert.ok(!JSON.stringify(requestBody).includes('student@temple.edu'));
const req={id:receipt.id,serialized:result.serialized,signature:result.signature,overall:'Final instructor comment',final:result.draft.grade.checkpoints.map(c=>({id:c.id,score:17.5,feedback:'Instructor reviewed.'}))};
assert.throws(()=>call('approveSubmission',teacher,{...req,serialized:req.serialized+' '}),/Invalid AI/);assert.throws(()=>call('approveSubmission',teacher,{...req,final:req.final.map(c=>({...c,score:21}))}),/0–20/);
const approved=call('approveSubmission',teacher,req);assert.equal(approved.total,87.5);assert.equal(sheets.get('Submissions').rows[1][11],80);assert.equal(sheets.get('Submissions').rows[1][12],87.5);assert.throws(()=>call('approveSubmission',teacher,req),/already/);
const own=call('mySubmissions',student)[0];assert.equal(own.finalTotal,87.5);assert.equal(own.aiTotal,null);assert.equal(own.feedback.overall,'Final instructor comment');assert.throws(()=>call('approveSubmission',student,req),/Access denied/);
const another=call('submitLab',student,JSON.stringify(sub));fail=true;assert.throws(()=>call('requestAI',teacher,another.id,opened.packet),/HTTP 429/);fail=false;answer.checkpoints[0].score=99;assert.throws(()=>call('requestAI',teacher,another.id,opened.packet),/Invalid numeric/);
const manual=call('approveSubmission',teacher,{id:another.id,overall:'Manual',final:req.final});assert.equal(manual.total,87.5);assert.equal(sheets.get('Submissions').rows[2][11],'');
// Roster edits revoke access even if an authenticated session still exists.
users.rows[2][4]=false;assert.throws(()=>call('mySubmissions',other),/Access denied/);
assert.throws(()=>call('getProfile',student.slice(0,-2)+'xx'),/AUTH_REQUIRED/);
// Session expiry and sign-out failures are enforced on the server.
call('signOut',teacher);assert.throws(()=>call('listSubmissions',teacher),/AUTH_REQUIRED/);
const studentSession=Object.keys(props).find(k=>k.startsWith('VRCL_AUTH_S_')&&JSON.parse(props[k]).email==='student@temple.edu');
let saved=JSON.parse(props[studentSession]);saved.expires=Date.now()-1;props[studentSession]=JSON.stringify(saved);
assert.throws(()=>call('mySubmissions',student),/AUTH_REQUIRED/);
console.log('Multi-domain portal tests passed: rostered-only code delivery, email challenge, cooldown, attempt limit, expiry, replay rejection, authenticated sessions, cross-domain student/teacher access, course isolation, AI/manual grading, grade isolation and logout (mocked services).');
