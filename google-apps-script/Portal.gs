// Domain-only web app, executed as owner. Every RPC checks verified Google identity and private roster.
// Run initializePortal_ from the Apps Script editor once, then populate Users manually.
const USERS_HEADERS=['Google Email','Username','Role','Course','Active'];
const SUB_HEADERS=['Submission ID','Received at','Google Email','Username','Course','Lab ID','Lab','Status','Completed checkpoints','First correct','Mastered','AI total /100','Final total /100','Reviewer','Reviewed at','AI model','AI feedback JSON','Final feedback JSON','Review ID'];
const DATA_HEADERS=['Submission ID','Chunk number','Base64 evidence'];
const DATA_CHUNK=35000;
function book_(){
 const s=settings_();
 if(!s.sheet)throw Error('Gradebook is not configured.');
 return SpreadsheetApp.openById(s.sheet);
}
function sheet_(book,name,headers,create){
 let sheet=book.getSheetByName(name);
 if(!sheet&&create)sheet=book.insertSheet(name);
 if(!sheet)throw Error('Portal not initialized; contact your instructor.');
 if(sheet.getLastRow()===0&&create){sheet.appendRow(headers);sheet.setFrozenRows(1);}
 const actual=sheet.getRange(1,1,1,headers.length).getValues()[0];
 if(actual.some((v,i)=>v!==headers[i]))throw Error('Gradebook header mismatch in '+name+'. Contact your administrator.');
 return sheet;
}
function initializePortal_(){
 const b=book_();sheet_(b,'Users',USERS_HEADERS,true);sheet_(b,'Submissions',SUB_HEADERS,true);sheet_(b,'SubmissionData',DATA_HEADERS,true);
}
function auth_(required){
 const s=settings_(),email=(Session.getActiveUser().getEmail()||'').trim().toLowerCase();
 // Fail closed rather than accept a username or role supplied by the browser.
 if(!s.domain||!email||email.split('@').length!==2||email.split('@')[1]!==s.domain)throw Error('Access denied. Sign in with an approved Google Workspace account.');
 const b=book_(),u=sheet_(b,'Users',USERS_HEADERS,false);
 const rows=u.getLastRow()>1?u.getRange(2,1,u.getLastRow()-1,USERS_HEADERS.length).getValues():[];
 const matches=rows.filter(r=>String(r[0]).trim().toLowerCase()===email);
 if(matches.length!==1)throw Error('Account not on the active roster. Contact your instructor.');
 const r=matches[0],role=String(r[2]).trim().toLowerCase(),active=r[4]===true||String(r[4]).trim().toLowerCase()==='true';
 if(!active||!['student','teacher'].includes(role)||!String(r[1]).trim()||(required&&role!==required))throw Error('Access denied for this account or role.');
 return {email:email,username:String(r[1]).trim(),course:String(r[3]||'').trim(),role:role,book:b};
}
function doGet(){
 try{auth_();return HtmlService.createHtmlOutputFromFile('Index').setTitle('VRCL · Student and teacher portal');}
 catch(e){return HtmlService.createHtmlOutput('<!doctype html><meta charset="utf-8"><h1>Access denied</h1><p>Sign in with your approved Google Workspace account. Ask your instructor to add your email to the active roster. If necessary, switch Google accounts.</p>').setTitle('VRCL · Access denied');}
}
function getProfile(){
 const u=auth_();return {username:u.username,email:u.email,course:u.course,role:u.role};
}
function submissions_(b){return sheet_(b,'Submissions',SUB_HEADERS,false)}
function evidence_(b){return sheet_(b,'SubmissionData',DATA_HEADERS,false)}
function rows_(s,headers){return s.getLastRow()>1?s.getRange(2,1,s.getLastRow()-1,headers.length).getValues():[]}
function iso_(v){return v instanceof Date?v.toISOString():String(v||'')}
function summaryRow_(r,student){
 return {id:String(r[0]),received:iso_(r[1]),username:String(r[3]),course:String(r[4]),lab_id:String(r[5]),lab:String(r[6]),status:String(r[7]),completed:Number(r[8]),firstCorrect:Number(r[9]),mastered:Number(r[10]),aiTotal:student||r[11]===''?null:Number(r[11]),finalTotal:r[12]===''?null:Number(r[12]),reviewer:student?'':String(r[13]||''),reviewed:iso_(r[14]),feedback:student&&r[7]==='Approved'?JSON.parse(r[17]||'{}'):null};
}
function mySubmissions(){
 const u=auth_('student');return rows_(submissions_(u.book),SUB_HEADERS).filter(r=>String(r[2]).toLowerCase()===u.email).reverse().map(r=>summaryRow_(r,true));
}
function teacherCanSee_(u,r){return !u.course||String(r[4]).trim()===u.course;}
function teacherSubmission_(u,id){const r=findSubmission_(u.book,id);if(!teacherCanSee_(u,r.data))throw Error('Access denied for this course.');return r;}
function listSubmissions(){
 const u=auth_('teacher');return rows_(submissions_(u.book),SUB_HEADERS).filter(r=>teacherCanSee_(u,r)).reverse().map(r=>summaryRow_(r,false));
}
function readSubmission_(text){
 if(typeof text!=='string'||text.length>1500000)throw Error('Submission exceeds the 1.5 million character limit.');
 let raw;try{raw=JSON.parse(text)}catch(e){throw Error('Invalid submission JSON.')}
 if(raw?.status!=='completed')throw Error('Download a completed submission from the lab (not a draft).');
 const sub=VRCL_ASSESSMENT.parseSubmission(raw),lab=VRCL_ASSESSMENT.LABS.find(l=>l.id===sub.lab_id);
 const formative=VRCL_ASSESSMENT.summarize(lab,sub.steps);
 if(formative.complete!==lab.steps.length)throw Error('All five checkpoints must be complete according to the server checks.');
 return {sub:sub,lab:lab,formative:formative};
}
function submitLab(text){
 const u=auth_('student'),v=readSubmission_(text);
 // Identity is taken exclusively from the authenticated roster, not the student-provided file.
 v.sub.student={name:u.username,course:u.course};
 const content=JSON.stringify(v.sub),encoded=Utilities.base64Encode(Utilities.newBlob(content,'application/json').getBytes());
 if(encoded.length>2500000)throw Error('Evidence too large. Reduce attached file sizes.');
 const lock=LockService.getScriptLock();lock.waitLock(10000);
 try{
  const sheet=submissions_(u.book),data=evidence_(u.book);
  const existing=rows_(sheet,SUB_HEADERS).filter(r=>String(r[2]).toLowerCase()===u.email);
  if(existing.some(r=>r[5]===v.lab.id&&r[7]==='Pending'))throw Error('A pending submission for this lab already exists. Ask the instructor to review it before resubmitting.');
  if(existing.filter(r=>Date.now()-new Date(r[1]).getTime()<86400000).length>=12)throw Error('Daily submission limit reached.');
  const id=Utilities.getUuid(),chunks=[];
  for(let i=0;i<encoded.length;i+=DATA_CHUNK)chunks.push([id,chunks.length,cell_(encoded.slice(i,i+DATA_CHUNK))]);
  data.getRange(data.getLastRow()+1,1,chunks.length,3).setValues(chunks);
  sheet.appendRow([id,new Date(),u.email,u.username,u.course,v.lab.id,v.lab.title,'Pending',v.formative.complete,v.formative.firstCorrect,v.formative.mastered,'','','','','','','',''].map(cell_));
  SpreadsheetApp.flush();return {id:id,lab:v.lab.title,status:'Pending'};
 }finally{lock.releaseLock();}
}
function findSubmission_(b,id){
 if(typeof id!=='string'||!/^[a-f0-9-]{36}$/i.test(id))throw Error('Invalid submission ID.');
 const sheet=submissions_(b),all=rows_(sheet,SUB_HEADERS),i=all.findIndex(r=>r[0]===id);
 if(i<0)throw Error('Submission not found.');
 return {sheet:sheet,row:i+2,data:all[i]};
}
function loadEvidence_(b,id){
 const chunks=rows_(evidence_(b),DATA_HEADERS).filter(r=>r[0]===id).sort((a,b)=>a[1]-b[1]);
 if(!chunks.length||chunks.some((r,i)=>Number(r[1])!==i))throw Error('Submission evidence is missing or damaged.');
 const text=Utilities.newBlob(Utilities.base64Decode(chunks.map(r=>r[2]).join(''))).getDataAsString('UTF-8');
 return VRCL_ASSESSMENT.parseSubmission(JSON.parse(text));
}
function openSubmission(id){
 const u=auth_('teacher'),r=teacherSubmission_(u,id),sub=loadEvidence_(u.book,id);
 const lab=VRCL_RUBRICS[sub.lab_id],packet=VRCL_ASSESSMENT.createGradingPacket(sub);
 return {summary:summaryRow_(r.data,false),rubric:lab,submission:sub,packet:JSON.stringify(packet,null,2),approved:r.data[7]==='Approved'?JSON.parse(r.data[17]||'{}'):null};
}
function requestAI(id,packetText){
 const u=auth_('teacher'),r=teacherSubmission_(u,id);
 if(r.data[7]!=='Pending')throw Error('This submission is already approved.');
 const packet=validatePacket_(packetText);
 if(packet.lab_id!==r.data[5])throw Error('Grading packet does not match this submission.');
 return suggestGrade_(packetText,id,u);
}
function approveSubmission(request){
 const u=auth_('teacher');
 if(!request||typeof request.id!=='string')throw Error('Invalid review request.');
 const lock=LockService.getScriptLock();lock.waitLock(10000);
 try{
  const r=teacherSubmission_(u,request.id);
  if(r.data[7]!=='Pending')throw Error('This submission has already been approved.');
  const lab=VRCL_RUBRICS[r.data[5]],s=settings_();
  let ai=null,model='',reviewId=Utilities.getUuid();
  if(request.serialized||request.signature){
   if(!s.key||typeof request.serialized!=='string'||request.serialized.length>40000||typeof request.signature!=='string'||signature_(request.serialized,s.key)!==request.signature)throw Error('Invalid AI suggestion. Generate again or use manual grading.');
   const d=JSON.parse(request.serialized);
   if(d.submission_id!==request.id||d.lab_id!==r.data[5]||d.teacher!==u.email)throw Error('AI suggestion belongs to a different review.');
   ai=validateGrade_(d.grade,lab);model=d.model;reviewId=d.id;
  }
  if(!Array.isArray(request.final)||request.final.length!==lab.steps.length)throw Error('Enter all checkpoint scores.');
  const final=lab.steps.map((t,i)=>{
   const f=request.final[i];if(!f||f.id!==t.id||typeof f.score!=='number'||!Number.isFinite(f.score)||f.score<0||f.score>20||!Number.isInteger(f.score*2))throw Error('Each score must be 0–20 in half-point increments.');
   return {id:t.id,score:f.score,feedback:safeText_(f.feedback,2000,false)};
  });
  const overall=safeText_(request.overall,4000,false),sum=a=>a.reduce((n,x)=>n+x.score,0);
  const aiJSON=ai?JSON.stringify(ai):'',finalJSON=JSON.stringify({checkpoints:final,overall:overall});
  if(aiJSON.length>45000||finalJSON.length>45000)throw Error('Feedback is too long for the spreadsheet. Shorten it.');
  const values=r.data.slice();values[7]='Approved';values[11]=ai?sum(ai.checkpoints):'';values[12]=sum(final);values[13]=u.email;values[14]=new Date();values[15]=model;values[16]=aiJSON;values[17]=finalJSON;values[18]=reviewId;
  r.sheet.getRange(r.row,1,1,SUB_HEADERS.length).setValues([values.map(cell_)]);
  SpreadsheetApp.flush();return {id:request.id,total:sum(final),status:'Approved'};
 }finally{lock.releaseLock();}
}
