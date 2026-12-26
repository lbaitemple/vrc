// Metric conceptual scene. Dimensions are teaching assumptions, not Epson specifications.
export const CATALOG = {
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
export const EXAMPLE = [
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
export const L1=.35,L2=.30, ARM_Z=.40;
export const JOINTS=[{name:'J1 shoulder',min:-150,max:150,init:0},{name:'J2 elbow',min:-150,max:150,init:30},{name:'J3 down (mm)',min:0,max:150,init:0},{name:'J4 wrist',min:-180,max:180,init:0}];
export function newItem(type,id){let a=CATALOG[type]; if(!a)throw Error('Unknown component');return {id,type,name:a.label,x:0,y:0,z:0,yaw:0,w:a.dims[0],d:a.dims[1],h:a.dims[2]}}
const num = x => Number(x).toFixed(6);
const xmlsafe=s=>String(s).replace(/[^a-zA-Z0-9_]/g,'_');
export function validateScene(items){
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
export function makeXML(items){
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
