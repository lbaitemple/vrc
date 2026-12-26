import {matchHardwareModel,validateDetection} from './hardware-models.js';
const isLocal=()=>location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname);
export const PENDING_REPORT_KEY='vrcl-pending-robot-identification-v1';
export function mountHardwarePanel(host,onApply){
 host.innerHTML=`<div class="hardware-top"><div><h2>Detect the robot</h2><p class="minor">Read the model using Epson RC+ on the laboratory Windows PC. Identification does not enable motors or transfer a program.</p></div><span class="hw-badge" data-hw="badge">Not checked</span></div>
 <div class="hw-info" data-hw="status" role="status">Checking for local bridge…</div>
 <div class="hw-controls"><label>USB connection profile<select data-hw="connection"><option value="-1">Automatically choose if unique</option></select></label><label>Robot number<input data-hw="robot" type="number" min="1" max="64" value="1"></label><button data-hw="refresh">Check bridge</button></div>
 <label class="hw-ack"><input type="checkbox" data-hw="ack"> Instructor has approved this idle dedicated controller; no robot task or other controller session is active.</label>
 <div class="controls hw-buttons"><button class="primary" data-hw="detect" disabled>Detect robot (read only)</button><button data-hw="import">Import identification report</button><input type="file" data-hw="file" accept=".json,application/json" hidden><button data-hw="export" disabled>Export identification report</button></div>
 <div class="hw-result" data-hw="result" hidden><div class="hw-label" data-hw="resultLabel"></div><h3 data-hw="model"></h3><div class="hw-data" data-hw="fields"></div><div class="hw-info" data-hw="match"></div><button class="primary" data-hw="apply" disabled>Apply teaching profile</button></div>
 <p class="minor">For a real USB connection, start the local bridge on the Windows lab PC, then use its local site. GitHub Pages remains simulation-only; it can import an identification report without USB access. <a href="hardware.html">Setup and troubleshooting</a>.</p>`;
 const $=n=>host.querySelector('[data-hw="'+n+'"]');
 let bridge=null,report=null,origin='',busy=false,match=null;
 const badge=(text,kind='')=>{$('badge').textContent=text;$('badge').className='hw-badge '+kind};
 const status=(text,error=false)=>{$('status').textContent=text;$('status').classList.toggle('hw-error',error)};
 function updateButtons(){$('detect').disabled=busy||!bridge?.ready||!$('ack').checked;$('refresh').disabled=busy;$('import').disabled=busy;$('connection').disabled=busy;$('robot').disabled=busy;$('ack').disabled=busy;$('export').disabled=!report||busy;$('apply').disabled=!match||busy||!onApply;}
 function clearReport(){report=null;match=null;origin='';$('result').hidden=true;updateButtons();}
 function showReport(data,from){report=validateDetection(data);origin=from;match=matchHardwareModel(report.robot.model,report.robot.type);
   const demo=report.source==='demo',imported=from!=='local';$('result').hidden=false;$('resultLabel').textContent=demo?'DEMO — NO HARDWARE':imported?'IMPORTED SNAPSHOT — NOT A LIVE CONNECTION':'USB IDENTIFICATION SNAPSHOT';
   $('model').textContent=report.robot.model;
   const fields=[['Robot type',report.robot.type],['Robot number',report.robot.number],['USB profile',report.connection.name||report.connection.number],['API version',report.api_version||'Not reported'],['Robot name',report.robot.name||'Not reported'],['Serial',report.robot.serial||'Not reported'],['Read at',new Date(report.observed_at).toLocaleString()]];
   $('fields').replaceChildren();
   for(const [k,v] of fields){const d=document.createElement('div'),l=document.createElement('small'),b=document.createElement('strong');l.textContent=k;b.textContent=String(v);d.append(l,b);$('fields').append(d)}
   $('match').textContent=match?'Teaching profile: '+match.label+' · Catalog reach '+match.reach+' mm; catalog maximum payload '+match.payload+' kg. Link geometry, limits, tooling and calibration are still unverified.': 'Model identified, but no matching teaching profile is implemented. Keep your current simulation profile; do not substitute another robot automatically.';
   $('match').classList.toggle('hw-error',!match);
   $('apply').textContent=demo?'Apply DEMO teaching profile':'Apply teaching profile';
   badge(demo?'Demo':imported?'Imported report':'Identified · snapshot',demo?'demo':imported?'':'ok');
   status((demo?'':imported?'Imported report (not independently verified). ':'Model read through the configured USB profile. API session is one-shot, not a persistent connection. ')+(report.cleanup_warning||report.message||''),!!report.cleanup_warning);
   updateButtons();
 }
 async function check(){
  if(busy)return;bridge=null;updateButtons();if(!report)badge('Checking');
  if(!isLocal()){status('Hosted website: automatic USB detection requires the local Windows bridge. Import an exported report here.');if(!report)badge('Offline');return;}
  try{
   const r=await fetch('/api/epson/status',{cache:'no-store',signal:AbortSignal.timeout(4000)});if(!r.ok)throw Error('No bridge');
   const data=await r.json();if(data.format!=='vrcl-bridge-status-v1')throw Error('No bridge');bridge=data;
   if(!report){badge(data.mode==='demo'?'Demo bridge':data.ready?'Bridge ready':'Bridge unavailable',data.mode==='demo'?'demo':data.ready?'ok':'');status(data.message||'Bridge available.',!data.ready);}
  }catch(e){if(!report){badge('Offline');status('Local bridge not detected. Start bridge/serve.py on the Windows lab PC, or use the demo mode.');}}
  finally{updateButtons();}
 }
 $('ack').onchange=updateButtons;
 $('refresh').onclick=check;
 $('detect').onclick=async()=>{
  if(!bridge?.ready||busy||!$('ack').checked)return;
  const connection=Number($('connection').value), robot=Number($('robot').value);
  if(!Number.isInteger(robot)||robot<1||robot>64){status('Robot number must be 1–64.',true);return}
  clearReport();busy=true;updateButtons();badge('Identifying…');status('Reading the selected USB profile through the local bridge. No motion or project transfer is requested.');
  try{
   const res=await fetch('/api/epson/detect',{method:'POST',headers:{'Content-Type':'application/json','X-VRCL-Request':'identify'},body:JSON.stringify({connection,robot,acknowledged:true}),signal:AbortSignal.timeout(100000)});
   const data=await res.json();if(!res.ok)throw Error(data.message||'Identification request failed');
   if(Array.isArray(data.connections)){
    const sel=$('connection');sel.replaceChildren(new Option('Automatically choose if unique','-1'));
    for(const c of data.connections){if(Number.isInteger(c.number)&&c.number>=0&&c.number<=64&&c.type==='USB')sel.add(new Option(c.number+' · '+c.name,String(c.number)));}
    sel.value=data.connection?String(data.connection.number):String(connection);if(!sel.value)sel.value='-1';
   }
   if(data.status==='identified'){
    if(data.source!==bridge.mode)throw Error('Bridge and report modes disagree.');
    showReport(data,'local');
   }else{badge(data.status==='choose-connection'?'Choose USB profile':'Not identified');status(data.message||'No robot identified.',data.status!=='choose-connection');}
  }catch(e){clearReport();badge('Not identified');status('Identification failed: '+e.message,true);}
  finally{busy=false;$('ack').checked=false;updateButtons();}
 };
 $('import').onclick=()=>$('file').click();
 $('file').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;clearReport();if(f.size>100000)throw Error('Report file is too large.');showReport(JSON.parse(await f.text()),'imported');}catch(err){badge('Invalid report');status(err.message,true);}finally{e.target.value='';updateButtons();}};
 $('export').onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='vrcl-epson-identification.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)};
 $('apply').onclick=()=>{if(!report||!match||!onApply)return;try{onApply(report,match,origin);status('Teaching profile selected. All existing points and tooling require independent verification. No machine configuration was changed.');}catch(e){status(e.message,true);}};
 check();
 return {showReport,check};
}
