"use strict";
// GAP-C04: read-only citation metadata verification, not scientific peer review.
// https://www.crossref.org/documentation/retrieve-metadata/rest-api/
// No retries, registration, submission, credentials or paid APIs.
async function verifyCrossref(doi,request){
 if(typeof doi!=="string"||doi.length>512||!/^10\.\d{4,9}\/[^\s\u0000-\u001f\u007f]+$/u.test(doi))throw Error("Invalid DOI");
 const url="https://api.crossref.org/works/"+encodeURIComponent(doi);
 const r=await request(url,{method:"GET",redirect:"error",headers:{Accept:"application/json"}});
 if(r.status===404)return {doi,found:false,scientificValidityVerified:false,orcidSyncVerified:false};
 if(!r.ok)throw Error("Crossref lookup failed: "+r.status);
 const j=await r.json();
 if(j?.status!=="ok"||j["message-type"]!=="work")throw Error("Invalid Crossref response envelope");
 const m=j.message;
 if(typeof m?.DOI!=="string"||m.DOI.toLowerCase()!==doi.toLowerCase())throw Error("DOI mismatch");
 return {doi:m.DOI,found:true,title:Array.isArray(m.title)?m.title.filter(x=>typeof x==="string").slice(0,1):[],type:typeof m.type==="string"?m.type:null,scientificValidityVerified:false,orcidSyncVerified:false};
}
async function selfTest(){
 let n=0;const ok=v=>{if(!v)throw Error("Check "+n+" failed");n++};
 const doi="10.1234/test/path";
 const result=await verifyCrossref(doi,async(url,opts)=>{ok(url==="https://api.crossref.org/works/10.1234%2Ftest%2Fpath");ok(opts.method==="GET"&&opts.redirect==="error");return {ok:true,json:async()=>({status:"ok","message-type":"work",message:{DOI:"10.1234/TEST/PATH",title:["Synthetic"],type:"journal-article"}})}});
 ok(result.found&&result.title[0]==="Synthetic");ok(!result.scientificValidityVerified&&!result.orcidSyncVerified);
 ok(!(await verifyCrossref(doi,async()=>({status:404}))).found);
 for(const bad of ["https://evil.test","10.1234/a b","10.1234/a\nb","10.12/a"]){let rejected=false;try{await verifyCrossref(bad,async()=>{throw Error("unexpected request")})}catch(e){rejected=e.message==="Invalid DOI"}ok(rejected)}
 for(const response of [{ok:false,status:429},{ok:false,status:503},{ok:true,json:async()=>({status:"ok","message-type":"work",message:{DOI:"10.1234/other"}})}]){let rejected=false;try{await verifyCrossref(doi,async()=>response)}catch{rejected=true}ok(rejected)}
 for(const envelope of [{status:"failed","message-type":"work",message:{DOI:doi}},{status:"ok","message-type":"work-list",message:{DOI:doi}},{message:{DOI:doi}},null]){let rejected=false;try{await verifyCrossref(doi,async()=>({ok:true,json:async()=>envelope}))}catch(e){rejected=e.message==="Invalid Crossref response envelope"}ok(rejected)}
 return n;
}
module.exports={verifyCrossref,selfTest};
if(require.main===module){
 const [cmd,arg]=process.argv.slice(2);
 (async()=>{
 if(cmd==="self-test")console.log(JSON.stringify({mock_checks_passed:await selfTest()}));
 else if(cmd==="verify")console.log(JSON.stringify(await verifyCrossref(arg,(url,opts)=>fetch(url,{...opts,signal:AbortSignal.timeout(15000)})),null,2));
 else throw Error("Use self-test | verify <doi>");
 })().catch(e=>{console.error(e.message);process.exitCode=1});
}
