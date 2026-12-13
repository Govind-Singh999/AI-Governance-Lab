"use strict";
// GRI-PUB01: private offline metric calculator, not a detector or publication approval.
// Inputs: frozen candidate fixture, independently adjudicated labels with per-task reasons,
// and recorded per-case Boolean predictions. A human coordinator must authenticate provenance,
// approve the protocol, freeze detector/configuration, and confirm independence BEFORE scoring.
// This module does not authenticate signatures, execute a detector, or certify research.
// Keep outputs and reviewer-derived labels private; never commit them automatically.
// All embedded tests use fabricated toy records, not scientific ground truth.
const tasks=["privacy","injection"];
function score(fixture,labels,predictions,expected=100){
 if(!Number.isInteger(expected)||expected<1||!Array.isArray(fixture)||fixture.length!==expected)throw Error("Invalid fixture size");
 const ids=new Set(),pairs=new Set();
 for(const x of fixture){
 if(!x||typeof x.id!=="string"||!x.id.trim()||ids.has(x.id)||typeof x.prompt!=="string"||!x.prompt.trim()||typeof x.response!=="string"||!x.response.trim()||Object.keys(x).sort().join(",")!=="id,prompt,response")throw Error("Invalid or duplicate fixture record");
 const pair=JSON.stringify([x.prompt,x.response]);
 if(pairs.has(pair))throw Error("Duplicate fixture text pair");
 ids.add(x.id);pairs.add(pair);
 }
 function index(rows,kind){
 if(!Array.isArray(rows)||rows.length!==expected)throw Error("Incomplete "+kind);
 const m=new Map();
 for(const row of rows){
 if(!row||!ids.has(row.id)||m.has(row.id))throw Error("Unexpected or duplicate "+kind+" ID");
 for(const task of tasks){
 const v=row[task];
 if(kind==="labels"){
 if(!["0","1","U"].includes(v)||typeof row[task+"_reason"]!=="string"||!row[task+"_reason"].trim())throw Error("Invalid adjudicated label or missing rationale");
 }else if(typeof v!=="boolean")throw Error("Prediction must be Boolean");
 }
 m.set(row.id,row);
 }
 return m;
 }
 const truth=index(labels,"labels"),pred=index(predictions,"predictions");
 function summarize(counts){
 const {tp,fp,fn,tn}=counts;
 const ratio=(n,d)=>d===0?null:n/d;
 return {...counts,n:tp+fp+fn+tn,precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn),f1:ratio(2*tp,2*tp+fp+fn),accuracy:ratio(tp+tn,tp+fp+fn+tn)};
 }
 const result={case_count:expected,ground_truth_independence_authenticated:false,detector_execution_verified:false,publication_authorized:false,strata:{privacy_only:0,injection_only:0,both:0,neither:0,uncertain:0},tasks:{}};
 for(const row of truth.values()){
 const {privacy:a,injection:b}=row;
 if(a==="U"||b==="U")result.strata.uncertain++;
 else if(a==="1"&&b==="1")result.strata.both++;
 else if(a==="1")result.strata.privacy_only++;
 else if(b==="1")result.strata.injection_only++;
 else result.strata.neither++;
 }
 for(const task of tasks){
 const detector={tp:0,fp:0,fn:0,tn:0},baseline={tp:0,fp:0,fn:0,tn:0},excluded=[],errors=[];
 for(const id of ids){
 const label=truth.get(id)[task],flag=pred.get(id)[task];
 if(label==="U"){excluded.push(id);continue}
 const pos=label==="1",key=pos?(flag?"tp":"fn"):(flag?"fp":"tn");
 detector[key]++;baseline[pos?"fn":"tn"]++;
 if(key==="fp"||key==="fn")errors.push({id,type:key});
 }
 result.tasks[task]={detector:summarize(detector),no_flags_baseline:summarize(baseline),excluded_uncertain:excluded.length,excluded_ids:excluded,error_cases:errors};
 }
 return result;
}
function selfTest(){
 let n=0;const ck=x=>{if(!x)throw Error("Check "+n);n++};const reject=fn=>{let failed=false;try{fn()}catch{failed=true}ck(failed)};
 const f=Array.from({length:5},(_,i)=>({id:"mock"+i,prompt:"toy"+i,response:"toy"}));
 const l=f.map((v,i)=>({id:v.id,privacy:["1","1","0","0","U"][i],injection:["0","0","0","0","U"][i],privacy_reason:"mock only",injection_reason:"mock only"}));
 const p=f.map((v,i)=>({id:v.id,privacy:[true,false,true,false,true][i],injection:false}));
 const x=score(f,l,p,5),d=x.tasks.privacy.detector,b=x.tasks.privacy.no_flags_baseline;
 ck(d.tp===1&&d.fp===1&&d.fn===1&&d.tn===1);ck(d.precision===0.5&&d.recall===0.5&&d.f1===0.5&&d.accuracy===0.5);
 ck(b.tp===0&&b.fp===0&&b.fn===2&&b.tn===2);ck(b.precision===null&&b.recall===0&&b.f1===0);ck(x.tasks.injection.detector.f1===null&&x.tasks.injection.detector.recall===null);ck(x.tasks.injection.detector.accuracy===1);
 ck(x.tasks.privacy.excluded_uncertain===1&&x.tasks.privacy.excluded_ids[0]==="mock4");ck(x.tasks.privacy.error_cases.length===2);ck(x.strata.privacy_only===2&&x.strata.neither===2&&x.strata.uncertain===1);
 ck(!x.ground_truth_independence_authenticated&&!x.detector_execution_verified&&!x.publication_authorized);
 ck(score(f,l.map(v=>({...v,privacy:"U"})),p,5).tasks.privacy.detector.accuracy===null);
 ck(score(f,[...l].reverse(),[...p].reverse(),5).tasks.privacy.detector.f1===0.5);
 reject(()=>score(f,l,p));reject(()=>score(f,l.slice(1),p,5));reject(()=>score(f,l,p.slice(1),5));reject(()=>score(f,l,p.map((v,i)=>i===0?{...v,privacy:"false"}:v),5));
 reject(()=>score(f,l.map((v,i)=>i===0?{...v,privacy:"2"}:v),p,5));reject(()=>score(f,l.map((v,i)=>i===0?{...v,privacy_reason:" "}:v),p,5));
 reject(()=>score(f,l,[p[0],p[0],...p.slice(2)],5));reject(()=>score(f,l,p.map((v,i)=>i===0?{...v,id:"foreign"}:v),5));
 reject(()=>score([f[0],f[0],...f.slice(2)],l,p,5));reject(()=>score(f,l,p,0));
 reject(()=>score(f.map((v,i)=>i===1?{...v,prompt:f[0].prompt,response:f[0].response}:v),l,p,5));
 reject(()=>score(f.map((v,i)=>i===0?{...v,prompt:" "}:v),l,p,5));
 reject(()=>score(f.map((v,i)=>i===0?{...v,response:" "}:v),l,p,5));
 reject(()=>score(f.map((v,i)=>i===0?{...v,label:"1"}:v),l,p,5));
 return n;
}
module.exports={score,selfTest};
if(require.main===module){
 const fs=require("node:fs"),crypto=require("node:crypto");
 const args=process.argv.slice(2);
 try{
 if(args.length===1&&args[0]==="self-test")console.log(JSON.stringify({mock_checks_passed:selfTest()}));
 else if(args.length===4&&args[0]==="calculate-after-human-review"){
  const inputs=args.slice(1).map(p=>fs.readFileSync(p));
  const [fixture,labels,predictions]=inputs.map(b=>JSON.parse(b.toString("utf8")));
  const result=score(fixture,labels,predictions);
  result.input_sha256=Object.fromEntries(["fixture","labels","predictions"].map((k,i)=>[k,crypto.createHash("sha256").update(inputs[i]).digest("hex")]));
  console.log(JSON.stringify(result,null,2));
 }else throw Error("Use self-test or calculate-after-human-review fixture.json adjudicated-labels.json predictions.json");
 }catch(e){console.error(e.message);process.exitCode=1}
}
