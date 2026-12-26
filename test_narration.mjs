import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {normalizeSpeech,chunkSpeech,buildSections,makeQueue,NarrationPlayer} from './narration-core.js';
const spoken=normalizeSpeech('4-DOF SCARA: X/Y/Z/U, J1 and J3, TCP, FK, IK, 350mm, 200 mm/s, 90°, 20 ms, 3 kg, 10 mm/s², 8°/s, U = L₁ cos J₂.');
for(const expected of ['4 degrees of freedom','Scara','X, Y, Z, U','J 1','J 3','T C P','forward kinematics','inverse kinematics','350 millimeters','200 millimeters per second','90 degrees','20 milliseconds','3 kilograms','10 millimeters per second squared','8 degrees per second','L 1 cosine'])assert.ok(spoken.includes(expected),spoken+' missing '+expected);
const long=Array.from({length:100},(_,i)=>'word'+i).join(' '),parts=chunkSpeech(long,80);assert.equal(parts.join(' '),long);assert.ok(parts.every(s=>s.length<=80));
assert.deepEqual(chunkSpeech(''),[]);
const blocks=[{heading:1,text:'SCARA robot'},{text:'Start here.'},{heading:2,text:'Forward kinematics'},{text:'Use degrees and mm.'},{heading:2,text:'Inverse kinematics'},{text:'Solve target pose.'}];
const sections=buildSections(blocks);assert.equal(sections.length,3);assert.equal(sections[0].label,'Introduction');assert.equal(sections[1].label,'Forward kinematics');
const queue=makeQueue(sections,'section-1');assert.equal(queue.length,2);assert.equal(queue[0].section,'Forward kinematics');assert.ok(queue[1].text.includes('millimeters'));assert.equal(makeQueue(sections,'all').length,6);
const calls=[],engine={speak(u){calls.push(u)},cancel(){calls.push('cancel')}},updates=[];
const player=new NarrationPlayer(engine,(text,settings)=>({text,settings}),s=>updates.push(s));
const q=makeQueue(sections,'all');
player.start(q,{rate:1.15,voice:null});assert.equal(player.state,'playing');assert.equal(calls[0].text,'Scara robot');assert.equal(calls[0].settings.rate,1.15);
const obsolete=calls[0];player.pause();assert.equal(player.state,'paused');obsolete.onend();assert.equal(player.index,0);
player.resume({rate:1.3});assert.equal(calls.at(-1).text,'Scara robot');assert.equal(calls.at(-1).settings.rate,1.3);
calls.at(-1).onend();assert.equal(player.index,1);
const old=calls.at(-1);player.skip(1);assert.equal(player.index,2);old.onerror({error:'canceled'});assert.equal(player.state,'playing');
player.skip(-1);assert.equal(player.index,1);player.stop();assert.equal(player.state,'idle');assert.equal(player.queue.length,0);
player.start(q.slice(0,2));calls.at(-1).onend();calls.at(-1).onend();assert.equal(player.state,'finished');
player.start(q);calls.at(-1).onerror({error:'voice-unavailable'});assert.equal(player.state,'error');assert.equal(player.error,'voice-unavailable');player.stop();
assert.equal(player.start([]),false);assert.equal(player.state,'idle');assert.ok(updates.length>10);
for(const name of readdirSync('.').filter(n=>n.endsWith('.html'))){
 const s=readFileSync(name,'utf8');assert.equal((s.match(/src="narration\.js"/g)||[]).length,1,name+' read-aloud script');assert.equal((s.match(/href="narration\.css"/g)||[]).length,1,name+' read-aloud CSS');
}
for(const name of ['index.html','encyclopedia.js','robot-studio.js'])assert.ok(readFileSync(name,'utf8').includes('vrcl-narration-view-change'));
console.log('Narration: technical pronunciation, segmentation, section selection, playback/skip/pause/cancel/error, and all HTML page integration passed.');
