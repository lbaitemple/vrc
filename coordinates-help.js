// Live educational diagram of the VRCL four-axis Cartesian pose, not a manufacturer calibration.
const COLORS={x:'#b93643',y:'#178358',z:'#1975bd',u:'#7956a6',ink:'#24364b',grid:'#dce5ed'};
export const AXIS_HELP={
 X:'Horizontal position along the robot base +X axis (mm).',
 Y:'Horizontal position along the robot base +Y axis (mm).',
 Z:'Vertical height relative to the teaching robot base plane (mm); positive is upward.',
 U:'Tool orientation around +Z (degrees); positive is counterclockwise viewed from above.'
};
const n=v=>Math.abs(v)<.005?'0.0':Number(v).toFixed(1);
const wrap=u=>((u+180)%360+360)%360-180;
function setupCanvas(canvas){
 const r=canvas.getBoundingClientRect();
 if(r.width<2||r.height<2)return null;
 const dpr=Math.min(window.devicePixelRatio||1,2),w=r.width,h=r.height;
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 const c=canvas.getContext('2d');if(!c)return null;
 c.scale(dpr,dpr);c.fillStyle='#fbfdff';c.fillRect(0,0,w,h);c.font='11px system-ui,sans-serif';c.lineCap='round';
 return {c,w,h};
}
function line(c,x1,y1,x2,y2,color,width=1.2,dashed=false){
 c.beginPath();c.setLineDash(dashed?[4,4]:[]);c.strokeStyle=color;c.lineWidth=width;c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.setLineDash([]);
}
function arrow(c,x1,y1,x2,y2,color,width=2){
 line(c,x1,y1,x2,y2,color,width);const a=Math.atan2(y2-y1,x2-x1),s=7;
 c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-s*Math.cos(a-.48),y2-s*Math.sin(a-.48));c.lineTo(x2-s*Math.cos(a+.48),y2-s*Math.sin(a+.48));c.closePath();c.fillStyle=color;c.fill();
}
function label(c,t,x,y,color=COLORS.ink,align='left',bold=false){
 c.fillStyle=color;c.textAlign=align;c.font=(bold?'700 ':'')+'11px system-ui,sans-serif';c.fillText(t,x,y);
}
function dot(c,x,y,color){c.fillStyle=color;c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill();}
function topView(canvas,pose,reach){
 const box=setupCanvas(canvas);if(!box)return;const {c,w,h}=box;
 const cx=w*.5,cy=h*.54,[x,y,,u]=pose;
 const range=Math.max(reach||650,Math.abs(x)*1.15,Math.abs(y)*1.15,100);
 const axis=Math.max(10,Math.min(w*.5-20,h*.5-26)),s=axis/range;
 // XY axes in a right-handed base frame; the screen's Y axis is inverted.
 const px=cx+x*s,py=cy-y*s;
 if(reach>0){c.strokeStyle=COLORS.grid;c.lineWidth=1;c.setLineDash([3,4]);c.beginPath();c.arc(cx,cy,reach*s,0,Math.PI*2);c.stroke();c.setLineDash([]);}
 line(c,cx-axis,cy,cx,cy,COLORS.x,1,true);line(c,cx,cy+axis,cx,cy,COLORS.y,1,true);
 arrow(c,cx,cy,cx+axis+5,cy,COLORS.x);arrow(c,cx,cy,cx,cy-axis-5,COLORS.y);
 label(c,'+X',cx+axis+4,cy+15,COLORS.x,'right',true);label(c,'+Y',cx+6,cy-axis-6,COLORS.y,'left',true);
 label(c,'0',cx-5,cy+13,COLORS.ink,'right');
 line(c,px,cy,px,py,COLORS.y,1.3,true);line(c,cx,py,px,py,COLORS.x,1.3,true);
 dot(c,px,py,COLORS.ink);
 const a=wrap(u)*Math.PI/180,head=22;
 // Tool angle is shown at the TCP against a short +X reference ray, not the robot arm angle.
 line(c,px,py,px+head,py,COLORS.u,1,true);
 arrow(c,px,py,px+head*Math.cos(a),py-head*Math.sin(a),COLORS.u,2.5);
 if(Math.abs(a)>.03){const radius=12,steps=20;c.beginPath();for(let i=0;i<=steps;i++){let t=a*i/steps;let xx=px+radius*Math.cos(t),yy=py-radius*Math.sin(t);if(i===0)c.moveTo(xx,yy);else c.lineTo(xx,yy)}c.strokeStyle=COLORS.u;c.lineWidth=1.5;c.stroke();}
 label(c,'TCP',px,Math.max(12,py-28),COLORS.ink,'center',true);
 label(c,'U = '+n(u)+'°',w-8,14,COLORS.u,'right',true);
}
function sideView(canvas,pose){
 const box=setupCanvas(canvas);if(!box)return;const {c,w,h}=box,[,,z]=pose;
 const baseY=Math.round(h*.68),ax=Math.round(w*.22),endX=Math.round(w*.82);
 // Include below-base values in the plot when needed, without implying reachability.
 const scale=Math.min((baseY-24)/Math.max(300,z,1),(h-baseY-12)/Math.max(-z,1));
 const py=baseY-z*scale;
 line(c,10,baseY,w-10,baseY,'#8395a6',1.5);arrow(c,ax,baseY,ax,14,COLORS.z,2);
 label(c,'+Z',ax+8,18,COLORS.z,'left',true);label(c,'Base Z = 0',w-9,baseY+15,COLORS.ink,'right');
 if(z<0)line(c,ax,baseY,ax,Math.min(h-10,py),COLORS.z,1,true);
 line(c,ax,py,endX,py,COLORS.z,1.4,true);dot(c,endX,py,COLORS.ink);
 if(Math.abs(py-baseY)>5)arrow(c,endX,baseY,endX,py,COLORS.z,1.4);
 label(c,'TCP',endX-5,Math.max(12,py-7),COLORS.ink,'right',true);
 label(c,n(z)+' mm',ax+7,Math.max(14,py-7),COLORS.z,'left',true);
}
export function mountCoordinateHelp(host){
 host.innerHTML=`<div class="coord-definitions"><div><b class="axis-x">X</b><span>Horizontal · mm</span></div><div><b class="axis-y">Y</b><span>Horizontal · mm</span></div><div><b class="axis-z">Z</b><span>Height · mm</span></div><div><b class="axis-u">U</b><span>Rotation · °</span></div></div>
 <details class="coord-details"><summary>Explain X / Y / Z / U with a live diagram</summary><div class="coord-content">
 <p><strong>TCP (tool center point):</strong> the reference point on the virtual gripper. X and Y locate the TCP across the robot-base plane. Z is height above the teaching robot's mounting plane. U is the tool's orientation about vertical Z, not a distance.</p>
 <div class="coord-live" aria-live="off"><strong data-coord="name">Current pose</strong><span data-coord="values">—</span></div>
 <div class="coord-diagrams"><figure><canvas data-coord="top" role="img" aria-label="Top view of X Y and U"></canvas><figcaption>Top: X/Y position and purple tool-heading arrow (U)</figcaption></figure><figure><canvas data-coord="side" role="img" aria-label="Side view of Z height"></canvas><figcaption>Side: Z height above the virtual base plane</figcaption></figure></div>
 <ul class="coord-list"><li><b class="axis-x">+X</b> right in the top diagram; <b class="axis-y">+Y</b> up in the top diagram. Negative values point the opposite way.</li><li><b class="axis-u">U = 0°</b>: tool heading along +X; <b class="axis-u">U = +90°</b>: along +Y (counterclockwise looking down from above).</li><li><b class="axis-z">+Z</b>: raising the TCP. On this SCARA model J3 increases downward, so a larger J3 means a smaller Z.</li></ul>
 <div class="coord-example"><strong>Example: approach and pick</strong><p>P1 = (460, −200, 250, 0°) and P2 = (460, −200, 105, 0°) share X, Y and U. The TCP moves down 145 mm without changing its horizontal location or heading. Rotating U to +90° instead changes the heading, not X/Y/Z in this model.</p></div>
 <p><strong>Joint vs. Cartesian coordinates:</strong> J1 turns the shoulder, J2 turns the elbow, J3 moves the vertical slide (down in mm), and J4 turns the wrist. The simulator uses forward kinematics to compute X/Y/Z/U; inverse kinematics finds joints for a target. In this teaching model, U = J1 + J2 + J4 (wrapped to ±180°), and Z = 300 − tool extension − J3 (mm).</p>
 <p><a href="fundamentals.html#coordinates" target="_blank" rel="noopener">Explore coordinate frames, engineering units and design calculations →</a> · <a href="scara-kinematics.html" target="_blank" rel="noopener">4-DOF SCARA kinematics experiment</a></p><p class="minor">These use the VRCL robot-base frame. The 3D cell uses world coordinates in meters. Actual Epson point coordinates depend on the configured reference frame, tool and calibration; do not copy virtual points directly to a real controller. <a href="https://files.support.epson.com/far/docs/epsonrc_pl_usersguide80.pdf" target="_blank" rel="noopener">Epson RC+ reference</a>.</p>
 </div></details>`;
 const detail=host.querySelector('details'),top=host.querySelector('[data-coord=top]'),side=host.querySelector('[data-coord=side]'),name=host.querySelector('[data-coord=name]'),values=host.querySelector('[data-coord=values]');
 let pose=null,reach=650,caption='',key='';
 function draw(){
  if(!detail.open||!pose||!host.getClientRects().length)return;
  name.textContent=caption;values.textContent=pose.slice(0,3).map(n).join(' / ')+' mm · '+n(pose[3])+'°';
  top.setAttribute('aria-label','Top view: X '+n(pose[0])+' mm, Y '+n(pose[1])+' mm, U '+n(pose[3])+' degrees.');
  side.setAttribute('aria-label','Side view: Z '+n(pose[2])+' mm relative to virtual base plane.');
  topView(top,pose,reach);sideView(side,pose);
 }
 detail.addEventListener('toggle',()=>{if(detail.open)requestAnimationFrame(draw)});
 const ro=new ResizeObserver(()=>{if(detail.open)draw()});ro.observe(top);ro.observe(side);
 return {paintTop(canvas){if(pose)topView(canvas,pose,reach);else{const b=setupCanvas(canvas);if(b)label(b.c,'No valid pose',b.w/2,b.h/2,COLORS.ink,'center')}},
 paintSide(canvas){if(pose)sideView(canvas,pose);else{const b=setupCanvas(canvas);if(b)label(b.c,'No valid pose',b.w/2,b.h/2,COLORS.ink,'center')}},
 setPose(p,r,title){
  if(!Array.isArray(p)||p.length!==4||!p.every(Number.isFinite)){pose=null;key='';name.textContent='No point selected';values.textContent='—';for(const el of [top,side]){const c=el.getContext('2d');c?.clearRect(0,0,el.width,el.height)}return;}
  const k=p.map(v=>v.toFixed(1)).join('|')+'|'+r+'|'+title;
  if(k===key)return;
  key=k;pose=p.slice();reach=r;caption=title;draw();
 }};
}
