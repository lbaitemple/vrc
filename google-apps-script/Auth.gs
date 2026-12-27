// Cross-domain authentication: lookup private roster, email a single-use code, issue a short-lived session.
// Only requestLoginCode, verifyLoginCode and signOut are public auth RPCs.
const AUTH_CODE_MS=10*60*1000, AUTH_SESSION_MS=4*60*60*1000;
const AUTH_COOLDOWN_MS=60*1000, AUTH_HOURLY_PER_EMAIL=5, AUTH_HOURLY_GLOBAL=120, AUTH_MAX_ATTEMPTS=5;
const AUTH_C_PREFIX='VRCL_AUTH_C_', AUTH_S_PREFIX='VRCL_AUTH_S_';
const AUTH_TOKEN_RE=/^[A-Za-z0-9_-]{43}\.[A-Za-z0-9_-]{43}$/;
function authSecret_(){
 const v=PropertiesService.getScriptProperties().getProperty('AUTH_SECRET')||'';
 if(!/^[a-fA-F0-9]{64}$/.test(v))throw Error('Login system is not configured. Contact your instructor.');
 return v;
}
function authEmail_(value){
 if(typeof value!=='string'||value.length>254)return '';
 const email=value.trim().toLowerCase();
 return /^[a-z0-9][a-z0-9._%+\-]*@[a-z0-9][a-z0-9.\-]*\.[a-z]{2,63}$/.test(email)?email:'';
}
function authDigest_(key,value){
 return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(value,key)).replace(/=+$/,'');
}
function authNonce_(key,label){
 return authDigest_(key,label+'|'+Utilities.getUuid()+'|'+Utilities.getUuid()+'|'+Date.now());
}
function authEqual_(a,b){
 if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;
 let difference=0;for(let i=0;i<a.length;i++)difference|=a.charCodeAt(i)^b.charCodeAt(i);
 return difference===0;
}
function authCode_(key,challenge){
 const bytes=Utilities.computeHmacSha256Signature('code|'+challenge,key);
 let n=0;for(let i=0;i<6;i++)n=n*256+(bytes[i]&255);
 return String(n%100000000).padStart(8,'0');
}
function authRecord_(properties,name){
 const text=properties.getProperty(name);if(!text)return null;
 try{return JSON.parse(text)}catch(e){return null;}
}
function authHousekeeping_(p,now){
 const last=Number(p.getProperty('VRCL_AUTH_CLEANED_AT')||0);
 if(now-last<600000)return;
 const all=p.getProperties();
 for(const name of Object.keys(all)){
  if(!name.startsWith(AUTH_C_PREFIX)&&!name.startsWith(AUTH_S_PREFIX))continue;
  let r;try{r=JSON.parse(all[name]);}catch(e){r=null;}
  if(!r||(name.startsWith(AUTH_S_PREFIX)?!(r.expires>now):!(r.keepUntil>now)))p.deleteProperty(name);
 }
 p.setProperty('VRCL_AUTH_CLEANED_AT',String(now));
}
function requestLoginCode(rawEmail){
 const key=authSecret_(),email=authEmail_(rawEmail),challenge=authNonce_(key,'challenge');
 // Same-shaped reply for unknown, inactive, throttled accounts; do not expose roster membership.
 const reply={challenge:challenge,message:'If this email is on the active roster and sending is available, a code will arrive shortly. Check spam or contact your instructor.'};
 if(!email)return reply;
 const p=PropertiesService.getScriptProperties(),now=Date.now(),lock=LockService.getScriptLock();
 let send=false,code='';
 lock.waitLock(10000);
 try{
  authHousekeeping_(p,now);
  let user;try{user=rosterUser_(email);}catch(e){return reply;}
  if(!user)return reply;
  const handle=authDigest_(key,'email|'+email),name=AUTH_C_PREFIX+handle;
  const old=authRecord_(p,name),hour=Math.floor(now/3600000);
  const count=old&&old.hour===hour?old.count:0;
  const global=authRecord_(p,'VRCL_AUTH_SEND_WINDOW'),globalCount=global&&global.hour===hour?global.count:0;
  if((old&&now-old.sentAt<AUTH_COOLDOWN_MS)||count>=AUTH_HOURLY_PER_EMAIL||globalCount>=AUTH_HOURLY_GLOBAL)return reply;
  if(MailApp.getRemainingDailyQuota()<1)return reply;
  code=authCode_(key,challenge);
  p.setProperty(name,JSON.stringify({challenge:challenge,hash:authDigest_(key,'verify|'+handle+'|'+challenge+'|'+code),expires:now+AUTH_CODE_MS,keepUntil:now+2*3600000,sentAt:now,hour:hour,count:count+1,attempts:0,used:false}));
  p.setProperty('VRCL_AUTH_SEND_WINDOW',JSON.stringify({hour:hour,count:globalCount+1}));
  send=true;
 }finally{lock.releaseLock();}
 if(send){
  try{MailApp.sendEmail({to:email,subject:'VRCL sign-in verification code',body:'Your Virtual Robotic Cell Laboratory sign-in code is: '+code+'\n\nThis code expires in 10 minutes and can be used only once. Enter it only in the lab portal you opened. Never share the code. If you did not request it, ignore this message.',name:'Virtual Robotic Cell Laboratory'});}
  catch(e){/* No roster membership, delivery errors, or codes in public response. */ console.warn('VRCL: login email could not be sent. Check MailApp authorization and quotas.');}
 }
 return reply;
}
function verifyLoginCode(rawEmail,challenge,code){
 const key=authSecret_(),email=authEmail_(rawEmail);
 const invalid=()=>Error('Code invalid, expired, or already used. Check the latest email or request a new code after 60 seconds.');
 if(!email||typeof challenge!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(challenge)||typeof code!=='string'||!/^\d{8}$/.test(code))throw invalid();
 const p=PropertiesService.getScriptProperties(),handle=authDigest_(key,'email|'+email),name=AUTH_C_PREFIX+handle;
 const lock=LockService.getScriptLock();lock.waitLock(10000);
 try{
  const now=Date.now(),r=authRecord_(p,name);
  if(!r||r.used||r.expires<=now||r.attempts>=AUTH_MAX_ATTEMPTS||!authEqual_(r.challenge,challenge))throw invalid();
  r.attempts++;
  const matched=authEqual_(r.hash,authDigest_(key,'verify|'+handle+'|'+challenge+'|'+code));
  if(matched){r.used=true;r.hash='';}
  p.setProperty(name,JSON.stringify(r));
  if(!matched)throw invalid();
  // Recheck active status and role after successful email verification.
  let u;try{u=rosterUser_(email);}catch(e){throw invalid();}
  const token=handle+'.'+authNonce_(key,'session');
  p.setProperty(AUTH_S_PREFIX+handle,JSON.stringify({email:email,hash:authDigest_(key,'token|'+token),expires:now+AUTH_SESSION_MS}));
  return {token:token,expiresAt:now+AUTH_SESSION_MS,profile:{username:u.username,email:u.email,role:u.role,course:u.course}};
 }finally{lock.releaseLock();}
}
function sessionEmail_(token){
 if(typeof token!=='string'||!AUTH_TOKEN_RE.test(token))throw Error('AUTH_REQUIRED: Session expired or invalid. Sign in again.');
 const key=authSecret_(),handle=token.split('.')[0],p=PropertiesService.getScriptProperties(),r=authRecord_(p,AUTH_S_PREFIX+handle);
 if(!r||!(r.expires>Date.now())||!authEqual_(r.hash,authDigest_(key,'token|'+token))||!authEqual_(handle,authDigest_(key,'email|'+r.email)))throw Error('AUTH_REQUIRED: Session expired or invalid. Sign in again.');
 return r.email;
}
function signOut(token){
 if(typeof token!=='string'||!AUTH_TOKEN_RE.test(token))return {ok:true};
 const key=authSecret_(),p=PropertiesService.getScriptProperties(),name=AUTH_S_PREFIX+token.split('.')[0],lock=LockService.getScriptLock();
 lock.waitLock(10000);
 try{const r=authRecord_(p,name);if(r&&authEqual_(r.hash,authDigest_(key,'token|'+token)))p.deleteProperty(name);}finally{lock.releaseLock();}
 return {ok:true};
}
