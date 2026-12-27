// Instructor-only export. Identity fields and artifact filenames are omitted deliberately.
// Written evidence or file contents can still contain personal information; review/redact before transmission.
import {LABS} from './labs-data.js';
import {parseSubmission,inspectArtifact,isCurrentCorrect} from './assessment-core.js';
export const AI_FORMAT='vrcl-ai-grading-packet-v1', ARTIFACT_EXCERPT=12000;
export function createGradingPacket(raw) {
 const sub=parseSubmission(raw),lab=LABS.find(l=>l.id===sub.lab_id);
 return {format:AI_FORMAT,lab_id:lab.id,steps:lab.steps.map(t=>{
  const r=sub.steps[t.id],report=t.artifact?inspectArtifact(t.artifact,r.artifact):null;
  return {id:t.id,response:r.response,answer:r.answer,knowledge_mastered:isCurrentCorrect(t,r),tasks_checked:r.checks.filter(Boolean).length,
   artifact:t.artifact?{present:!!r.artifact,structural_pass:report.ok,details:report.details.map(x=>String(x).slice(0,500)).slice(0,12),
    excerpt:(r.artifact?.text||'').slice(0,ARTIFACT_EXCERPT),truncated:(r.artifact?.text.length||0)>ARTIFACT_EXCERPT}:null};
 })};
}
