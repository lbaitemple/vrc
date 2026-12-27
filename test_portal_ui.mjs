// Lightweight DOM/RPC simulation for the Apps Script HTML login flow; not a rendered browser test.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync('google-apps-script/Index.html','utf8');
const script=html.match(/<script>([\s\S]+)<\/script>/)[1];
class Element {
 constructor(){this.hidden=false;this.disabled=false;this.value='';this.textContent='';this.children=[];this.files=[];this.dataset={};}
 replaceChildren(...arr){this.children=arr;}
 append(...arr){this.children.push(...arr);}
 focus(){}
}
const dom=new Map(),calls=[];
for(const m of html.matchAll(/id="([^"]+)"/g))dom.set(m[1],new Element());
const $=id=>{assert.ok(dom.has(id),'Missing element '+id);return dom.get(id)};
let role='teacher',errorOnList=false;
const rpc=new Proxy({},{
 get(_,prop){
  assert.equal(prop,'withSuccessHandler');
  return success=>({withFailureHandler:failure=>new Proxy({},{
   get(_,name){return (...args)=>{
    calls.push({name,args});
    if(name==='requestLoginCode')success({challenge:'mock-challenge',message:'Check your email'});
    else if(name==='verifyLoginCode')success({token:'mock-session',expiresAt:Date.now()+14400000,profile:{role,email:'user@example.edu',username:'user',course:'ECE'}});
    else if(name==='listSubmissions'||name==='mySubmissions'){assert.equal(args[0],'mock-session');if(errorOnList)failure({message:'AUTH_REQUIRED: Session expired'});else success([]);}
    else if(name==='signOut'){assert.equal(args[0],'mock-session');success({ok:true});}
    else throw Error('Unexpected RPC '+name);
   }}
  })});
 }
});
const ctx=vm.createContext({document:{getElementById:$,createElement:()=>new Element(),querySelectorAll:()=>[]},google:{script:{run:rpc}},window:{confirm:()=>true},setTimeout:()=>1,clearTimeout(){},setInterval:()=>2,clearInterval(){},console});
vm.runInContext(script,ctx);
assert.equal($('loginView').hidden,false);assert.equal($('teacherView').hidden,true);assert.equal($('studentView').hidden,true);assert.equal(calls.length,0);
function login(){
 $('loginEmail').value='user@example.edu';$('emailForm').onsubmit({preventDefault(){}});
 assert.equal($('verifyView').hidden,false);assert.equal($('resendCode').disabled,true);assert.equal(calls.at(-1).name,'requestLoginCode');
 $('loginCode').value='12345678';$('codeForm').onsubmit({preventDefault(){}});
 assert.equal(calls.at(-2).name,'verifyLoginCode');assert.deepEqual(calls.at(-2).args,['user@example.edu','mock-challenge','12345678']);
}
login();assert.equal($('teacherView').hidden,false);assert.equal($('loginView').hidden,true);assert.equal(calls.at(-1).name,'listSubmissions');assert.equal($('identity').textContent.includes('teacher'),true);
$('signOutBtn').onclick();assert.equal($('loginView').hidden,false);assert.equal($('teacherView').hidden,true);assert.equal($('identity').textContent.includes('user@example.edu'),false);
role='student';login();assert.equal($('studentView').hidden,false);assert.equal(calls.at(-1).name,'mySubmissions');assert.equal($('teacherView').hidden,true);
errorOnList=true;$('refreshBtn').onclick();assert.equal($('loginView').hidden,false);assert.equal($('studentView').hidden,true);assert.ok($('loginStatus').textContent.includes('session ended'));
console.log('Portal UI logic passed: login form, challenge, role routing, token propagation, sign-out, expired-session clearing (simulated DOM/RPC).');
