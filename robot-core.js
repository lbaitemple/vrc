import {EXAMPLE,validateScene} from './cell-model.js';
export const PROFILES={
 generic:{label:'650 mm teaching SCARA',reach:650,payload:null},
 gx4:{label:'GX4-350 inspired (350 mm)',reach:350,payload:4},
 gx8:{label:'GX8-650 inspired (650 mm)',reach:650,payload:8},
 t6:{label:'T6-B inspired (600 mm)',reach:600,payload:6}
};
const rad=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=v=>((v+180)%360+360)%360-180;
export const LIMITS=[[-150,150],[-150,150],[0,200],[-180,180]];
export const INITIAL=[-35,75,20,-40];
export const copy=o=>JSON.parse(JSON.stringify(o));
export function defaultLayout(){return copy(EXAMPLE).map(o=>o.id==='tray1'?{...o,x:.10,y:-.20}:o.id==='fixture1'?{...o,x:.12,y:.20}:o.id==='part1'?{...o,x:.10,y:-.20,z:.81}:o)}
export function geom(profile='generic',tool=0){const p=PROFILES[profile];if(!p)throw Error('Unknown teaching profile');if(!Number.isFinite(tool)||tool<0||tool>100)throw Error('Tool extension must be 0–100 mm');return {l1:p.reach*7/13,l2:p.reach*6/13,upper:300-tool,tool};}
export function jointOK(q){return Array.isArray(q)&&q.length===4&&q.every((v,i)=>Number.isFinite(v)&&v>=LIMITS[i][0]-1e-7&&v<=LIMITS[i][1]+1e-7)}
export function fk(q,g){let a=q[0]*rad,b=(q[0]+q[1])*rad;return [g.l1*Math.cos(a)+g.l2*Math.cos(b),g.l1*Math.sin(a)+g.l2*Math.sin(b),g.upper-q[2],wrap(q[0]+q[1]+q[3])]}
export function ik(p,g,near=INITIAL,elbow='auto'){if(!Array.isArray(p)||p.length!==4||!p.every(Number.isFinite))throw Error('Invalid Cartesian pose');let [x,y,z,u]=p,c=(x*x+y*y-g.l1*g.l1-g.l2*g.l2)/(2*g.l1*g.l2);if(c<-1-1e-8||c>1+1e-8)throw Error('XY outside geometric reach');let solutions=[];for(let sign of [1,-1]){if(elbow==='up'&&sign<0||elbow==='down'&&sign>0)continue;let b=sign*Math.acos(clamp(c,-1,1)),a=Math.atan2(y,x)-Math.atan2(g.l2*Math.sin(b),g.l1+g.l2*Math.cos(b));let q=[wrap(a/rad),b/rad,g.upper-z,wrap(u-a/rad-b/rad)];if(jointOK(q))solutions.push(q.map((v,i)=>clamp(v,...LIMITS[i])))}if(!solutions.length)throw Error('Pose violates teaching joint or Z limits');return solutions.sort((a,b)=>a.reduce((s,v,i)=>s+(v-near[i])**2,0)-b.reduce((s,v,i)=>s+(v-near[i])**2,0))[0]}
export function world(p,base){let a=base.yaw*rad;return [base.x+(p[0]*Math.cos(a)-p[1]*Math.sin(a))/1000,base.y+(p[0]*Math.sin(a)+p[1]*Math.cos(a))/1000,base.z+p[2]/1000,wrap(base.yaw+p[3])]}
export function local(p,base){let a=base.yaw*rad,x=(p[0]-base.x)*1000,y=(p[1]-base.y)*1000;return [x*Math.cos(a)+y*Math.sin(a),-x*Math.sin(a)+y*Math.cos(a),(p[2]-base.z)*1000,wrap(p[3]-base.yaw)]}
export function baseOf(items){let b=items.find(o=>o.type==='robot');if(!b)throw Error('Add a teaching robot to the layout');return b}
export function defaultPoints(){return {P0:{name:'Park',pose:[350,0,260,0]},P1:{name:'Pick approach',pose:[460,-200,250,0]},P2:{name:'Pick',pose:[460,-200,105,0]},P3:{name:'Place approach',pose:[480,200,250,0]},P4:{name:'Place',pose:[480,200,100,0]}}}
export const SAMPLE=`' VRCL virtual-only exercise — reteach and verify every point in Epson RC+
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
export const IO_SAMPLE=`' Test the virtual input/output sequence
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
export function compile(source,points={}){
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
export function planMotion(kind,q,target,g,settings,elbow='auto'){
 const path=[q.slice()],start=fk(q,g),goal=target.slice(),end=ik(goal,g,q,elbow);
 if(kind==='go'){const n=Math.max(2,Math.ceil(Math.max(...q.map((v,i)=>Math.abs(v-end[i])))/3));for(let i=1;i<=n;i++)path.push(lerp(q,end,i/n));}
 else {let points=kind==='jump'?[[start[0],start[1],g.upper,start[3]],[goal[0],goal[1],g.upper,goal[3]],goal]:[goal];let p=start,near=q;for(let next of points){let delta=wrap(next[3]-p[3]),n=Math.max(2,Math.ceil(Math.max(Math.hypot(...next.slice(0,3).map((v,i)=>v-p[i]))/6,Math.abs(delta)/3)));for(let i=1;i<=n;i++){let t=i/n,v=lerp(p,next,t);v[3]=wrap(p[3]+delta*t);near=ik(v,g,near,elbow);if(near.some((v,j)=>Math.abs(v-path.at(-1)[j])>45))throw Error('Discontinuous inverse-kinematics branch');path.push(near)}p=next;}}
 let times=[0],factor=settings.power==='high'?1:.5;
 for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i],dt=Math.max(...a.map((v,j)=>Math.abs(b[j]-v)/([180,180,300,240][j]*settings.speed/100*factor)));if(kind!=='go'){let aP=fk(a,g),bP=fk(b,g);dt=Math.max(dt,Math.hypot(...aP.slice(0,3).map((v,j)=>v-bP[j]))/(settings.speeds*factor));}times.push(times.at(-1)+dt)}
 // Teaching timing estimate with a simple ramp overhead, not a controller prediction.
 let duration=Math.max(.08,times.at(-1)+Math.min(.8,0.2*100/settings.accel));let raw=times.at(-1);times=times.map((v,i)=>raw>1e-10?v/raw*duration:i/(times.length-1)*duration);
 return {path,times,duration}
}
export function collision(q,g,items){let b=baseOf(items),p=fk(q,g),a=q[0]*rad,points=[world([0,0,400,0],b),world([g.l1*Math.cos(a),g.l1*Math.sin(a),400,0],b),world([p[0],p[1],400,0],b),world(p,b)];for(let j=0;j<3;j++){let a=points[j],b=points[j+1];for(let t=0;t<=1.0001;t+=.1){let v=lerp(a,b,t);for(let o of items){if(!['table','conveyor','camera','plc','guard'].includes(o.type))continue;let angle=-o.yaw*rad,x=v[0]-o.x,y=v[1]-o.y,lx=x*Math.cos(angle)-y*Math.sin(angle),ly=x*Math.sin(angle)+y*Math.cos(angle),margin=.012;if(Math.abs(lx)<o.w/2+margin&&Math.abs(ly)<o.d/2+margin&&v[2]>o.z-margin&&v[2]<o.z+o.h+margin)return o.name;}}}return null}
export function projectCheck(p){if(!p||p.format!=='vrcl-programming-v1'||!PROFILES[p.profile]||typeof p.source!=='string'||p.source.length>100000||!jointOK(p.q)||typeof p.name!=='string'||p.name.length>100)throw Error('Invalid VRCL project');geom(p.profile,p.tool);validateScene(p.items);baseOf(p.items);if(!p.points||typeof p.points!=='object'||Array.isArray(p.points)||Object.keys(p.points).length>200)throw Error('Invalid points');for(let [k,v] of Object.entries(p.points)){if(!/^P\d{1,3}$/.test(k)||typeof v.name!=='string'||v.name.length>100||!Array.isArray(v.pose)||v.pose.length!==4||!v.pose.every(Number.isFinite))throw Error('Invalid point '+k)}return p}
export function defaultProject(){return {format:'vrcl-programming-v1',name:'Pick and place • teaching cell',profile:'generic',tool:0,items:defaultLayout(),points:defaultPoints(),source:SAMPLE,q:INITIAL.slice()}}
export class Simulator{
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
