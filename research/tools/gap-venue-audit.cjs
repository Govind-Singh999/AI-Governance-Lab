"use strict";
// Aggregate directory metadata, not independent journal review or release authorization.
// Source: Open Source Research Initiative, free-publication-directory, data/venues.json.
// https://github.com/Open-Source-Research-Initiative/free-publication-directory
// Directory compilation CC BY 4.0. This tool reports counts, not copied source records.
function audit(rows){
 if(!Array.isArray(rows)||!rows.length)throw Error("Expected nonempty venue array");
 const ids=new Set(),names=new Set();
 const result={count:rows.length,submission_fee:{},publication_fee:{},eligibility:{},review:{},ai_policy:{},quality:{},verified_free_peer_reviewed:0,verified_free_peer_reviewed_quality_supported:0,duplicate_normalized_names:0,production_eligible:0};
 function add(group,value){const key=typeof value==="string"&&value.trim()?value:"missing"; if(!/^[a-zA-Z0-9_ -]{1,100}$/.test(key)||["__proto__","constructor","prototype"].includes(key))throw Error("Invalid category");group[key]=(group[key]||0)+1}
 for(const x of rows){
 if(!x||typeof x.id!=="string"||!x.id.trim()||ids.has(x.id)||typeof x.name!=="string"||!x.name.trim())throw Error("Invalid or duplicate ID");
 ids.add(x.id);const name=x.name.trim().toLowerCase().replace(/\s+/g," ");if(names.has(name))result.duplicate_normalized_names++;names.add(name);
 const rt=x.route||{},review=x.review?.type,ai=x.ai_policy?.compatibility,quality=x.quality?.status;
 add(result.submission_fee,rt.submission_fee);add(result.publication_fee,rt.publication_fee);add(result.eligibility,rt.eligibility);add(result.review,review);add(result.ai_policy,ai);add(result.quality,quality);
 if(rt.eligibility==="verified_free"&&rt.submission_fee==="none"&&rt.publication_fee==="none"&&review==="peer_reviewed"){result.verified_free_peer_reviewed++;if(quality==="supported")result.verified_free_peer_reviewed_quality_supported++}
 }
 return result;
}
function selfTest(){
 const row={id:"a",name:"Example",route:{submission_fee:"none",publication_fee:"none",eligibility:"verified_free"},review:{type:"peer_reviewed"},ai_policy:{compatibility:"compatible"},quality:{status:"supported"}};
 let n=0;const check=x=>{if(!x)throw Error("Test "+n);n++};
 const a=audit([row,{id:"b",name:" Example ",route:{eligibility:"conditional"}},{id:"c",name:"Other",route:{...row.route,publication_fee:"unknown"},review:row.review}]);
 check(a.count===3);check(a.verified_free_peer_reviewed===1);check(a.verified_free_peer_reviewed_quality_supported===1);check(a.duplicate_normalized_names===1);check(a.publication_fee.unknown===1);check(a.submission_fee.missing===1);check(a.production_eligible===0);
 for(const bad of [[],null,[row,row],[{...row,name:""}],[{...row,route:{eligibility:"__proto__"}}]]){let failed=false;try{audit(bad)}catch{failed=true}check(failed)}
 return n;
}
module.exports={audit,selfTest};
if(require.main===module){
 const fs=require("node:fs");
 const [arg]=process.argv.slice(2);
 if(arg==="self-test")console.log(JSON.stringify({checks_passed:selfTest()}));
 else if(arg)console.log(JSON.stringify(audit(JSON.parse(fs.readFileSync(arg,"utf8"))),null,2));
 else throw Error("Usage: node gap-venue-audit.cjs <venues.json|self-test>");
}
