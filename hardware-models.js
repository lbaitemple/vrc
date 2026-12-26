// Documented arm-length categories; geometry remains generic teaching approximation.
export const HARDWARE_PROFILES={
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
export function matchHardwareModel(model,type){
 if(norm(type)!=='SCARA')return null;
 const m=norm(model).replace(/^R(?=GX|LS|T[36]B)/,'');
 for(const [id,p] of Object.entries(HARDWARE_PROFILES)){
  const stem=norm(p.stem),suffix=m.slice(stem.length);
  // Accept documented model stems plus a letter-starting option suffix.
  if(m.startsWith(stem)&&(!suffix||/^[A-Z][A-Z0-9]{0,19}$/.test(suffix)))return {id,...p};
 }
 return null;
}
export function validateDetection(r){
 if(!r||r.format!=='vrcl-epson-identification-v1'||r.status!=='identified'||!['rcplus','demo'].includes(r.source)||String(r.connection?.type).toUpperCase()!=='USB'||typeof r.robot?.model!=='string'||!r.robot.model.trim()||r.robot.model.length>200||typeof r.robot.type!=='string'||r.robot.type.length>80||!Number.isInteger(r.robot.number)||r.robot.number<1||r.robot.number>64||typeof r.observed_at!=='string'||!Number.isFinite(Date.parse(r.observed_at)))throw Error('Not a valid USB identification report. Virtual connections and unidentified models cannot be used.');
 return r;
}
