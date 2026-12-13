"use strict";
// GAP09: broad subject-tag triage for GRI-PUB01, not journal acceptance or approval.
// Source: Open-Source-Research-Initiative/free-publication-directory data/venues.json.
// Snapshot blob e74ae98ba41061d42eaf9af223e63e46149a3227; directory compilation CC BY 4.0.
// Exact subject matching deliberately excludes interdisciplinary routes for this first pass.
function screen(rows){
 if(!Array.isArray(rows)||!rows.length)throw Error("Expected venue array");
 const ids=new Set(),candidates=[],excluded=[];
 const subjects=new Set(["informatics-computing","software-engineering","cybersecurity-privacy","human-computer-interaction"]);
 for(const v of rows){
 if(!v||typeof v.id!=="string"||!v.id||ids.has(v.id)||typeof v.name!=="string")throw Error("Invalid or duplicate venue");
 ids.add(v.id);
 const t=v.route||{};
 if(t.eligibility!=="verified_free"||t.submission_fee!=="none"||t.publication_fee!=="none"||v.review?.type!=="peer_reviewed")continue;
 const matched=Array.isArray(v.subjects)?v.subjects.filter(s=>subjects.has(s)):[];
 if(!matched.length){excluded.push(v.id);continue}
 candidates.push({id:v.id,name:v.name,matched_subjects:matched,quality:v.quality?.status??"unknown",status:v.quality?.status==="supported"?"candidate_needs_human_scope_review":"hold_quality_review",submission_authorized:false});
 }
 return {total:rows.length,free_peer_reviewed:candidates.length+excluded.length,subject_candidates:candidates,other_subjects:excluded.length,submission_authorized:0};
}
function selfTest(){
 const v={id:"a",name:"A",subjects:["software-engineering"],route:{eligibility:"verified_free",submission_fee:"none",publication_fee:"none"},review:{type:"peer_reviewed"},quality:{status:"supported"}};
 let n=0;const ck=x=>{if(!x)throw Error("Test "+n);n++};
 const x=screen([v,{...v,id:"b",quality:{status:"concerns"}},{...v,id:"c",subjects:["economics"]},{...v,id:"d",route:{...v.route,publication_fee:"unknown"}},{...v,id:"e",review:{type:"unknown"}}]);
 ck(x.total===5);ck(x.free_peer_reviewed===3);ck(x.subject_candidates.length===2);ck(x.other_subjects===1);ck(x.subject_candidates[1].status==="hold_quality_review");ck(x.submission_authorized===0);ck(x.subject_candidates.every(y=>!y.submission_authorized));
 for(const bad of [null,[],[v,v],[{...v,id:null}]]){let fail=false;try{screen(bad)}catch{fail=true}ck(fail)}
 return n;
}
module.exports={screen,selfTest};
if(require.main===module){const fs=require("node:fs");const [arg]=process.argv.slice(2);if(arg==="self-test")console.log(JSON.stringify({checks_passed:selfTest()}));else if(arg)console.log(JSON.stringify(screen(JSON.parse(fs.readFileSync(arg,"utf8"))),null,2));else throw Error("Use self-test or a venue JSON path")}
