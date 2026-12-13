"use strict";
// GAP01 registry evidence classification only. Never grants approval or performs network writes.
// A documented route is not a verified free account, working integration, or paper eligibility.
function inspectRegistry(registry){
 if(!Array.isArray(registry)||registry.length!==40)throw Error("Expected 40 entries");
 const names=new Set(),rows=[];
 for(const x of registry){
 if(!x||typeof x.name!=="string"||!x.name.trim()||names.has(x.name.trim().toLowerCase()))throw Error("Invalid or duplicate platform name");
 names.add(x.name.trim().toLowerCase());
 if(x.production_enabled!==false)throw Error("Production write flag must remain false");
 if(typeof x.capability!=="string"||!x.capability.trim()||typeof x.fee_status!=="string")throw Error("Missing policy fields");
 const sourced=typeof x.source==="string"&&/^https:\/\/[A-Za-z0-9.-]+(?:\/|$)/.test(x.source);
 if(x.source!==null&&!sourced)throw Error("Invalid evidence link");
 const partial=/_partial$/.test(x.capability);
 const feeRisk=x.capability.includes("fee_bearing");
 const restriction=typeof x.restriction==="string"?x.restriction:null;
 rows.push({name:x.name,evidence:!sourced?"missing":partial?"partial":"documented_route",fee_risk:feeRisk,restriction,production_action:"blocked",next_step:!sourced||partial?"verify_primary_policy":feeRisk?"verify_zero_fee_or_exclude":"verify_work_specific_eligibility"});
 }
 return {total:rows.length,source_linked:rows.filter(x=>x.evidence!=="missing").length,partial:rows.filter(x=>x.evidence==="partial").length,documented_routes:rows.filter(x=>x.evidence==="documented_route").length,production_enabled:0,rows};
}
function selfTest(reg){
 let n=0;const check=(v)=>{if(!v)throw Error("Test failure "+n);n++};const x=inspectRegistry(reg);check(x.total===40);check(x.source_linked===40);check(x.partial===5);check(x.documented_routes===35);check(x.rows.every(r=>r.production_action==="blocked"));check(x.rows.find(r=>r.name==="Journal of Open Research Software").fee_risk);check(x.rows.find(r=>r.name==="bioRxiv").restriction.includes("outside"));check(x.rows.find(r=>r.name==="Mendeley Data").restriction.includes("Do not deposit"));
 for(const bad of [reg.slice(1),reg.map((v,i)=>i===0?{...v,production_enabled:true}:v),reg.map((v,i)=>i===0?{...v,source:"http://test"}:v),reg.map((v,i)=>i===0?{...v,name:reg[1].name}:v),reg.map((v,i)=>i===0?{...v,capability:null}:v)]){let threw=false;try{inspectRegistry(bad)}catch{threw=true}check(threw)}
 const missing=inspectRegistry(reg.map((v,i)=>i===0?{...v,source:null}:v));check(missing.source_linked===39);check(missing.rows[0].next_step==="verify_primary_policy");return n;
}
module.exports={inspectRegistry,selfTest};
if(require.main===module){
 const {registry}=require("./gap-autopublisher.cjs");
 if(process.argv[2]==="self-test") console.log(JSON.stringify({checks_passed:selfTest(registry)}));
 else console.log(JSON.stringify(inspectRegistry(registry),null,2));
}
