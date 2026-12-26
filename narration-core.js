// Shared, dependency-free helpers and playback state for browser speech synthesis.
const clean=s=>String(s??'').replace(/\s+/g,' ').trim();
export function normalizeSpeech(value){
 return clean(value)
  .replace(/(\d)(?=(?:mm|kg|ms|Hz|kPa|µm)\b)/g,'$1 ')
  .replace(/\b4\s*[-–]?\s*DOF\b/gi,'4 degrees of freedom')
  .replace(/\b(\d+)\s*[-–]?\s*DOF\b/gi,'$1 degrees of freedom')
  .replace(/\bSCARA\b/g,'Scara')
  .replace(/\bTCP\b/g,'T C P')
  .replace(/\bPLC\b/g,'P L C')
  .replace(/\bI\s*\/\s*O\b/g,'input and output')
  .replace(/\bFK\b/g,'forward kinematics')
  .replace(/\bIK\b/g,'inverse kinematics')
  .replace(/\bRC\s*\+/g,'R C plus')
  .replace(/\bSPEL\s*\+/g,'SPEL plus')
  .replace(/\bJ\s*([1-6])\b/g,'J $1')
  .replace(/\bP\s*([0-9]+)\b/g,'P $1')
  .replace(/([XYZU])\s*\/\s*(?=[XYZU](?:\b|\/))/g,'$1, ')
  .replace(/L[₁₂]/g,m=>m==='L₁'?'L 1':'L 2')
  .replace(/\bcos\b/gi,'cosine').replace(/\bsin\b/gi,'sine')
  .replace(/Δ\s*([XYZU])/g,'change in $1')
  .replace(/√/g,'square root of ')
  .replace(/π/g,'pi')
  .replace(/±/g,' plus or minus ')
  .replace(/−/g,' minus ')
  .replace(/≤/g,' less than or equal to ')
  .replace(/≥/g,' greater than or equal to ')
  .replace(/→|↗/g,', ')
  .replace(/×/g,' times ')
  .replace(/°\s*\/\s*s(?:²|\^2)/g,' degrees per second squared ').replace(/°\s*\/\s*s\b/g,' degrees per second ').replace(/°/g,' degrees ')
  .replace(/\bmm\s*\/\s*s(?:²|\^2)/g,'millimeters per second squared')
  .replace(/\bm\s*\/\s*s(?:²|\^2)/g,'meters per second squared')
  .replace(/\bmm\s*\/\s*s\b/g,'millimeters per second')
  .replace(/\bm\s*\/\s*s\b/g,'meters per second')
  .replace(/\bparts\s*\/\s*h\b/g,'parts per hour')
  .replace(/\bparts\s*\/\s*min\b/g,'parts per minute')
  .replace(/\bN\s*·\s*m\b/g,'newton meters')
  .replace(/\bmm²/g,'square millimeters').replace(/\bm²/g,'square meters')
  .replace(/µm\b/g,'micrometers')
  .replace(/\bmm\b/g,'millimeters').replace(/\bkg\b/g,'kilograms')
  .replace(/\bms\b/g,'milliseconds').replace(/\bHz\b/g,'hertz')
  .replace(/\bkPa\b/g,'kilopascals')
  .replace(/(\d(?:[.,]\d+)?\s*)m\b/g,'$1 meters')
  .replace(/(\d(?:[.,]\d+)?\s*)s\b/g,'$1 seconds')
  .replace(/\s+/g,' ').replace(/\s+([,.;:!?])/g,'$1').trim();
}
export function chunkSpeech(text,max=200){
 const s=clean(text);if(!s)return [];
 const words=s.split(' '),out=[];let part='';
 for(const word of words){
  if(part&&(part.length+1+word.length>max)){out.push(part);part=''}
  if(word.length>max){if(part){out.push(part);part=''};for(let j=0;j<word.length;j+=max)out.push(word.slice(j,j+max));continue}
  part+=(part?' ':'')+word;
  // Keep natural sentence endings together while avoiding unnecessarily short utterances.
  if(part.length>=60&&/[.!?;]$/.test(word)&&!/^\d+\.$/.test(word)){out.push(part);part=''}
 }
 if(part)out.push(part);return out;
}
export function buildSections(blocks){
 let sections=[],section=null;
 for(const block of blocks){
  const text=clean(block.text);if(!text)continue;
  if(!section||block.heading===2){
   const label=block.heading===2?text:'Introduction';
   section={id:'section-'+sections.length,label,blocks:[]};sections.push(section)
  }
  section.blocks.push({...block,text});
 }
 return sections;
}
export function makeQueue(sections,scope='all'){
 const blocks=sections.filter(s=>scope==='all'||s.id===scope).flatMap(s=>s.blocks.map(b=>({...b,section:s.label})));
 return blocks.flatMap(b=>chunkSpeech(normalizeSpeech(b.text)).map(text=>({text,section:b.section,element:b.element||null})));
}
/** A tokenized controller: cancel/skip cannot advance from obsolete utterance events.
 * Pause cancels the current short chunk; Resume starts that same chunk again.
 */
export class NarrationPlayer {
 constructor(engine,makeUtterance,onUpdate=()=>{}){this.engine=engine;this.makeUtterance=makeUtterance;this.onUpdate=onUpdate;this.queue=[];this.index=0;this.state='idle';this.token=0;this.current=null;this.settings={rate:1,voice:null};this.error=''}
 update(){this.onUpdate({state:this.state,index:this.index,total:this.queue.length,item:this.queue[this.index]||null,error:this.error})}
 cancel(){this.token++;this.current=null;try{this.engine.cancel()}catch{}}
 start(queue,settings={}){if(this.state==='playing'||this.state==='paused')this.cancel();this.error='';this.queue=queue;this.index=0;this.settings=settings;if(!queue.length){this.state='idle';this.update();return false}this.state='playing';this.speak();return true}
 speak(){
  if(this.index>=this.queue.length){this.current=null;this.state='finished';this.update();return}
  const token=++this.token,item=this.queue[this.index];let utterance;
  try{utterance=this.makeUtterance(item.text,this.settings)}catch(e){this.state='error';this.error='Could not create audio: '+e.message;this.update();return}
  this.current=utterance;this.update();
  utterance.onend=()=>{if(token!==this.token||this.state!=='playing')return;this.current=null;this.index++;this.speak()};
  utterance.onerror=e=>{if(token!==this.token||this.state!=='playing')return;this.current=null;this.state='error';this.error=e.error||'speech playback error';this.update()};
  try{this.engine.speak(utterance)}catch(e){this.current=null;this.state='error';this.error=e.message||'speech playback error';this.update()}
 }
 pause(){if(this.state!=='playing')return;this.state='paused';this.cancel();this.update()}
 resume(settings=this.settings){if(this.state!=='paused')return;this.settings=settings;this.state='playing';this.speak()}
 stop(){if(this.state==='playing'||this.state==='paused')this.cancel();this.state='idle';this.index=0;this.queue=[];this.error='';this.update()}
 skip(direction){if(!['playing','paused'].includes(this.state))return;const playing=this.state==='playing';this.cancel();this.index=Math.max(0,Math.min(this.queue.length-1,this.index+direction));if(playing)this.speak();else this.update()}
}
