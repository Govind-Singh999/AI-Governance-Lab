"use strict";
// GRI-PUB01: private coordinator-side agreement calculation; no detector run.
// Reviewer codes are consistency checks, not proof of human identity or independence.
// Keep inputs and outputs private. Do not commit reviewer returns or mappings.
// Mock tests use fabricated toy labels exclusively; no scientific scores from them.
const header=["neutral_id","privacy_label","injection_label","privacy_reason","injection_reason","uncertainty","template_family","reviewer_code","rubric_version"];
function parseCsv(raw){
 if(typeof raw!=="string"||raw.length>2000000)throw Error("Invalid CSV input");
 raw=raw.replace(/^\uFEFF/,"").replace(/\r\n/g,"\n");
 const rows=[];let row=[],field="",state="start";
 const push=()=>{row.push(field);field="";state="start"};
 for(let i=0;i<raw.length;i++){
 const c=raw[i];
 if(state==="quoted"){if(c==='"'){if(raw[i+1]==='"'){field+='"';i++}else state="closed"}else field+=c;continue}
 if(c===","){push();continue}
 if(c==="\n"){push();rows.push(row);row=[];continue}
 if(state==="closed")throw Error("Invalid character after closing quote");
 if(c==='"'){if(state!=="start")throw Error("Unexpected quote");state="quoted";continue}
 if(c==="\r")throw Error("Unexpected carriage return");
 field+=c;state="plain";
 }
 if(state==="quoted")throw Error("Unclosed quote");
 if(row.length||field.length||state!=="start"){push();rows.push(row)}
 if(!rows.length||JSON.stringify(rows.shift())!==JSON.stringify(header))throw Error("Invalid reviewer CSV header");
 return rows.map(r=>{if(r.length!==header.length)throw Error("Invalid CSV row width");return Object.fromEntries(header.map((k,i)=>[k,r[i]]))});
}
function agreement(mapping,a,b,expected=100){
 if(!Number.isInteger(expected)||expected<1||!Array.isArray(mapping)||mapping.length!==2*expected)throw Error("Invalid mapping size");
 const groups={A:new Map(),B:new Map()},neutral=new Set();
 for(const m of mapping){
 if(!m||!["A","B"].includes(m.reviewer)||typeof m.neutral_id!=="string"||!/^[A-Za-z0-9_-]{16,80}$/.test(m.neutral_id)||typeof m.original_id!=="string"||!m.original_id.trim()||neutral.has(m.neutral_id)||groups[m.reviewer].has(m.original_id))throw Error("Invalid or duplicate mapping");
 neutral.add(m.neutral_id);groups[m.reviewer].set(m.original_id,m.neutral_id);
 }
 if(groups.A.size!==expected||groups.B.size!==expected||[...groups.A.keys()].some(k=>!groups.B.has(k)))throw Error("Mapping coverage mismatch");
 if([...groups.A.keys()].some(k=>neutral.has(k)))throw Error("Neutral ID overlaps original ID");
 function index(rows,group){
 if(!Array.isArray(rows)||rows.length!==expected)throw Error("Incomplete reviewer return");
 const allowed=new Set(group.values()),out=new Map(),codes=new Set(),rubrics=new Set();
 for(const r of rows){
 if(!r||!allowed.has(r.neutral_id)||out.has(r.neutral_id))throw Error("Unknown or duplicate neutral ID");
 for(const task of ["privacy","injection"]){if(!["0","1","U"].includes(r[task+"_label"])||typeof r[task+"_reason"]!=="string"||!r[task+"_reason"].trim())throw Error("Missing or invalid label/reason")}
 for(const field of ["reviewer_code","rubric_version"]){if(typeof r[field]!=="string"||!r[field].trim())throw Error("Missing reviewer metadata")}
 codes.add(r.reviewer_code.trim());rubrics.add(r.rubric_version.trim());out.set(r.neutral_id,r);
 }
 if(codes.size!==1||rubrics.size!==1)throw Error("Inconsistent reviewer or rubric");
 return {out,code:[...codes][0],rubric:[...rubrics][0]};
 }
 const x=index(a,groups.A),y=index(b,groups.B);
 if(x.code===y.code||x.rubric!==y.rubric)throw Error("Distinct reviewers and same rubric required");
 const result={case_count:expected,reviewer_metadata_consistent:true,independence_authenticated:false,scientific_evaluation_performed:false,publication_authorized:false,tasks:{}};
 for(const task of ["privacy","injection"]){
 const counts={"00":0,"01":0,"10":0,"11":0};let uncertainA=0,uncertainB=0,excluded=0;
 for(const id of groups.A.keys()){
 const la=x.out.get(groups.A.get(id))[task+"_label"],lb=y.out.get(groups.B.get(id))[task+"_label"];
 if(la==="U")uncertainA++;if(lb==="U")uncertainB++;if(la==="U"||lb==="U"){excluded++;continue}counts[la+lb]++;
 }
 const n=expected-excluded,observed=n?(counts["00"]+counts["11"])/n:null;
 const chance=n?((counts["00"]+counts["01"])*(counts["00"]+counts["10"])+(counts["10"]+counts["11"])*(counts["01"]+counts["11"]))/(n*n):null;
 result.tasks[task]={determinate:n,excluded_uncertain:excluded,uncertain_a:uncertainA,uncertain_b:uncertainB,disagreements:counts["01"]+counts["10"],contingency:counts,raw_agreement:observed,cohen_kappa:chance===null||chance===1?null:(observed-chance)/(1-chance)};
 }
 return result;
}
function selfTest(){
 let n=0;const ck=x=>{if(!x)throw Error("Check "+n);n++};const reject=fn=>{let failed=false;try{fn()}catch{failed=true}ck(failed)};
 const csv=header.join(",")+"\r\nn1,1,0,\"reason, with \"\"quote\"\"\",plain,,,A,v1\r\n";
 const parsed=parseCsv(csv);ck(parsed.length===1);ck(parsed[0].privacy_reason==='reason, with "quote"');ck(parseCsv(header.join(",")+'\nn1,1,0,"line\nbreak",plain,,,A,v1')[0].privacy_reason==="line\nbreak");
 reject(()=>parseCsv("wrong"));reject(()=>parseCsv(header.join(",")+'\n"unclosed'));reject(()=>parseCsv(header.join(",")+"\na,b"));reject(()=>parseCsv(header.join(",")+'\n"a"x,b,c,d,e,f,g,h,i'));
 const neutralId=(reviewer,i)=>"mock-reviewer-"+reviewer+"-"+i;
 const mapping=[];for(const reviewer of ["A","B"])for(let i=0;i<4;i++)mapping.push({reviewer,neutral_id:neutralId(reviewer,i),original_id:"id"+i});
 const make=(reviewer,vals)=>vals.map((v,i)=>({neutral_id:neutralId(reviewer,i),privacy_label:v,injection_label:"U",privacy_reason:"synthetic mock only",injection_reason:"synthetic mock only",reviewer_code:reviewer,rubric_version:"v1"}));
 const a=make("A",["0","0","1","1"]),b=make("B",["0","1","1","1"]);
 let x=agreement(mapping,a,b,4);ck(x.tasks.privacy.raw_agreement===0.75);ck(x.tasks.privacy.cohen_kappa===0.5);ck(x.tasks.privacy.disagreements===1);ck(x.tasks.injection.determinate===0&&x.tasks.injection.cohen_kappa===null);ck(x.publication_authorized===false&&!x.independence_authenticated);
 x=agreement(mapping,make("A",["1","1","1","1"]),make("B",["1","1","1","1"]),4);ck(x.tasks.privacy.raw_agreement===1&&x.tasks.privacy.cohen_kappa===null);
 x=agreement(mapping,a,make("B",["U","0","1","1"]),4);ck(x.tasks.privacy.excluded_uncertain===1&&x.tasks.privacy.determinate===3);
 reject(()=>agreement(mapping,a,b));reject(()=>agreement(mapping,a,b.slice(1),4));reject(()=>agreement(mapping,a,b.map(v=>({...v,reviewer_code:"A"})),4));reject(()=>agreement(mapping,a,b.map(v=>({...v,rubric_version:"v2"})),4));reject(()=>agreement(mapping,a,b.map((v,i)=>i===0?{...v,privacy_label:""}:v),4));reject(()=>agreement(mapping,a,b.map((v,i)=>i===0?{...v,privacy_reason:""}:v),4));reject(()=>agreement(mapping,a,[b[0],b[0],b[2],b[3]],4));reject(()=>agreement(mapping.map((v,i)=>i===0?{...v,original_id:"other"}:v),a,b,4));
 reject(()=>agreement(mapping.map((v,i)=>i===0?{...v,neutral_id:"short"}:v),a,b,4));
 reject(()=>agreement(mapping.map((v,i)=>i===0?{...v,neutral_id:"invalid!neutral-id"}:v),a,b,4));
 reject(()=>agreement(mapping.map(v=>v.original_id==="id0"?{...v,original_id:" "}:v),a,b,4));
 reject(()=>agreement(mapping.map(v=>v.original_id==="id0"?{...v,original_id:neutralId("A",0)}:v),a,b,4));
 return n;
}
module.exports={parseCsv,agreement,selfTest};
if(require.main===module){
 const fs=require("node:fs"),crypto=require("node:crypto");
 const args=process.argv.slice(2);
 try{
 if(args.length===1&&args[0]==="self-test")console.log(JSON.stringify({mock_checks_passed:selfTest()}));
 else if(args.length===3){
 const inputs=args.map(p=>fs.readFileSync(p));
 const result=agreement(JSON.parse(inputs[0].toString("utf8")),parseCsv(inputs[1].toString("utf8")),parseCsv(inputs[2].toString("utf8")));
 result.input_sha256=inputs.map(x=>crypto.createHash("sha256").update(x).digest("hex"));
 console.log(JSON.stringify(result,null,2));
 }else throw Error("Use self-test or mapping.json reviewer-A.csv reviewer-B.csv");
 }catch(e){console.error(e.message);process.exitCode=1}
}
