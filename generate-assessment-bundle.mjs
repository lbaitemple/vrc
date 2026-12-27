// Package existing browser-independent assessment modules for Apps Script V8.
import {readFileSync,writeFileSync} from 'node:fs';
const modules=[
 ['hardware-models.js',['HARDWARE_PROFILES']],
 ['cell-model.js',['EXAMPLE','validateScene']],
 ['robot-core.js',['projectCheck','compile','geom','fk','ik','jointOK','defaultPoints','LIMITS','world']],
 ['scara-kinematics-core.js',['calculate','DEFAULT_Q','POINTS','WRAP']],
 ['labs-data.js',['LABS','quizResult']],
 ['assessment-core.js',['FORMAT','parseSubmission','summarize','inspectArtifact','isCurrentCorrect']],
 ['ai-grading-packet.js',['createGradingPacket']]
];
const key=f=>f.replace(/[^a-z0-9]/gi,'_');
let code='// Generated from the VRCL assessment modules; do not edit manually.\nconst VRCL_ASSESSMENT=(()=>{\n';
for(const [file,exports] of modules){
 let src=readFileSync(file,'utf8').replace(/^import\s+\{([^}]+)\}\s+from\s+['"]\.\/([^'"]+)['"];?\s*$/gm,(_,names,dep)=>'const {'+names+'}='+key(dep)+';').replace(/^export\s+(?=(?:const|function|class|let|var)\b)/gm,'');
 if(/^import |^export /m.test(src))throw Error('Unsupported module declaration in '+file);
 code+='const '+key(file)+'=(()=>{\n'+src+'\nreturn {'+exports.join(',')+'};\n})();\n';
}
code+='return {...assessment_core_js,...ai_grading_packet_js,LABS:labs_data_js.LABS};\n})();\n';
writeFileSync('google-apps-script/Assessment.gs',code);
