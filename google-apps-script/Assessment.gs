// Generated from the VRCL assessment modules; do not edit manually.
const VRCL_ASSESSMENT=(()=>{
const hardware_models_js=(()=>{
// Documented arm-length categories; geometry remains generic teaching approximation.
const HARDWARE_PROFILES={
 gx4_250:{label:'GX4-250 inspired (250 mm)',reach:250,payload:4,stem:'GX4-A251'},
 gx4_300:{label:'GX4-300 inspired (300 mm)',reach:300,payload:4,stem:'GX4-A301'},
 gx4:{label:'GX4-350 inspired (350 mm)',reach:350,payload:4,stem:'GX4-A351'},
 gx8_450:{label:'GX8-450 inspired (450 mm)',reach:450,payload:8,stem:'GX8-A452'},
 gx8_550:{label:'GX8-550 inspired (550 mm)',reach:550,payload:8,stem:'GX8-A552'},
 gx8:{label:'GX8-650 inspired (650 mm)',reach:650,payload:8,stem:'GX8-A652'},
 t3:{label:'T3-B inspired (400 mm)',reach:400,payload:3,stem:'T3-B401'},
 t6:{label:'T6-B inspired (600 mm)',reach:600,payload:6,stem:'T6-B602'},
 ls3:{label:'LS3-B inspired (400 mm)',reach:400,payload:3,stem:'LS3-B401'},
 ls6_500:{label:'LS6-B-500 inspired (500 mm)',reach:500,payload:6,stem:'LS6-B502'},
 ls6_600:{label:'LS6-B-600 inspired (600 mm)',reach:600,payload:6,stem:'LS6-B602'},
 ls6_700:{label:'LS6-B-700 inspired (700 mm)',reach:700,payload:6,stem:'LS6-B702'}
};
const norm=s=>String(s??'').toUpperCase().replace(/[\s-]/g,'');
function matchHardwareModel(model,type){
 if(norm(type)!=='SCARA')return null;
 const m=norm(model).replace(/^R(?=GX|LS|T[36]B)/,'');
 for(const [id,p] of Object.entries(HARDWARE_PROFILES)){
  const stem=norm(p.stem),suffix=m.slice(stem.length);
  // Accept documented model stems plus a letter-starting option suffix.
  if(m.startsWith(stem)&&(!suffix||/^[A-Z][A-Z0-9]{0,19}$/.test(suffix)))return {id,...p};
 }
 return null;
}
function validateDetection(r){
 if(!r||r.format!=='vrcl-epson-identification-v1'||r.status!=='identified'||!['rcplus','demo'].includes(r.source)||String(r.connection?.type).toUpperCase()!=='USB'||typeof r.robot?.model!=='string'||!r.robot.model.trim()||r.robot.model.length>200||typeof r.robot.type!=='string'||r.robot.type.length>80||!Number.isInteger(r.robot.number)||r.robot.number<1||r.robot.number>64||typeof r.observed_at!=='string'||!Number.isFinite(Date.parse(r.observed_at)))throw Error('Not a valid USB identification report. Virtual connections and unidentified models cannot be used.');
 return r;
}

return {HARDWARE_PROFILES};
})();
const cell_model_js=(()=>{
// Metric conceptual scene. Dimensions are teaching assumptions, not Epson specifications.
const CATALOG = {
 robot:{label:'SCARA teaching robot',dims:[.26,.26,.44],color:[.92,.92,.94,1],kind:'robot'},
 table:{label:'Work table',dims:[1.4,.85,.75],color:[.34,.39,.46,1]},
 conveyor:{label:'Conveyor',dims:[1.0,.32,.78],color:[.15,.48,.50,1]},
 tray:{label:'Part tray',dims:[.30,.24,.055],color:[.25,.52,.67,1]},
 fixture:{label:'Fixture',dims:[.24,.18,.055],color:[.29,.59,.49,1]},
 camera:{label:'Camera station',dims:[.22,.22,.65],color:[.19,.27,.40,1]},
 sensor:{label:'Photoelectric sensor',dims:[.07,.09,.07],color:[.95,.63,.16,1]},
 plc:{label:'Control cabinet',dims:[.36,.28,.70],color:[.55,.57,.62,1]},
 guard:{label:'Guard panel',dims:[1.0,.035,1.55],color:[.72,.81,.86,.48]},
 part:{label:'Free test part',dims:[.075,.075,.045],color:[.90,.36,.13,1],kind:'part'}
};
const EXAMPLE = [
 {id:'table1',type:'table',name:'Robot workbench',x:0,y:0,z:0,yaw:0,w:1.40,d:.85,h:.75},
 {id:'robot1',type:'robot',name:'SCARA teaching robot',x:-.36,y:0,z:.75,yaw:0,w:.26,d:.26,h:.44},
 {id:'tray1',type:'tray',name:'Input tray',x:.26,y:-.24,z:.75,yaw:0,w:.30,d:.24,h:.055},
 {id:'fixture1',type:'fixture',name:'Output fixture',x:.30,y:.23,z:.75,yaw:0,w:.24,d:.18,h:.055},
 {id:'part1',type:'part',name:'Free test part',x:.25,y:-.24,z:.82,yaw:0,w:.075,d:.075,h:.045},
 {id:'conv1',type:'conveyor',name:'Infeed conveyor',x:-.12,y:-.72,z:0,yaw:0,w:1.0,d:.32,h:.78},
 {id:'camera1',type:'camera',name:'Inspection station',x:.54,y:.02,z:.75,yaw:0,w:.22,d:.22,h:.65},
 {id:'cab1',type:'plc',name:'Control cabinet',x:-1.04,y:.05,z:0,yaw:0,w:.36,d:.28,h:.70},
 {id:'guard1',type:'guard',name:'Illustrative rear guard',x:0,y:.78,z:0,yaw:0,w:1.8,d:.035,h:1.55}
];
const L1=.35,L2=.30, ARM_Z=.40;
const JOINTS=[{name:'J1 shoulder',min:-150,max:150,init:0},{name:'J2 elbow',min:-150,max:150,init:30},{name:'J3 down (mm)',min:0,max:150,init:0},{name:'J4 wrist',min:-180,max:180,init:0}];
function newItem(type,id){let a=CATALOG[type]; if(!a)throw Error('Unknown component');return {id,type,name:a.label,x:0,y:0,z:0,yaw:0,w:a.dims[0],d:a.dims[1],h:a.dims[2]}}
const num = x => Number(x).toFixed(6);
const xmlsafe=s=>String(s).replace(/[^a-zA-Z0-9_]/g,'_');
function validateScene(items){
 if(!Array.isArray(items)||items.length>80) throw Error('Layout must contain at most 80 components.');
 let ids=new Set();
 for(let o of items){
 if(!CATALOG[o.type]||typeof o.id!=='string'||!/^\w{1,40}$/.test(o.id)||ids.has(o.id)) throw Error('Invalid or duplicate component ID.');
 ids.add(o.id);
 if(typeof o.name!=='string'||o.name.length>100)throw Error('Invalid component name.');
 for(let k of ['x','y','z','yaw','w','d','h'])if(typeof o[k]!=='number'||!Number.isFinite(o[k]))throw Error('Numeric placement required.');
 if(Math.abs(o.x)>5||Math.abs(o.y)>5||o.z<0||o.z>3||Math.abs(o.yaw)>360||[o.w,o.d,o.h].some(v=>v<.015||v>5))throw Error('Placement is outside teaching limits. XY ±5 m, Z 0–3 m, dimensions 0.015–5 m, yaw ±360°.');
 if(o.type==='robot'&&[o.w,o.d,o.h].some((v,i)=>Math.abs(v-CATALOG.robot.dims[i])>.00001))throw Error('Robot envelope is fixed for this model.');
 }
 if(items.filter(o=>o.type==='robot').length>1)throw Error('This lab supports one teaching robot.');
 return items;
}
function makeXML(items){
 validateScene(items); let bodies=[],acts=[];
 const pos=(...p)=>p.map(num).join(' '),rgba=(...a)=>a.join(' ');
 for(let o of items){
  let id=xmlsafe(o.id), col=CATALOG[o.type].color.join(' '), w=o.w,d=o.d,h=o.h;
  let box=(s,x,y,z,a,b,c,color=col,extra='')=>'<geom name="'+id+'__'+s+'" type="box" pos="'+pos(x,y,z)+'" size="'+pos(a/2,b/2,c/2)+'" rgba="'+color+'" '+extra+'/>';
  let cyl=(s,x,y,z,r,len,color=col,extra='')=>'<geom name="'+id+'__'+s+'" type="cylinder" pos="'+pos(x,y,z)+'" size="'+pos(r,len/2)+'" rgba="'+color+'" '+extra+'/>';
  const head='<body name="'+id+'" pos="'+pos(o.x,o.y,o.z)+'" euler="0 0 '+num(o.yaw)+'">';
  if(o.type==='robot'){
   bodies.push(head+box('base',0,0,.045,.26,.26,.09,'0.20 0.23 0.30 1')+cyl('column',0,0,.21,.075,.25)+
    '<body name="'+id+'__link1" pos="0 0 '+ARM_Z+'"><joint name="j1" type="hinge" axis="0 0 1" range="-150 150" damping="2"/>'+
    cyl('shoulder',0,0,0,.082,.11)+box('arm1',L1/2,0,0,L1,.105,.075)+
    '<body name="'+id+'__link2" pos="'+L1+' 0 0"><joint name="j2" type="hinge" axis="0 0 1" range="-150 150" damping="1"/>'+
    cyl('elbow',0,0,0,.062,.11,'0.75 0.14 0.25 1')+box('arm2',L2/2,0,0,L2,.08,.06)+
    '<body name="'+id+'__slide" pos="'+L2+' 0 -.055"><joint name="j3" type="slide" axis="0 0 -1" range="0 .15" damping="10"/>'+
    cyl('quill',0,0,-.075,.025,.16,'0.62 0.66 0.72 1')+
    '<body name="'+id+'__wrist" pos="0 0 -.16"><joint name="j4" type="hinge" axis="0 0 1" range="-180 180" damping="1"/>'+
    box('tool',0,0,-.018,.07,.065,.036,'0.18 0.21 0.25 1')+box('jawL',0,-.032,-.055,.025,.012,.055,'0.27 0.30 0.34 1')+box('jawR',0,.032,-.055,.025,.012,.055,'0.27 0.30 0.34 1')+
    '<site name="tcp" pos="0 0 -.085" size=".009" rgba="0 1 0 1"/></body></body></body></body></body>');
   acts.push('<position name="a1" joint="j1" kp="35" kv="4" ctrlrange="-2.617994 2.617994" forcerange="-40 40"/><position name="a2" joint="j2" kp="25" kv="3" ctrlrange="-2.617994 2.617994" forcerange="-30 30"/><position name="a3" joint="j3" kp="500" kv="35" ctrlrange="0 .15" forcerange="-100 100"/><position name="a4" joint="j4" kp="12" kv="1" ctrlrange="-3.141593 3.141593" forcerange="-12 12"/>');
  }else if(o.type==='part'){
   // Free body position is its center; layout z is its bottom.
   bodies.push('<body name="'+id+'" pos="'+pos(o.x,o.y,o.z+h/2)+'" euler="0 0 '+num(o.yaw)+'"><freejoint/>'+box('part',0,0,0,w,d,h,col,'mass=".10"')+'</body>');
  }else if(o.type==='table'||o.type==='conveyor'){
   let thick=Math.min(.06,h*.20), leg=Math.min(.065,w*.15,d*.20), s=box('top',0,0,h-thick/2,w,d,thick,o.type==='conveyor'?'0.15 0.19 0.23 1':col);
   for(let a of [-1,1])for(let b of [-1,1])s+=box('leg'+(a+1)+(b+1),a*(w-leg)/2,b*(d-leg)/2,(h-thick)/2,leg,leg,h-thick,'0.34 0.40 0.46 1');
   if(o.type==='conveyor'){s+=box('railL',0,-d/2+.01,h-.035,w,.02,.07,col)+box('railR',0,d/2-.01,h-.035,w,.02,.07,col)}
   bodies.push(head+s+'</body>');
  }else if(o.type==='camera'){
   let r=Math.min(.035,w/4,d/4); bodies.push(head+box('foot',0,0,.015,w,d,.03)+cyl('post',0,0,h/2,r,h)+box('head',0,-d*.22,h-.05,w*.72,d*.65,.10,'0.13 0.17 0.23 1')+'</body>');
  }else if(o.type==='tray'){
   let base=Math.min(.012,h*.4),t=Math.min(.015,d*.13,w*.13);
   bodies.push(head+box('base',0,0,base/2,w,d,base)+box('wall1',0,(d-t)/2,h/2,w,t,h)+box('wall2',0,-(d-t)/2,h/2,w,t,h)+box('wall3',(w-t)/2,0,h/2,t,d-2*t,h)+box('wall4',-(w-t)/2,0,h/2,t,d-2*t,h)+'</body>');
  }else bodies.push(head+box('main',0,0,h/2,w,d,h)+'</body>');
 }
 return '<?xml version="1.0"?>\n<mujoco model="VRCL teaching cell"><compiler angle="degree"/><option timestep="0.002" integrator="implicitfast" gravity="0 0 -9.81"/><default><geom friction="0.8 0.05 0.01" density="500" condim="3"/></default><visual><global offwidth="1280" offheight="720"/></visual><worldbody><light pos="0 -2 4" dir="0 1 -2"/><geom name="floor" type="plane" size="6 6 .1" rgba=".75 .78 .82 1"/>'+bodies.join('\n')+'</worldbody>'+(acts.length?'<actuator>'+acts.join('\n')+'</actuator>':'')+'</mujoco>';
}

return {EXAMPLE,validateScene};
})();
const robot_core_js=(()=>{
const {EXAMPLE,validateScene}=cell_model_js;
const {HARDWARE_PROFILES}=hardware_models_js;
const PROFILES={generic:{label:'650 mm teaching SCARA',reach:650,payload:null},...HARDWARE_PROFILES};
const rad=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=v=>((v+180)%360+360)%360-180;
const LIMITS=[[-150,150],[-150,150],[0,200],[-180,180]];
const INITIAL=[-35,75,20,-40];
const copy=o=>JSON.parse(JSON.stringify(o));
function defaultLayout(){return copy(EXAMPLE).map(o=>o.id==='tray1'?{...o,x:.10,y:-.20}:o.id==='fixture1'?{...o,x:.12,y:.20}:o.id==='part1'?{...o,x:.10,y:-.20,z:.81}:o)}
function geom(profile='generic',tool=0){const p=PROFILES[profile];if(!p)throw Error('Unknown teaching profile');if(!Number.isFinite(tool)||tool<0||tool>100)throw Error('Tool extension must be 0–100 mm');return {l1:p.reach*7/13,l2:p.reach*6/13,upper:300-tool,tool};}
function jointOK(q){return Array.isArray(q)&&q.length===4&&q.every((v,i)=>Number.isFinite(v)&&v>=LIMITS[i][0]-1e-7&&v<=LIMITS[i][1]+1e-7)}
function fk(q,g){let a=q[0]*rad,b=(q[0]+q[1])*rad;return [g.l1*Math.cos(a)+g.l2*Math.cos(b),g.l1*Math.sin(a)+g.l2*Math.sin(b),g.upper-q[2],wrap(q[0]+q[1]+q[3])]}
function ik(p,g,near=INITIAL,elbow='auto'){if(!Array.isArray(p)||p.length!==4||!p.every(Number.isFinite))throw Error('Invalid Cartesian pose');let [x,y,z,u]=p,c=(x*x+y*y-g.l1*g.l1-g.l2*g.l2)/(2*g.l1*g.l2);if(c<-1-1e-8||c>1+1e-8)throw Error('XY outside geometric reach');let solutions=[];for(let sign of [1,-1]){if(elbow==='up'&&sign<0||elbow==='down'&&sign>0)continue;let b=sign*Math.acos(clamp(c,-1,1)),a=Math.atan2(y,x)-Math.atan2(g.l2*Math.sin(b),g.l1+g.l2*Math.cos(b));let q=[wrap(a/rad),b/rad,g.upper-z,wrap(u-a/rad-b/rad)];if(jointOK(q))solutions.push(q.map((v,i)=>clamp(v,...LIMITS[i])))}if(!solutions.length)throw Error('Pose violates teaching joint or Z limits');return solutions.sort((a,b)=>a.reduce((s,v,i)=>s+(v-near[i])**2,0)-b.reduce((s,v,i)=>s+(v-near[i])**2,0))[0]}
function world(p,base){let a=base.yaw*rad;return [base.x+(p[0]*Math.cos(a)-p[1]*Math.sin(a))/1000,base.y+(p[0]*Math.sin(a)+p[1]*Math.cos(a))/1000,base.z+p[2]/1000,wrap(base.yaw+p[3])]}
function local(p,base){let a=base.yaw*rad,x=(p[0]-base.x)*1000,y=(p[1]-base.y)*1000;return [x*Math.cos(a)+y*Math.sin(a),-x*Math.sin(a)+y*Math.cos(a),(p[2]-base.z)*1000,wrap(p[3]-base.yaw)]}
function baseOf(items){let b=items.find(o=>o.type==='robot');if(!b)throw Error('Add a teaching robot to the layout');return b}
function defaultPoints(){return {P0:{name:'Park',pose:[350,0,260,0]},P1:{name:'Pick approach',pose:[460,-200,250,0]},P2:{name:'Pick',pose:[460,-200,105,0]},P3:{name:'Place approach',pose:[480,200,250,0]},P4:{name:'Place',pose:[480,200,100,0]}}}
const SAMPLE=`' VRCL virtual-only exercise — reteach and verify every point in Epson RC+
Function main
  Motor On
  Power Low
  Speed 25
  Accel 25, 25
  SpeedS 200
  AccelS 500, 500
  Go P0
  Wait Sw(1) = On
  Go P1
  Move P2
  On 1
  Wait 0.2
  Jump P3
  Move P4
  Off 1
  Move P3
  Go P0
  Print "Cycle complete"
  Motor Off
Fend`;
const IO_SAMPLE=`' Test the virtual input/output sequence
Function main
  Wait Sw(1) = On
  If Sw(2) = On Then
    On 2
    Print "Type A"
  Else
    On 3
    Print "Type B"
  EndIf
  Wait 1
  Off 2
  Off 3
Fend`;
function int(s,a,b){let v=Number(s);return Number.isInteger(v)&&v>=a&&v<=b?v:null}
function compile(source,points={}){
 const code=[],errors=[],stack=[];let inside=false,ended=false;
 const err=(line,msg)=>errors.push({line,msg});
 String(source).split(/\r?\n/).forEach((raw,i)=>{let line=i+1,quoted=false,cut=raw.length;for(let k=0;k<raw.length;k++){if(raw[k]==='"')quoted=!quoted;else if(raw[k]==="'"&&!quoted){cut=k;break}}let s=raw.slice(0,cut).trim();if(!s||s.startsWith("'"))return;let m;
 if(/^Function\s+main$/i.test(s)){if(inside||ended)err(line,'Only one Function main is supported');else inside=true;return}
 if(/^Fend$/i.test(s)){if(!inside||stack.length)err(line,'Unexpected Fend or unclosed If');inside=false;ended=true;return}
 if(!inside){err(line,'Statements must be inside Function main / Fend');return}
 const add=(op,fields={})=>{code.push({op,line,...fields});return code.length-1};
 if(m=s.match(/^(Go|Move|Jump)\s+(P\d+)$/i)){const point=m[2].toUpperCase();if(!points[point])err(line,'Undefined point '+point);add(m[1].toLowerCase(),{point});return}
 if(m=s.match(/^Motor\s+(On|Off)$/i)){add('motor',{value:m[1].toLowerCase()==='on'});return}
 if(m=s.match(/^Power\s+(Low|High)$/i)){add('power',{value:m[1].toLowerCase()});return}
 if(m=s.match(/^(SpeedS?|AccelS?)\s+(\d+(?:\.\d+)?)(?:\s*,\s*(\d+(?:\.\d+)?))?$/i)){let op=m[1].toLowerCase(),a=+m[2],b=m[3]==null?null:+m[3];if(a<1||a>(op.endsWith('s')?2000:100)||(op.startsWith('accel')?(b===null||b<1||b>(op.endsWith('s')?2000:100)):b!==null))err(line,'Setting outside supported teaching range');add(op,{a,b});return}
 if(m=s.match(/^Wait\s+(\d+(?:\.\d+)?)$/i)){let seconds=+m[1];if(seconds>60)err(line,'Wait limited to 60 virtual seconds');add('wait',{seconds});return}
 if(m=s.match(/^(Wait|If)\s+Sw\((\d+)\)\s*=\s*(On|Off)(?:\s+(Then))?$/i)){let op=m[1].toLowerCase(),n=int(m[2],0,15);if(n===null||(op==='if')!==!!m[4])err(line,'Use input 0–15; If requires Then');let k=add(op==='if'?'if':'waitio',{n,value:m[3].toLowerCase()==='on'});if(op==='if')stack.push({index:k,other:null});return}
 if(/^Else$/i.test(s)){let f=stack.at(-1);if(!f||f.other!==null){err(line,'Unexpected Else');return}f.other=add('else');code[f.index].jump=code.length;return}
 if(/^EndIf$/i.test(s)){let f=stack.pop();if(!f){err(line,'Unexpected EndIf');return}code[f.other===null?f.index:f.other].jump=code.length;return}
 if(m=s.match(/^(On|Off)\s+(\d+)$/i)){let n=int(m[2],0,15);if(n===null)err(line,'Use output 0–15');add('output',{n,value:m[1].toLowerCase()==='on'});return}
 if(m=s.match(/^Print\s+"([^"]*)"$/i)){add('print',{message:m[1]});return}
 err(line,'Unsupported statement in VRCL teaching subset: '+s);
 });
 if(!ended||inside)err(1,'Missing Function main / Fend');return {code,errors};
}
function lerp(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t)}
function planMotion(kind,q,target,g,settings,elbow='auto'){
 const path=[q.slice()],start=fk(q,g),goal=target.slice(),end=ik(goal,g,q,elbow);
 if(kind==='go'){const n=Math.max(2,Math.ceil(Math.max(...q.map((v,i)=>Math.abs(v-end[i])))/3));for(let i=1;i<=n;i++)path.push(lerp(q,end,i/n));}
 else {let points=kind==='jump'?[[start[0],start[1],g.upper,start[3]],[goal[0],goal[1],g.upper,goal[3]],goal]:[goal];let p=start,near=q;for(let next of points){let delta=wrap(next[3]-p[3]),n=Math.max(2,Math.ceil(Math.max(Math.hypot(...next.slice(0,3).map((v,i)=>v-p[i]))/6,Math.abs(delta)/3)));for(let i=1;i<=n;i++){let t=i/n,v=lerp(p,next,t);v[3]=wrap(p[3]+delta*t);near=ik(v,g,near,elbow);if(near.some((v,j)=>Math.abs(v-path.at(-1)[j])>45))throw Error('Discontinuous inverse-kinematics branch');path.push(near)}p=next;}}
 let times=[0],factor=settings.power==='high'?1:.5;
 for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i],dt=Math.max(...a.map((v,j)=>Math.abs(b[j]-v)/([180,180,300,240][j]*settings.speed/100*factor)));if(kind!=='go'){let aP=fk(a,g),bP=fk(b,g);dt=Math.max(dt,Math.hypot(...aP.slice(0,3).map((v,j)=>v-bP[j]))/(settings.speeds*factor));}times.push(times.at(-1)+dt)}
 // Teaching timing estimate with a simple ramp overhead, not a controller prediction.
 let duration=Math.max(.08,times.at(-1)+Math.min(.8,0.2*100/settings.accel));let raw=times.at(-1);times=times.map((v,i)=>raw>1e-10?v/raw*duration:i/(times.length-1)*duration);
 return {path,times,duration}
}
function collision(q,g,items){let b=baseOf(items),p=fk(q,g),a=q[0]*rad,points=[world([0,0,400,0],b),world([g.l1*Math.cos(a),g.l1*Math.sin(a),400,0],b),world([p[0],p[1],400,0],b),world(p,b)];for(let j=0;j<3;j++){let a=points[j],b=points[j+1];for(let t=0;t<=1.0001;t+=.1){let v=lerp(a,b,t);for(let o of items){if(!['table','conveyor','camera','plc','guard'].includes(o.type))continue;let angle=-o.yaw*rad,x=v[0]-o.x,y=v[1]-o.y,lx=x*Math.cos(angle)-y*Math.sin(angle),ly=x*Math.sin(angle)+y*Math.cos(angle),margin=.012;if(Math.abs(lx)<o.w/2+margin&&Math.abs(ly)<o.d/2+margin&&v[2]>o.z-margin&&v[2]<o.z+o.h+margin)return o.name;}}}return null}
function projectCheck(p){if(!p||p.format!=='vrcl-programming-v1'||!PROFILES[p.profile]||typeof p.source!=='string'||p.source.length>100000||!jointOK(p.q)||typeof p.name!=='string'||p.name.length>100)throw Error('Invalid VRCL project');geom(p.profile,p.tool);validateScene(p.items);baseOf(p.items);if(!p.points||typeof p.points!=='object'||Array.isArray(p.points)||Object.keys(p.points).length>200)throw Error('Invalid points');for(let [k,v] of Object.entries(p.points)){if(!/^P\d{1,3}$/.test(k)||typeof v.name!=='string'||v.name.length>100||!Array.isArray(v.pose)||v.pose.length!==4||!v.pose.every(Number.isFinite))throw Error('Invalid point '+k)}return p}
function defaultProject(){return {format:'vrcl-programming-v1',name:'Pick and place • teaching cell',profile:'generic',tool:0,items:defaultLayout(),points:defaultPoints(),source:SAMPLE,q:INITIAL.slice()}}
class Simulator{
 constructor(project,callbacks={}){this.project=project;this.cb=callbacks;this.g=geom(project.profile,project.tool);this.q=project.q.slice();this.inputs=Array(16).fill(false);this.inputs[1]=true;this.outputs=Array(16).fill(false);this.reset();}
 reset(){this.pc=0;this.clock=0;this.active=null;this.state='idle';this.motor=false;this.settings={power:'low',speed:25,accel:25,speeds:200,accels:500};this.outputs.fill(false);this.trace=[];this.log=[];this.part=copy(this.project.items.find(o=>o.type==='part')||null);this.held=false;this.lines=[];this.skipBreak=-1;this.single=false;this.collisions=[];this.message('Ready — virtual controller');}
 message(s){this.log.push({time:this.clock,text:s});this.cb.log?.(s);}
 build(){let r=compile(this.project.source,this.project.points);this.program=r.code;return r}
 start(){let r=this.build();if(r.errors.length)return r;this.reset();this.state='running';return r}
 pause(){if(this.state==='running')this.state='paused';}
 resume(){if(this.state==='paused'){this.state='running';this.skipBreak=this.pc;this.single=false}}
 step(){if(this.state==='idle'||this.state==='finished'||this.state==='fault'||this.state==='stopped'){let r=this.start();if(r.errors.length)return r;}this.state='running';this.single=true;this.skipBreak=this.pc;}
 stop(){this.state='stopped';this.active=null;this.motor=false;this.message('Virtual run stopped');}
 fault(msg){this.state='fault';this.active=null;this.motor=false;this.message(msg);}
 record(){let p=fk(this.q,this.g);this.trace.push({time:this.clock,line:this.program?.[this.pc]?.line||0,q:this.q.slice(),pose:p});if(this.trace.length>10000)this.trace.shift();if(this.held&&this.part){let w=world(p,baseOf(this.project.items));Object.assign(this.part,{x:w[0],y:w[1],z:w[2]-this.part.h,yaw:w[3]})}}
 output(n,value){this.outputs[n]=value;if(n===1&&this.part){let w=world(fk(this.q,this.g),baseOf(this.project.items));if(value){this.held=Math.hypot(w[0]-this.part.x,w[1]-this.part.y,w[2]-(this.part.z+this.part.h))<.045;this.message(this.held?'Virtual gripper picked up part':'Gripper closed: no part within teaching tolerance');}else if(this.held){this.held=false;this.message('Virtual part released (no gravity model)');}}}
 complete(next=this.pc+1){this.pc=next;this.active=null;if(this.single){this.state='paused';this.single=false}}
 tick(dt,breaks=new Set()){if(this.state!=='running')return;try{
 if(this.active){let a=this.active;a.elapsed+=dt;this.clock+=dt;if(a.kind==='motion'){let m=a.motion,t=Math.min(m.duration,a.elapsed),i=m.times.findIndex(x=>x>=t);if(i<1)this.q=m.path[i===0?0:m.path.length-1].slice();else this.q=lerp(m.path[i-1],m.path[i],(t-m.times[i-1])/Math.max(1e-9,m.times[i]-m.times[i-1]));this.record();if(a.elapsed>=m.duration){this.q=m.path.at(-1).slice();this.complete();}}else if(a.kind==='wait'){if(a.elapsed>=a.seconds)this.complete()}else if(a.kind==='waitio'){if(this.inputs[a.n]===a.value){this.message('Virtual input '+a.n+' condition satisfied');this.complete()}else if(a.elapsed>=30)this.fault('Virtual input wait timed out after 30 s');}return;}
 const c=this.program[this.pc];if(!c){this.state='finished';this.motor=false;this.message('Program finished');return}
 if(breaks.has(c.line)&&this.skipBreak!==this.pc){this.state='paused';this.message('Breakpoint at line '+c.line);return}this.skipBreak=-1;this.lines.push(c.line);
 switch(c.op){
 case 'go':case 'move':case 'jump':{if(!this.motor)throw Error('Virtual motor is off');let motion=planMotion(c.op,this.q,this.project.points[c.point].pose,this.g,this.settings);let hits=new Set();for(let q of motion.path){let hit=collision(q,this.g,this.project.items);if(hit)hits.add(hit)}if(hits.size){let s='Teaching proxy overlap: '+[...hits].join(', ');this.collisions.push({line:c.line,message:s});this.message(s);if(this.stopOnCollision)throw Error(s);}this.active={kind:'motion',motion,elapsed:0};return}
 case 'motor':this.motor=c.value;break;
 case 'power':this.settings.power=c.value;break;
 case 'speed':case 'accel':case 'speeds':case 'accels':this.settings[c.op]=c.a;break;
 case 'wait':this.active={kind:'wait',seconds:c.seconds,elapsed:0};return;
 case 'waitio':if(this.inputs[c.n]!==c.value){this.message('Waiting for virtual input '+c.n+' = '+(c.value?'On':'Off'));this.active={kind:'waitio',n:c.n,value:c.value,elapsed:0};return}break;
 case 'output':this.output(c.n,c.value);break;
 case 'print':this.message(c.message);break;
 case 'if':this.complete(this.inputs[c.n]===c.value?this.pc+1:c.jump);return;
 case 'else':this.complete(c.jump);return;
 }this.complete();
 }catch(e){this.fault('Line '+(this.program[this.pc]?.line||'?')+': '+e.message)}}
}

return {projectCheck,compile,geom,fk,ik,jointOK,defaultPoints,LIMITS,world};
})();
const scara_kinematics_core_js=(()=>{
// Independent educational experiment, sharing robot-core's generic teaching conventions.
const {geom,fk,ik,jointOK,defaultPoints,LIMITS,world}=robot_core_js;
const GEOMETRY={l1:350,l2:300,height:300};
const DEFAULT_Q=[0,90,50,-90];
const JOINTS=[
 {name:'J1',title:'Shoulder rotation',unit:'°',bounds:LIMITS[0]},
 {name:'J2',title:'Elbow rotation relative to link 1',unit:'°',bounds:LIMITS[1]},
 {name:'J3',title:'Vertical slide (positive down)',unit:'mm',bounds:LIMITS[2]},
 {name:'J4',title:'Wrist rotation relative to link 2',unit:'°',bounds:LIMITS[3]}
];
const POINTS=defaultPoints();
const WRAP=a=>((a+180)%360+360)%360-180;
function calculate(q,tool=0){
 if(!jointOK(q))throw Error('Enter joint values within the teaching limits.');
 const g=geom('generic',tool),a=q[0]*Math.PI/180,b=(q[0]+q[1])*Math.PI/180;
 const x1=g.l1*Math.cos(a),y1=g.l1*Math.sin(a),x2=g.l2*Math.cos(b),y2=g.l2*Math.sin(b);
 const pose=fk(q,g),radius=Math.hypot(pose[0],pose[1]);
 return {q:q.slice(),g,elbow:[x1,y1],link2:[x2,y2],pose,radius,rawU:q[0]+q[1]+q[3]};
}
function solve(target,tool=0,near=DEFAULT_Q){
 if(!Array.isArray(target)||target.length!==4||!target.every(Number.isFinite))throw Error('Enter all four finite target coordinates.');
 const g=geom('generic',tool),r=Math.hypot(target[0],target[1]),c2=(r*r-g.l1*g.l1-g.l2*g.l2)/(2*g.l1*g.l2);
 let solutions=[];
 for(let branch of ['up','down']){
  try{
   const q=ik(target,g,near,branch),p=fk(q,g);
   const xyzError=Math.hypot(...p.slice(0,3).map((v,i)=>v-target[i]));
   const orientationError=Math.abs(WRAP(p[3]-target[3]));
   if(!solutions.some(s=>s.q.every((v,i)=>Math.abs(v-q[i])<1e-6)))solutions.push({branch,q,pose:p,xyzError,orientationError})
  }catch{}
 }
 return {r,c2,solutions,reason:solutions.length?'':c2>1+1e-8||c2< -1-1e-8?'Outside the geometric XY annulus.':target[2]<g.upper-LIMITS[2][1]||target[2]>g.upper+1e-8?'Z is outside the teaching slide travel for this tool extension.':'No solution satisfies the teaching joint limits.'};
}
function physicalExample(q,tool=0){
 const {pose}=calculate(q,tool);
 return world(pose,{x:-.36,y:0,z:.75,yaw:0});
}
function makeTrial(q,tool,label){
 const {pose,radius}=calculate(q,tool);
 return {label:String(label||'Trial').slice(0,100),tool_mm:tool,q:q.slice(),pose,radius};
}
function validateTrials(value){
 if(!Array.isArray(value)||value.length>200)throw Error('Invalid trial record.');
 return value.map(r=>makeTrial(r.q,r.tool_mm,r.label));
}

return {calculate,DEFAULT_Q,POINTS,WRAP};
})();
const labs_data_js=(()=>{
// Teaching assumptions for self-paced laboratory exercises. None authorize physical motion.
const mc=(prompt,options,answer,feedback)=>({type:'choice',prompt,options,answer,feedback});
const num=(prompt,answer,unit,tolerance,feedback)=>({type:'number',prompt,answer,unit,tolerance,feedback});
const l=(text,href)=>({text,href});
const entry=(id)=>'encyclopedia.html?component='+id;
const layout=(required,stations=0,points=0)=>({kind:'layout',title:'Attach your exported metric MuJoCo layout (.json)',required,stations,points});
const artifact=(kind,title)=>({kind,title});
const LABS=[
{
 id:'pick-place',number:1,title:'Pick-and-place workcell',level:'Foundation',duration:'2–3 hours',description:'Design and simulate a cell that transfers one part at a time from an input tray into an output fixture.',
 requirement:'A customer needs a tabletop robot cell that transfers a 0.25 kg plastic part from an input tray to a separate output fixture at a rate of at least 10 parts/min. The proposed cell must fit a 1.4 m × 0.85 m workbench (excluding external safeguarding). Use the generic SCARA model to investigate concept feasibility, then identify what must be verified on the actual Epson model.',
 outcomes:['Translate throughput and part requirements into selection criteria.','Produce a metric equipment layout and component justification.','Use MuJoCo joint controls to investigate two virtual TCP poses.','Estimate throughput and document simulator limitations.'],
 steps:[
 {id:'requirements',title:'Define the manufacturing requirements',goal:'Convert the customer brief into measurable design requirements.',
  tasks:['Read the problem statement and identify the part mass, target production rate and bench envelope.','Calculate the maximum allowable average cycle time.','List at least three constraints beyond throughput (e.g., part geometry, repeatability, tool load, access).'],
  links:[l('Epson robot selection',entry('epson')),l('Workpiece properties',entry('part'))],
  prompt:'Record the requirements, your cycle-time calculation, units, assumptions and at least three other measurable design constraints.',
  q:num('What is the maximum average cycle time for 10 parts/min, in seconds per part?',6,'s/part',.02,'There are 60 seconds in a minute. Divide 60 by the target production rate.'),
  rubric:'Requirements and calculations: measurable requirements, correct units, throughput calculation and design constraints.'},
 {id:'selection',title:'Select the components',goal:'Justify a robot, tool and equipment set rather than simply choosing the first option.',
  tasks:['Review the Epson SCARA and six-axis models in the encyclopedia.','Compare a mechanical and vacuum gripper using workpiece surface and shape.','List the selected robot category, end effector, input tray, output fixture, bench and conceptual guarding. Identify missing datasheet information.'],
  links:[l('Robot models',entry('epson')),l('Mechanical gripper',entry('grip')),l('Vacuum gripper',entry('vac')),l('Fixtures',entry('fixture'))],
  prompt:'Write your bill of materials (component, function, reason for selection). Explain why you selected your gripper, and how you will verify total payload and reach.',
  q:mc('Which mass must be included when checking robot payload?',['Only the workpiece','Workpiece plus tool, adapter and relevant moving accessories','Only the tool','The workbench and guarding'],1,'Robot load assessment includes the workpiece and attached tooling; check the exact model’s load and inertia limits.'),
  rubric:'Component selection: justified robot, tool, presentation equipment and meaningful spec verification.'},
 {id:'layout',title:'Build the metric cell layout',goal:'Create a layout that documents equipment placement in meters.',
  tasks:['Open the 3D studio. Start with the example or an empty cell. Add a workbench, generic SCARA, input tray, separate output fixture, test part and indicative guarding.','Place the robot on the bench, use XY/Z/yaw to arrange equipment, and review top and perspective views. Record mounting datum and coordinate assumptions.','Save the layout JSON from the studio. Attach it here; revise the concept if the equipment checklist fails.'],
  links:[l('Open 3D MuJoCo studio','layout.html'),l('Workbench and mounting',entry('table')),l('Guarding',entry('guard'))],
  artifact:layout({robot:1,table:1,part:1,guard:1},2),prompt:'Explain the location of the robot base, input and output stations, part, and guarding. State the actual measurements and clearances still needed. A schematic guard is not a validated safe design.',
  q:mc('The studio uses which coordinate reference for the equipment layout?',['Image pixels','World coordinates in meters, with the equipment base center and Z up','Motor encoder counts','Epson taught-point coordinates'],1,'The exported metric layout uses a world datum. Physical Epson points must be independently taught and verified.'),
  rubric:'Metric layout: appropriate component set, clear datum, logical placement, dimensions and documented clearance limitations.'},
 {id:'simulation',title:'Investigate robot motion in MuJoCo',goal:'Produce actual simulation observations without claiming a validated pick-and-place path.',
  tasks:['Reopen your saved metric JSON in the 3D studio. Run physics and adjust the four joint targets. Observe current joint values and the world TCP coordinates.','Record two different virtual TCP observations using Record virtual TCP. Compare their positions with your intended input and output stations. If a target cannot be approached, explain why or revise the layout.','Inspect contact pairs. Save the layout JSON again after recording the two distinct observations; attach it here.'],
  links:[l('3D studio: run physics and record TCP','layout.html')],
  artifact:layout({robot:1},0,2),prompt:'Record both virtual TCP positions (mm), the corresponding joints, simulated contact observations and whether the two process locations appear approachable. Describe limitations.',
  q:mc('If MuJoCo reports zero active contacts, what has been established?',['The entire physical cell is certified safe','The real Epson path is collision-free','No active modeled dynamic contacts at that instant; further validation is required','All static equipment clearances are verified'],2,'An instantaneous simplified-model contact count is not proof of reachability, swept-volume clearance, or safety.'),
  rubric:'Simulation evidence: at least two distinct TCP observations, interpretation of contacts, and honest analysis of limitations.'},
 {id:'assessment',title:'Evaluate throughput and submit your design',goal:'Assess feasibility and propose the next engineering validation step.',
  tasks:['Estimate a task cycle from your proposed approach, pick, transfer, place and return. State timing assumptions; do not treat generic joint simulation time as measured production time.','Compare your estimated production rate with the requirement. Identify the bottleneck and one practical design improvement.','Review the physical placement worksheet and the Epson deployment workflow. List what must be checked by the instructor before physical operation.'],
  links:[l('Epson RC+ deployment workflow','epson.html')],
  prompt:'Provide your cycle-time breakdown, estimated parts/min, whether the 10 parts/min target is met, suggested improvement, and qualification/validation plan.',
  q:num('If an estimated cycle requires 5.5 seconds per part, what is its theoretical production rate, to one decimal place?',10.9090909,'parts/min',.12,'The ideal estimate is 60 divided by 5.5; actual throughput may be lower because of delays and reliability.'),
  rubric:'Engineering evaluation: correct cycle-rate interpretation, bottleneck analysis, limitations and an actionable validation plan.'}
 ]
},
{
 id:'sorting',number:2,title:'Sensor-based sorting cell',level:'Intermediate',duration:'3–4 hours',description:'Design a cell that identifies incoming parts and routes them to two separate destinations using an explicit control sequence.',
 requirement:'A conveyor supplies one part every 8 seconds. A part-presence signal indicates arrival; an external classification result identifies Type A or B. A robot must direct each part to the appropriate bin, handle missing or uncertain data, and target at least 7.5 parts/min. Sensors, belt movement and automatic sorting are not implemented in the current MuJoCo model; validate their proposed logic separately.',
 outcomes:['Select material handling and detection components.','Create a two-destination metric layout.','Design a finite-state-machine and I/O handshake.','Trace normal and fault cases and compare theoretical throughput.'],
 steps:[
 {id:'requirements',title:'Analyze part flow and sensing',goal:'Define the transport, classification and output requirements.',
  tasks:['Read the customer brief. Identify the input, two output types, arrival interval and throughput target.','Review photoelectric sensor and conveyor articles. Distinguish part-presence detection from classification.','Document what happens if there is no classification result or an unknown type.'],
  links:[l('Conveyors',entry('conv')),l('Photoelectric sensors',entry('photo')),l('Machine vision',entry('camera'))],
  prompt:'Describe the part flow, sensors needed, classification source, target throughput and strategy for unclassified parts.',
  q:num('If one part arrives every 8 seconds, what is the nominal arrival rate?',7.5,'parts/min',.03,'Arrival rate is 60 seconds/minute divided by 8 seconds/part.'),
  rubric:'Requirements: clear material flow, sensor/classification distinction, nominal rate and exceptional conditions.'},
 {id:'layout',title:'Lay out the conveyor and two destinations',goal:'Assign separate physical locations for input, detection and two bins.',
  tasks:['Open the 3D studio. Place the robot, bench, conveyor, sensor, indicative guarding, and two separate trays or fixtures labeled Type A and Type B.','Use the inspector to give each destination a unique name, verify coordinates and describe access.','Export your metric layout JSON and attach it.'],
  links:[l('MuJoCo studio','layout.html'),l('Fixtures and trays',entry('fixture'))],
  artifact:layout({robot:1,table:1,conveyor:1,sensor:1,guard:1},2),prompt:'Record the input position, two different destination locations, sensor detection location, and why the robot can be investigated from this placement.',
  q:mc('What does a typical photoelectric part-presence sensor provide?',['A complete 3D robot trajectory','A signal indicating an object at the sensing region','A safety certification','A full quality classification of every part'],1,'A discrete presence sensor does not necessarily classify the workpiece or provide exact robot coordinates.'),
  rubric:'Layout: correctly positioned transport, sensor, distinct output stations and appropriate spatial reasoning.'},
 {id:'control',title:'Develop the control sequence',goal:'Represent behavior as a finite-state machine and signal list.',
  tasks:['Sketch states WAIT_PART, WAIT_CLASS, REQUEST_PICK, WAIT_DONE, SORT_COMPLETE and FAULT/UNKNOWN. Identify transition conditions and timeouts.','List the signal names and direction between presence sensor, classification source, PLC and robot controller.','Document reset/recovery as an instructor-reviewed process. Do not use ordinary PLC logic as a substitute for safety-rated controls.'],
  links:[l('PLC and I/O',entry('plc')),l('Safety systems',entry('guard'))],
  prompt:'Write your state transition table (current state | input/condition | next state | output), I/O list, and handling of late/unknown classification and robot faults.',
  q:mc('The robot receives a pick request but never returns completion. What should the conceptual sequence include?',['Assume success and move the next part','A defined timeout/fault state and approved recovery','Ignore the missing signal indefinitely','Bypass all protective devices'],1,'A missing expected status must have a defined fault response. Recovery of physical equipment follows the approved procedure.'),
  rubric:'Control design: coherent FSM, I/O signals, handshake, timeout and fault behavior.'},
 {id:'tests',title:'Test the logic with trace cases',goal:'Verify the proposed sequence with a paper or software trace; do not claim live PLC or sensor operation.',
  tasks:['Trace at least four cases: Type A, Type B, no classification, and robot-completion timeout.','Use one row per trial; record input/event, expected destination/state, actual result from your trace, and pass/fail.','Jog the generic robot in the MuJoCo studio to investigate reach toward both destinations if practical. Identify contact/clearance limitations.'],
  links:[l('MuJoCo studio','layout.html')],
  artifact:artifact('csv','Attach a CSV test-case table with header and at least four trial rows'),
  prompt:'Explain your test results, discrepancies and remaining checks in the Epson/PLC environment. The CSV may be created in a spreadsheet and exported.',
  q:mc('Which case specifically checks that the system does not assume a destination when classification is missing?',['A valid Type A part','A valid Type B part','No classification or unknown type','The normal cycle only'],2,'The unknown-class case exercises the exception path and prevents unjustified sorting.'),
  rubric:'Verification: four meaningful trace cases, expected versus observed outcomes, pass/fail and clear limitations.'},
 {id:'evaluation',title:'Assess production performance',goal:'Relate robot processing time to the arrival rate.',
  tasks:['Estimate the complete handling cycle and compare it with the 8-second arrival interval.','Discuss buffering and what happens when processing takes longer than arrival.','Identify checks needed on actual conveyor tracking, PLC interface and Epson controller before deployment.'],
  links:[l('Epson RC+ integration guide','epson.html')],
  prompt:'Report estimated processing time, ideal capacity, whether the demand is met, handling of a backed-up queue, and a verification plan.',
  q:num('If the complete processing cycle is 9 seconds per part, what is theoretical robot capacity, to one decimal place?',6.666667,'parts/min',.12,'60 ÷ 9 ≈ 6.7 parts/min, below the 7.5 parts/min arrival rate.'),
  rubric:'Performance assessment: correct capacity comparison, bottleneck, buffer reasoning and model-specific validation.'}
 ]
},
{
 id:'vision',number:3,title:'Vision-guided inspection cell',level:'Intermediate',duration:'3–4 hours',description:'Design an inspection station for a defect-detection task, plan camera integration, and calculate quality metrics from test data.',
 requirement:'A robot presents plastic parts to a camera inspection station. The camera should identify a 1 mm visible defect within an approximately 100 mm field of view. Accepted and rejected parts are placed in separate destinations. Plan the camera, lighting and calibration. The current studio renders camera geometry only; image acquisition and classification are evaluated using a proposed test protocol and supplied synthetic observations.',
 outcomes:['Estimate image sampling requirements and identify optical tradeoffs.','Arrange camera, robot, fixtures and destinations.','Define a vision result handshake and decision logic.','Evaluate inspection confusion-matrix metrics and limitations.'],
 steps:[
 {id:'requirements',title:'Define imaging requirements',goal:'Translate the smallest defect and field of view into a sampling estimate.',
  tasks:['Read the camera and workpiece encyclopedia articles. Define the defect and acceptance criteria.','Assume a teaching target of at least 3 pixels across a 1 mm defect. Estimate required horizontal image pixels across a 100 mm field.','Discuss why lighting, optics, focus, calibration and contrast still matter.'],
  links:[l('Machine vision camera',entry('camera')),l('Workpiece',entry('part'))],
  prompt:'Report FOV, assumed pixels across smallest defect, pixel estimate, lighting concept, and limitations. Use the actual hardware specifications if available.',
  q:num('With the 3 pixels/mm teaching target, how many horizontal pixels are needed across 100 mm?',300,'pixels',.1,'Multiply the required sampling (3 pixels/mm) by the horizontal field (100 mm). Actual detectability also depends on optics and contrast.'),
  rubric:'Inspection requirements: numerical sampling estimate, justified quality criteria and practical optical limitations.'},
 {id:'layout',title:'Build the inspection workcell',goal:'Locate the viewing station and two destinations in a metric layout.',
  tasks:['Place the generic SCARA, workbench, camera station, one or more fixtures, accepted and rejected destinations, a test part and indicative guarding.','Choose a camera viewing direction, working distance and lighting position concept. Camera geometry is schematic.','Use the top and perspective views; export and attach the metric layout JSON.'],
  links:[l('3D studio','layout.html'),l('Fixtures',entry('fixture')),l('Epson Vision Guide overview',entry('epson'))],
  artifact:layout({robot:1,table:1,camera:1,part:1,guard:1},2),prompt:'Record camera station position and approximate working distance, inspection fixture, accepted/rejected bins, and what physical calibration must be verified.',
  q:mc('What establishes the relation between camera measurements and a robot coordinate frame?',['Screen resolution alone','Camera/robot calibration using reference points and an appropriate geometric transform','A generic MuJoCo XML export','The part color alone'],1,'A camera-to-robot transform requires calibration and independent verification.'),
  rubric:'Layout: camera, fixtures and destinations clearly positioned; viewing access and calibration strategy identified.'},
 {id:'logic',title:'Define inspection and classification logic',goal:'Make the decision path and error conditions explicit.',
  tasks:['Write the sequence: part in inspection pose, stable/ready, trigger image, await result, classify, route, report completion.','List the communication signals and expected outcomes. Distinguish PASS, FAIL and UNKNOWN/timeout.','Plan calibration and a verification procedure using independent reference points and known accepted/rejected samples.'],
  links:[l('Machine vision',entry('camera')),l('PLC and I/O',entry('plc'))],
  prompt:'Describe trigger/result handshake, acceptance policy, treatment of unknown/timeout results and calibration verification.',
  q:mc('If the inspection result is missing or indeterminate, which design decision is best?',['Treat it as a guaranteed pass','Define an explicit unknown/hold or reject review path','Skip calibration and continue','Assume the camera sees every defect'],1,'Unknown results must have a defined policy; they are not evidence of a good part.'),
  rubric:'Integration: traceable inspection sequence, signal handling, uncertainty and calibration plan.'},
 {id:'metrics',title:'Evaluate inspection quality',goal:'Calculate quality metrics using a supplied synthetic set, not actual camera measurements.',
  tasks:['Use this synthetic trial dataset: 80 truly good parts (76 accepted, 4 rejected), 20 truly defective parts (18 rejected, 2 accepted). Treat defective as the positive class.','Build a 2×2 confusion matrix with actual condition and inspection outcome. Compute defect recall and false-accept proportion among defective parts.','Explain the impact of false acceptance versus false rejection and why real sample trials are necessary.'],
  links:[l('Machine vision and inspection',entry('camera'))],
  prompt:'Show TP, FP, TN, FN with labels, defect recall, false-accept proportion among defective parts, and an interpretation of the tradeoff. Units or percentages must be clear.',
  q:num('What is defect recall (percentage of the 20 defective parts correctly identified) in percent?',90,'%',.1,'Defect recall is TP/(TP+FN) = 18/20 = 90%. The values are synthetic, not measured in this web lab.'),
  rubric:'Inspection metrics: correct confusion matrix, calculations, interpretation and transparent source of synthetic data.'},
 {id:'evaluation',title:'Propose validation and improvement',goal:'Create a defensible test plan before using actual vision guidance.',
  tasks:['Specify a sample set spanning good, defective, orientation, lighting and surface variation.','Define repeatability, calibration-error and inspection-latency checks, and target acceptance criteria.','Summarize the design and evidence, limitations of the teaching simulator, and the next Epson RC+ / real-camera experiment.'],
  links:[l('Epson RC+ deployment guide','epson.html')],
  prompt:'Write the validation plan with sample conditions, measures, proposed acceptance rules and how you would respond to a failed validation.',
  q:mc('What is necessary to claim that a real camera inspection meets the requirement?',['The camera object appears in MuJoCo','A synthetic example has good accuracy','Independent tests on representative real parts with calibrated hardware and documented conditions','A video demonstration alone'],2,'A camera footprint and synthetic results are educational evidence, not proof of real inspection performance.'),
  rubric:'Validation plan: representative test cases, acceptance criteria, error sources and model-specific implementation steps.'}
 ]
},
{
 id:'epson',number:4,title:'Epson RC+ programming and integration',level:'Advanced',duration:'3–4 hours + supervised lab',description:'Prepare, verify and document a robot project using Epson’s software. The physical stage is instructor-led and separate from online completion.',
 requirement:'Use the Epson RC+ environment supported by the lab’s installed robot. First prepare a non-motion program in a virtual controller, then plan a five-point pick-and-place program in simulation. Produce a deployment readiness report. Physical operation is optional for this online assessment and may occur only under the lab’s approved instructor-supervised procedure.',
 outcomes:['Distinguish MuJoCo models, SPEL+ source and taught points.','Demonstrate a virtual non-motion project and plan robot points.','Record build and virtual validation evidence.','Prepare a supervised physical readiness and verification plan.'],
 steps:[
 {id:'hardware',title:'Identify robot hardware and software',goal:'Record the actual robot/controller and software information or explicitly mark unknowns.',
  tasks:['Read the Epson robot encyclopedia and deployment guide. Identify the required robot model, controller and RC+ version from the lab instructor or documentation.','Record the tool, part mass, point-frame convention and known peripherals. Mark missing equipment details as unknown rather than guessing.','Explain why the generic SCARA in the web lab cannot be deployed directly to an Epson controller.'],
  links:[l('Epson models',entry('epson')),l('Epson software',entry('rcplus')),l('Deployment guide','epson.html')],
  prompt:'Record model/controller/version (or unknown if not yet provided), tool, known peripherals, and outstanding information to request.',
  q:mc('Which file is executable robot-program source for Epson RC+?',['MuJoCo MJCF XML','A SPEL+ program file (.prg), as part of a compatible RC+ project','A screenshot of a 3D cell','A generic layout JSON'],1,'The RC+ project includes source files and robot-specific configuration/points. MuJoCo XML is not a controller program.'),
  rubric:'Hardware/software identification and correct separation between generic simulation and actual controller configuration.'},
 {id:'program',title:'Complete a virtual non-motion project',goal:'Prepare a safe non-motion programming exercise with build evidence or a clearly labeled offline plan.',
  tasks:['Follow the virtual-controller workflow in the Epson lesson. If RC+ is unavailable, review the lesson and explicitly mark the exercise as an offline code review.','Download the non-motion SPEL+ smoke test, inspect its statements, and create a dedicated study project where supported. Build and run only on the verified virtual controller under the course process.','Attach the source .prg file and document the expected output, observed output or unavailable status. Do not attach proprietary controller settings.'],
  links:[l('Epson RC+ lesson and smoke-test source','epson.html')],
  artifact:artifact('prg','Attach non-motion SPEL+ source (.prg)'),
  prompt:'Describe the virtual-controller configuration, project build status, expected/observed output, errors and corrections. Label unperformed actions as planned, not completed.',
  q:mc('Why is the initial smoke-test program deliberately non-motion?',['To eliminate all hazards of real hardware','To verify basic project/build/output workflow without deliberately commanding robot motion','To bypass the controller','It verifies every robot trajectory'],1,'A non-motion exercise supports basic software verification; it does not validate physical readiness or safety.'),
  rubric:'Programming evidence: appropriate non-motion source, accurate test or offline status, documented build/output and understanding.'},
 {id:'points',title:'Plan and verify the virtual points',goal:'Use model-specific RC+ point teaching where available, not imported generic coordinates.',
  tasks:['Define the purpose of Park, Pick Approach, Pick, Place Approach and Place points. Review the virtual pick-and-place sample in the guide.','On a verified virtual controller only, teach/check the five points under the course exercise where available. If not available, create an annotated point plan.','Document sequence, expected clearance, model-specific tool/frame and remaining checks. Do not copy MuJoCo world points into real controller point files.'],
  links:[l('Virtual pick-and-place program and point workflow','epson.html')],
  prompt:'Submit your five-point plan: point name, function, relative approach and recorded virtual result or explicitly untested status. Explain how you would verify and revise paths.',
  q:mc('Which action is necessary before using a point on the real Epson robot?',['Copy MuJoCo world coordinates unchanged','Independently teach and verify the actual robot-specific point and tool/frame under approved procedures','Assume the published maximum reach guarantees every point','Use the same point numbers without review'],1,'The actual robot coordinate and tool frames, point configuration and proper commissioning must be independently verified.'),
  rubric:'Point-plan evidence: all five point purposes, ordered path, appropriate tool/frame and honest testing status.'},
 {id:'verification',title:'Document virtual verification',goal:'Build a repeatable test record for instructor review.',
  tasks:['Prepare at least four virtual verification cases covering normal path, point/configuration review, inter-device/timeout logic concept, and unexpected result handling.','Record each case as performed in the simulator or planned if software/hardware is unavailable. Do not claim the current website performs RC+ verification.','Attach the CSV test-case table and explain differences between predicted and observed behavior where measured.'],
  links:[l('Epson virtual verification guide','epson.html')],
  artifact:artifact('csv','Attach CSV test-case record with header and at least four case rows'),
  prompt:'Summarize the test cases, outcomes, unresolved problems, and exactly which checks were performed versus planned.',
  q:mc('A successful build and virtual motion run establishes what?',['The actual safeguarded physical installation is safe','The tested virtual project behaved as observed under the simulated conditions; hardware validation is separate','The exact real cycle time','All real wiring and tool calibration are correct'],1,'Virtual verification is useful but does not establish the behavior of untested physical equipment.'),
  rubric:'Verification: representative cases, clear performed/planned status, accurate evidence and outstanding checks.'},
 {id:'readiness',title:'Prepare instructor-supervised physical integration',goal:'Separate online learning completion from real commissioning and authorization.',
  tasks:['Review the deployment guide’s instructor-led backup, configuration, project review, real-point teaching and safety procedure.','Prepare a readiness checklist identifying responsible instructor review, required model-specific documentation, safeguards and actual validation evidence.','If instructor-authorized physical testing has occurred, document observed results with the instructor’s approval; otherwise state “not performed.” Do not treat online completion as permission to operate.'],
  links:[l('Physical integration and operation guide','epson.html'),l('Guarding and interlocks',entry('guard'))],
  prompt:'Write a readiness report listing required instructor approval, backup and point/frame review, physical verification plan, and physical test status. Include observed performance only if actually measured.',
  q:mc('When can students operate a physical industrial robot?',['Immediately after the website shows 100% completion','As soon as the generic simulator has no contacts','Only under the laboratory’s approved procedure and instructor authorization after actual commissioning and safety review','Whenever a video shows similar movement'],2,'Online completion is a formative educational result, never a physical operation authorization.'),
  rubric:'Physical readiness: correctly distinguishes approval, real hardware checks and measured versus unperformed results.'}
 ]
},
{
 id:'robot-programming',number:5,title:'Virtual robot programming and commissioning',level:'Intermediate',duration:'2–3 hours',description:'Teach points, write and build a program, debug virtual I/O and demonstrate part transfer before the actual RC+ lab.',
 requirement:'Develop a virtual SCARA program that transfers one modeled part from the input tray to the output fixture. The robot must wait for a simulated part-present input, use an approach and departure path, command its virtual gripper, and return to a park point. Explain which results must be verified in real Epson RC+.',
 outcomes:['Create and save a teaching robot project.','Teach and verify robot-base Cartesian points.','Distinguish Go, Move and Jump paths.','Debug a simulated input and demonstrate a complete run.','Interpret evidence and limitations before hardware verification.'],
 steps:[
 {id:'project',title:'Configure the virtual project',goal:'Open the primary simulator and identify the teaching model and coordinate frame.',tasks:['Open Robot Programming Studio and select the generic 650 mm SCARA example.','Inspect the robot, tray, fixture, part and guarding in top and perspective views.','Change one layout coordinate or explain why you retained it; save the VRCL project.'],links:[l('Primary robot programming studio','robot-studio.html')],artifact:{kind:'robotproject',title:'Attach saved VRCL robot project (.json)'},prompt:'Document your selected model, layout datum, component positions and limitations of the teaching profile.',q:mc('Which simulator is the primary programming environment in VRCL?',['MuJoCo physics backup','VRCL Robot Programming Studio','Actual hardware controller','A video'],1,'The primary studio simulates the supported program subset; MuJoCo is a separate physics experiment.'),rubric:'Project setup: justified layout and model, correct coordinate reference, saved project and realistic limitations.'},
 {id:'teach',title:'Jog and teach the five points',goal:'Identify Cartesian target coordinates and test reach.',tasks:['Jog the robot using J1–J4 and compare the TCP display with Cartesian target values.','Inspect P0–P4 in the Points tab; jog to each point and verify its intended purpose.','Teach or modify at least one point, inspect reach and export the points CSV.'],links:[l('Jog / Teach and Points','robot-studio.html')],artifact:{kind:'csv',title:'Attach exported taught points CSV (.csv)'},prompt:'List Park, Pick approach, Pick, Place approach and Place coordinates, their purposes, and any reach or orientation issue.',q:mc('What is a taught point in this studio?',['A calibrated physical Epson point','A robot-base teaching TCP pose with X/Y/Z/U','A design sketch pixel','An I/O output'],1,'The virtual point is a teaching coordinate. Independently teach and validate real Epson points.'),rubric:'Point teaching: clearly defined poses, approach/departure intent, reach reasoning and coordinate limitations.'},
 {id:'program',title:'Build and debug the program',goal:'Understand each instruction and distinguish path choices.',tasks:['Load the pick-and-place source, Build, and read the diagnostics.','Set a breakpoint on a Move instruction; Run, inspect the state, then Step or Resume.','Compare Go, Move and Jump using trajectory evidence; identify the virtual gripper commands.'],links:[l('Program and debugging studio','robot-studio.html')],prompt:'Explain what each motion type does, the breakpoint location and inspected state, and one diagnostic you tested. Describe why a successful teaching build is not a real RC+ build.',q:mc('Which command in this subset interpolates a straight Cartesian TCP path?',['Go','Move','Print','On'],1,'Move uses sampled straight Cartesian interpolation; Go is joint motion and Jump is a teaching gate path.'),rubric:'Programming and debugging: meaningful build/diagnostic and breakpoint evidence, accurate comparison of motion commands.'},
 {id:'run',title:'Test I/O and complete the virtual cycle',goal:'Demonstrate a finished simulated pick-and-place cycle.',tasks:['Reset pose and part and set playback to 1×. Turn input 1 off; Run the example and confirm it waits for part present.','Turn input 1 on before the virtual timeout; observe virtual gripper pickup, transfer and release.','Allow the program to finish and export run evidence. Also export the full trajectory CSV for separate instructor review.'],links:[l('Run and virtual I/O','robot-studio.html')],artifact:{kind:'robotrun',title:'Attach exported virtual run evidence (.json)'},prompt:'Record the waiting behavior, transfer result, estimated cycle time, proxy overlap warnings, and any debugging changes.',q:mc('What does the estimated virtual cycle time establish?',['Certified real throughput','A teaching estimate under assumed speed and trajectory settings','Safety interlock status','The physical gripper force'],1,'Only the model estimate is available; actual controller settings, load and measured hardware timings differ.'),rubric:'Virtual run: completed sequence, I/O testing, grasp/release observation, quantitative evidence and interpretation.'},
 {id:'transfer',title:'Prepare verification and physics backup',goal:'Plan how to use the complementary tools without treating a virtual result as approval.',tasks:['Export metric layout JSON and open it in the MuJoCo backup for geometry/contact investigation if needed.','Read the Epson RC+ physical lab guide; list functions the primary studio does not implement.','Prepare a validation plan for the exact robot model, verified points, full source build, I/O and instructor-authorized physical testing.'],links:[l('MuJoCo physics backup','layout.html'),l('Epson RC+ physical lab','epson.html'),l('Optional automatic hardware identification','hardware.html')],prompt:'Describe your verification plan, limitations of each simulator, and what evidence is required before authorized physical operation.',q:mc('What must happen before a virtual draft can be used on the actual robot?',['Upload directly from VRCL','Verify and build in compatible RC+, independently teach points and follow instructor-approved safety/commissioning steps','Export the MuJoCo XML as robot code','Only change the playback rate'],1,'A VRCL draft is not hardware-ready; review and actual commissioning are separate.'),rubric:'Verification plan: sound allocation of primary simulator, backup physics and real RC+ verification; no claims of safety or approval.'}
 ]
}
,
{
 id:'scara-kinematics',number:6,title:'4-DOF SCARA kinematics and physical relationships',level:'Foundation',duration:'60–90 minutes',
 description:'Explore three rotary joints and one linear slide, compute tool pose with forward kinematics, solve inverse kinematics, and record pick-and-place targets with a dedicated interactive SCARA experiment.',
 requirement:'A generic SCARA has L1 = 350 mm, L2 = 300 mm, a TCP reference height H = 300 mm at zero slide and tool extension, and J3 downward travel of 0–200 mm. Investigate how X/Y/Z/U depend on J1/J2/J3/J4 before designing a robot workcell. Use only the virtual teaching model, not a physical controller.',
 outcomes:['Distinguish 4-DOF joint coordinates from Cartesian TCP pose.','Explain coupled horizontal motion using link geometry and degree/radian conversion.','Compute and validate forward and inverse kinematics.','Record virtual pick/place poses with units and frame assumptions.','Identify the limits of geometric reach and virtual validation.'],
 steps:[
 {id:'dof',title:'Identify the four physical degrees of freedom',goal:'Relate independent robot motions to position and orientation.',
 tasks:['Open the interactive SCARA page and load the Worked example. Identify the shoulder, elbow, vertical slide and wrist in the top/elevation views.','Identify the two link lengths in mm, slide travel in mm, and the joint units. Explain why U is an orientation (degrees), not a translation.','Use the single-joint change buttons or sliders to observe which TCP coordinates change. Return to the worked example before changing one joint independently.'],
 links:[l('Interactive 4-DOF SCARA model','scara-kinematics.html#fk'),l('Coordinates and engineering units','fundamentals.html#coordinates')],
 prompt:'Describe J1, J2, J3 and J4 and their units. Explain how each changes the tool pose and why 4 DOF does not imply four independent Cartesian translations.',
 q:mc('Which joint is prismatic (linear)?',['J1 shoulder','J2 elbow','J3 vertical slide','J4 wrist'],2,'SCARA is R–R–P–R in this teaching model. J3 translates down in mm; the other three joints rotate in degrees.'),
 rubric:'Physical understanding: identify four joints correctly, state units and explain coupled planar motion versus independent vertical and wrist motion.'},
 {id:'fk',title:'Calculate forward kinematics',goal:'Predict the TCP from given joints, then verify with the interactive model.',
 tasks:['Load the worked example J1=0°, J2=90°, J3=50 mm, J4=−90° and tool extension=0. Calculate X/Y/Z/U using the given geometry before checking the displayed calculations.','Record the baseline trial. Reset the worked example and change only J1, only J2, only J3, and only J4 in separate trials; record each result with a clear label.','Download the trial CSV with the baseline plus each of the four single-joint changes (at least five trial rows).'],
 links:[l('Interactive FK and live equations','scara-kinematics.html#fk'),l('Record/export trials','scara-kinematics.html#records')],
 artifact:{kind:'scaraTrials',mode:'joints',title:'Attach SCARA baseline and four independent joint trials (.csv)'},
 prompt:'Show the worked example calculations and compare each independent joint change with the baseline. State which coordinates were affected and by how much. Include units.',
 q:num('With J1=0°, J2=90° and L1=350 mm, what is X in mm?',350,'mm',.1,'X=350 cos(0°)+300 cos(90°)=350 mm.'),
 rubric:'Forward kinematics: correct trigonometry, units, worked pose and controlled comparison of joint changes.'},
 {id:'ik',title:'Solve inverse kinematics and test reach',goal:'Find feasible joint configurations corresponding to a desired Cartesian pose.',
 tasks:['Set tool extension to 0 mm. Enter X=350, Y=300, Z=250 mm, U=0° and run Solve IK.','Apply each feasible elbow solution separately; compare joint angles and the FK residual. Explain how different joint angles may produce the same pose.','Try a target X=700, Y=0, Z=250 mm, U=0°. Use the geometric radius and joint limits to explain the rejection. Try an out-of-range Z as well.'],
 links:[l('Interactive inverse kinematics','scara-kinematics.html#ik')],
 prompt:'Record the feasible joint solutions, their TCP residuals, the rejected targets and the reason for each rejection. Explain why a reachable pose is not necessarily a safe path.',
 q:num('What is the maximum nominal horizontal reach for L1=350 and L2=300 mm?',650,'mm',.1,'The fully extended planar links reach 350+300=650 mm. Joint limits, tool and obstacles impose additional constraints.'),
 rubric:'Inverse kinematics: feasible branches, quantitative residual and correct interpretation of geometry/joint-limit rejection.'},
 {id:'pick-place',title:'Teach virtual pick-and-place poses',goal:'Apply the kinematic relationships to process locations.',
 tasks:['Reset tool extension to 0 mm. Load and solve P1 Pick approach, P2 Pick, P3 Place approach and P4 Place in the sequence table. Apply each feasible solution and record it with its point label.','Compare P1/P2 and P3/P4. Explain the required vertical slide travel, why X/Y/U stay constant within each approach pair, and how J4 compensates for horizontal joint orientation when U is fixed.','Download your point trial CSV with all four solved poses and attach it here. You can retain other trials in the same file.'],
 links:[l('Pick-and-place pose exercise','scara-kinematics.html#sequence'),l('Robot programming studio','robot-studio.html')],
 artifact:{kind:'scaraTrials',mode:'points',title:'Attach CSV with all four recorded pick/place poses (.csv)'},
 prompt:'Record X/Y/Z/U plus J1/J2/J3/J4 for the four targets. Compute the vertical approach-to-pick displacement and discuss why geometric pose checks do not replace path testing.',
 q:num('At zero tool extension, what is J3 for the pick point Z=105 mm?',195,'mm',.1,'J3=300−105=195 mm downward, 145 mm lower than the pick approach at Z=250 mm.'),
 rubric:'Pick/place geometry: all four point records, correct joint/Cartesian units and vertical motion analysis.'},
 {id:'frames',title:'Connect robot coordinates to the physical cell',goal:'Convert robot-base positions to world coordinates and document model limitations.',
 tasks:['Using the default mounting origin (−0.36, 0, 0.75) m with zero yaw, calculate the world TCP for the worked example and P2. Compare with the displayed world calculation.','Increase tool extension by 20 mm from the worked example and calculate how Z changes at fixed joints. Explain how a real calibrated tool and base frame differ.','Explain why generic joint limits, link lengths, actual payload, obstacle clearance and robot-specific RC+ point verification need independent instructor validation.'],
 links:[l('Frame conversion and design notebook','fundamentals.html#coordinates'),l('Physical RC+ lab','epson.html')],
 prompt:'Provide your world conversion values in meters, effect of the tool extension, and a verification plan for the actual robot. Identify model predictions versus measurements.',
 q:num('For P2 with local Z=105 mm and the base mounted at world Z=0.75 m, what is the world Z in meters?',.855,'m',.001,'Convert 105 mm to 0.105 m and add 0.75 m.'),
 rubric:'Frame and physical reasoning: correct conversion, tool effect, limitations and appropriate independent hardware verification.'}
 ]
}

];
const quizResult=(q,value)=>{
 if(q.type==='choice')return String(q.answer)===String(value);
 return String(value??'').trim()!==''&&Number.isFinite(Number(value))&&Math.abs(Number(value)-q.answer)<=q.tolerance;
};

return {LABS,quizResult};
})();
const assessment_core_js=(()=>{
// Client-side formative assessment. Nothing here is a credential, gradebook or robot interlock.
const {LABS,quizResult}=labs_data_js;
const {validateScene}=cell_model_js;
const {projectCheck,compile}=robot_core_js;
const {calculate,DEFAULT_Q,POINTS,WRAP}=scara_kinematics_core_js;
const FORMAT='vrcl-lab-submission-v4', MAX_ARTIFACT=100000, MAX_NOTE=8000;
const blankStep=()=>({checks:[],response:'',answer:'',first:null,last:null,attempts:0,artifact:null,done:false});
const sstr=(v,max)=>typeof v==='string'?v.slice(0,max):'';
function parsedCSV(text){
 let rows=[],row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){let c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else quoted=false}else cell+=c;}
 else if(c==='"'&&cell==='')quoted=true;else if(c===','){row.push(cell);cell=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}else cell+=c}
 if(quoted)throw Error('Unclosed CSV quote.');if(cell||row.length){row.push(cell);rows.push(row)}return rows.filter(r=>r.some(c=>c.trim()));
}
function inspectArtifact(spec,file){
 if(!spec)return {ok:true,details:[]};
 if(!file||typeof file.text!=='string'||file.text.length>MAX_ARTIFACT)return {ok:false,details:['Attach the requested evidence file.']};
 try{
  if(spec.kind==='robotproject'){
   if(!/\.json$/i.test(file.name))throw Error('Expected project JSON.');
   let p=projectCheck(JSON.parse(file.text));let ok=Object.keys(p.points).length>=5;
   return {ok,details:[(ok?'PASS — ':'REVISE — ')+Object.keys(p.points).length+' points; need at least five.','Project structure only; point accuracy and program quality require instructor review.']};
  }
  if(spec.kind==='robotrun'){
   if(!/\.json$/i.test(file.name))throw Error('Expected run evidence JSON.');
   let r=JSON.parse(file.text);if(r.format!=='vrcl-run-evidence-v1'||!Array.isArray(r.trace)||!Array.isArray(r.logs)||!Array.isArray(r.executed_lines))throw Error('Use Export run evidence in the primary robot studio.');
   let positions=new Set(r.trace.filter(x=>Array.isArray(x.pose)&&x.pose.length===4&&x.pose.every(Number.isFinite)).map(x=>x.pose.slice(0,3).join(',')));
   let checks=[r.state==='finished',Number.isFinite(r.virtual_time_s)&&r.virtual_time_s>0,positions.size>=3,r.logs.some(x=>x.text==='Virtual gripper picked up part'),r.logs.some(x=>x.text==='Virtual part released (no gravity model)')];
   return {ok:checks.every(Boolean),details:['Finished run: '+(checks[0]?'YES':'NO'),'Positive estimated time: '+(checks[1]?'YES':'NO'),'Distinct trace positions: '+positions.size,'Virtual pickup / release logs: '+(checks[3]?'YES':'NO')+' / '+(checks[4]?'YES':'NO'),'File structure and reported events only; authenticity, correctness and safety require instructor review.']};
  }
  if(spec.kind==='layout'){
   if(!/\.json$/i.test(file.name))throw Error('Expected a metric layout .json file.');
   let x=JSON.parse(file.text);if(x.format!=='vrcl-metric-v2'||x.units!=='m')throw Error('Use Save layout JSON in the 3D MuJoCo studio (metric v2 format).');
   validateScene(x.items);let checks=[];
   for(let [t,n] of Object.entries(spec.required||{})){let have=x.items.filter(o=>o.type===t).length;checks.push({ok:have>=n,text:t+': '+have+' / '+n+' required'})}
   if(spec.stations){let a=x.items.filter(o=>o.type==='tray'||o.type==='fixture'),unique=new Set(a.map(o=>[o.x,o.y,o.z].join(','))).size;checks.push({ok:unique>=spec.stations,text:unique+' distinct tray/fixture base positions; '+spec.stations+' required'})}
   if(spec.points){let p=(Array.isArray(x.virtual_points)?x.virtual_points:[]).filter(p=>p&&Array.isArray(p.world_mm)&&p.world_mm.length===3&&p.world_mm.every(Number.isFinite)&&Array.isArray(p.joints_display)&&p.joints_display.length===4&&p.joints_display.every(Number.isFinite));let unique=new Set(p.map(o=>o.world_mm.join(','))).size;checks.push({ok:unique>=spec.points,text:unique+' distinct recorded virtual TCP positions; '+spec.points+' required'})}
   return {ok:checks.every(x=>x.ok),details:checks.map(x=>(x.ok?'PASS — ':'REVISE — ')+x.text).concat('Structure and simple counts only; reach, geometry, motion, coordinate calibration and safety are not validated.')};
  }
  if(spec.kind==='scaraTrials'){
   if(!/\.csv$/i.test(file.name))throw Error('Expected the SCARA trial CSV.');
   let rows=parsedCSV(file.text.replace(/^\uFEFF/,'')),header=['Trial','Tool_mm','J1_deg','J2_deg','J3_down_mm','J4_deg','X_mm','Y_mm','Z_mm','U_deg','XY_radius_mm'];
   if(rows.length<2||rows.length>201||rows[0].join(',')!==header.join(','))throw Error('Export the trial CSV using the interactive SCARA experiment.');
   let valid=rows.slice(1).map((r,i)=>{
    if(r.length!==header.length||!r[0].trim()||r.slice(1).some(v=>!v.trim()||!Number.isFinite(Number(v))))throw Error('Invalid SCARA trial row '+(i+2));
    let [tool,...a]=r.slice(1).map(Number),q=a.slice(0,4),p=a.slice(4,8),radius=a[8],live=calculate(q,tool);
    if(p.some((v,k)=>Math.abs(k===3?WRAP(v-live.pose[k]):v-live.pose[k])>.002)||Math.abs(radius-live.radius)>.002)throw Error('Kinematics mismatch in trial row '+(i+2));
    return {tool,q,p}
   });
   const close=(a,b)=>Math.abs(a-b)<.002,zero=valid.filter(r=>close(r.tool,0));
   let checks=[];
   if(spec.mode==='joints'){
    checks.push({ok:zero.some(r=>r.q.every((v,i)=>close(v,DEFAULT_Q[i]))),text:'worked example baseline recorded'});
    for(let i=0;i<4;i++)checks.push({ok:zero.some(r=>r.q.every((v,k)=>k===i?!close(v,DEFAULT_Q[k]):close(v,DEFAULT_Q[k]))),text:'independent J'+(i+1)+' variation recorded'});
   }else if(spec.mode==='points'){
    for(let id of ['P1','P2','P3','P4'])checks.push({ok:zero.some(r=>r.p.every((v,i)=>i===3?Math.abs(WRAP(v-POINTS[id].pose[i]))<.002:close(v,POINTS[id].pose[i]))),text:id+' '+POINTS[id].name+' recorded'});
   }else throw Error('Unknown SCARA evidence mode.');
   return {ok:checks.every(x=>x.ok),details:['PASS — '+valid.length+' rows consistent with teaching-model FK and tool units.',...checks.map(x=>(x.ok?'PASS — ':'REVISE — ')+x.text),'Numerical consistency only; instructor checks reasoning and authenticity. No path, hardware or safety validation.']};
  }
  if(spec.kind==='csv'){
   if(!/\.csv$/i.test(file.name))throw Error('Expected a .csv file.');
   let rows=parsedCSV(file.text.replace(/^\uFEFF/,'')),columns=rows[0]?.length||0;
   let ok=rows.length>=5&&columns>=3&&rows.every(r=>r.length===columns);
   return {ok,details:[(ok?'PASS — ':'REVISE — ')+Math.max(0,rows.length-1)+' trial rows, '+columns+' columns. Need a header, at least four trials and at least three consistent columns.','The content, accuracy and whether the trials were actually performed are for instructor review.']};
  }
  if(spec.kind==='prg'){
   if(!/\.prg$/i.test(file.name))throw Error('Expected a .prg file.');
   const code=file.text.split(/\r?\n/).map(l=>l.split("'")[0].trim()).filter(Boolean);
   // Only accept the simple main/Print/Fend teaching pattern; not a compiler or safety check.
   const ok=code.length>=3&&/^Function\s+main\s*$/i.test(code[0])&&/^Fend\s*$/i.test(code.at(-1))&&code.slice(1,-1).every(l=>/^Print\s+"[^"]*"\s*$/i.test(l));
   return {ok,details:[ok?'PASS — matches simple Function main / Print string / Fend teaching pattern.':'REVISE — attach the simple non-motion smoke test using only Function main, Print string, and Fend.','This is a narrow source-pattern check, not compilation, execution, safety certification or authorization.']};
  }
 }catch(e){return {ok:false,details:[String(e.message||e)]}}
 return {ok:false,details:['Unsupported evidence type.']};
}
function isCurrentCorrect(step,state){return !!state.last&&String(state.last.answer)===String(state.answer)&&quizResult(step.q,state.last.answer)}
function eligibility(step,state){
 let missing=[];
 if(!step.tasks.every((_,i)=>state.checks[i]===true))missing.push('Complete all task checkboxes.');
 if(state.response.trim().length<15)missing.push('Write your evidence response (at least 15 characters).');
 if(!isCurrentCorrect(step,state))missing.push('Check the current answer and reach a correct knowledge check.');
 if(step.artifact&&!inspectArtifact(step.artifact,state.artifact).ok)missing.push('Attach evidence that passes the structural check.');
 return missing;
}
function summarize(lab,labstate){
 let values=lab.steps.map(st=>labstate?.[st.id]||blankStep());
 return {complete:values.filter((s,i)=>s.done&&eligibility(lab.steps[i],s).length===0).length,attempted:values.filter(s=>s.first!==null).length,
 firstCorrect:values.filter((s,i)=>s.first&&quizResult(lab.steps[i].q,s.first.answer)).length,mastered:values.filter((s,i)=>isCurrentCorrect(lab.steps[i],s)).length,total:lab.steps.length};
}
function normalizeStep(raw,step){
 const s=blankStep();if(!raw||typeof raw!=='object')return s;
 s.checks=step.tasks.map((_,i)=>raw.checks?.[i]===true);s.response=sstr(raw.response,MAX_NOTE);s.answer=sstr(raw.answer,250);
 const normalizeAttempt=(r)=>r&&typeof r==='object'&&typeof r.answer==='string'?{answer:sstr(r.answer,250),correct:quizResult(step.q,r.answer)}:null;
 s.first=normalizeAttempt(raw.first);s.last=normalizeAttempt(raw.last);s.attempts=s.first?Math.max(1,Math.min(999,Number.isInteger(raw.attempts)?raw.attempts:1)):0;if(!s.first)s.last=null;
 if(raw.artifact&&typeof raw.artifact.name==='string'&&typeof raw.artifact.text==='string'&&raw.artifact.text.length<=MAX_ARTIFACT)s.artifact={name:sstr(raw.artifact.name,160),text:raw.artifact.text};
 s.done=!!raw.done&&eligibility(step,s).length===0;return s;
}
function parseSubmission(raw){
 if(raw?.format!==FORMAT)throw Error('This is not a VRCL v4 student submission.');
 let lab=LABS.find(x=>x.id===raw.lab_id);if(!lab)throw Error('Unknown experiment.');
 let steps={};for(let t of lab.steps)steps[t.id]=normalizeStep(raw.steps?.[t.id],t);
 return {format:FORMAT,lab_id:lab.id,student:{name:sstr(raw.student?.name,150),course:sstr(raw.student?.course,150)},created:sstr(raw.created,80),steps};
}

return {FORMAT,parseSubmission,summarize,inspectArtifact,isCurrentCorrect};
})();
const ai_grading_packet_js=(()=>{
// Instructor-only export. Identity fields and artifact filenames are omitted deliberately.
// Written evidence or file contents can still contain personal information; review/redact before transmission.
const {LABS}=labs_data_js;
const {parseSubmission,inspectArtifact,isCurrentCorrect}=assessment_core_js;
const AI_FORMAT='vrcl-ai-grading-packet-v1', ARTIFACT_EXCERPT=12000;
function createGradingPacket(raw) {
 const sub=parseSubmission(raw),lab=LABS.find(l=>l.id===sub.lab_id);
 return {format:AI_FORMAT,lab_id:lab.id,steps:lab.steps.map(t=>{
  const r=sub.steps[t.id],report=t.artifact?inspectArtifact(t.artifact,r.artifact):null;
  return {id:t.id,response:r.response,answer:r.answer,knowledge_mastered:isCurrentCorrect(t,r),tasks_checked:r.checks.filter(Boolean).length,
   artifact:t.artifact?{present:!!r.artifact,structural_pass:report.ok,details:report.details.map(x=>String(x).slice(0,500)).slice(0,12),
    excerpt:(r.artifact?.text||'').slice(0,ARTIFACT_EXCERPT),truncated:(r.artifact?.text.length||0)>ARTIFACT_EXCERPT}:null};
 })};
}

return {createGradingPacket};
})();
return {...assessment_core_js,...ai_grading_packet_js,LABS:labs_data_js.LABS};
})();
