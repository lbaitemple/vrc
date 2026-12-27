import assert from 'node:assert/strict';
import fs from 'node:fs';
import {visibleFraction,previewNeeded} from './floating-preview.js';
const rect=(top,bottom,width=300)=>({top,bottom,height:bottom-top,width});
// The Read aloud toolbar occupies the top 70 px.
assert.equal(visibleFraction(rect(100,300),70,800),1);
assert.equal(visibleFraction(rect(-100,100),70,800),.15);
assert.equal(visibleFraction(rect(0,50),70,800),0);
assert.equal(previewNeeded([rect(90,300),rect(90,300)],70,800),false);
assert.equal(previewNeeded([rect(-210,100),rect(-50,190)],70,800),true);
assert.equal(previewNeeded([rect(200,400),rect(900,1100)],70,800,false,true),true);
assert.equal(previewNeeded([rect(900,1100)],70,800,false,false),false);
assert.equal(previewNeeded([rect(90,300),rect(90,300)],70,800,true),false);
assert.equal(previewNeeded([rect(30,230)],70,800,true),true);
for(const html of ['scara-kinematics','fundamentals','robot-studio','layout','index']){
 const source=fs.readFileSync(html+'.html','utf8');
 assert.match(source,/floating-preview\.css\?v=6\.11/);
}
for(const js of ['scara-kinematics','fundamentals','robot-studio','studio']){
 const source=fs.readFileSync(js+'.js','utf8');
 assert.match(source,/createFloatingPreview\(\{/);
}
for(const js of ['robot-studio','studio']){
 const source=fs.readFileSync(js+'.js','utf8');
 assert.match(source,/renderer\.render\(scene,camera\);livePreview\??\.frame/);
}
console.log('Floating previews: screen/toolbar visibility, interaction, hysteresis and page integration passed.');
