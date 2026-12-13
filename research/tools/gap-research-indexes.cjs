"use strict";
// GAP01: read-only exact DOI lookup; no account, credential, paid plan or submission.
// One request per invocation, no automatic retries; stop at quota/rate limits.
// https://help.openalex.org/api/ and https://api.semanticscholar.org/api-docs/
// Metadata match is not proof of authorship, peer review, or comprehensive indexing.
async function lookup(provider,doi,request){
 if(!["openalex","semantic-scholar"].includes(provider))throw Error("Unsupported index");
 if(typeof doi!=="string"||doi.length>400||!/^10\.\d{4,9}\/[!-~]+$/.test(doi)||/[^\x21-\x7e]|[?#\\]/.test(doi))throw Error("Invalid DOI");
 const canonical=doi.toLowerCase();
 const url=provider==="openalex"?"https://api.openalex.org/works/"+encodeURIComponent("https://doi.org/"+canonical):"https://api.semanticscholar.org/graph/v1/paper/"+encodeURIComponent("DOI:"+canonical)+"?fields=paperId,title,externalIds,year";
 const response=await request(url,{method:"GET",redirect:"error",headers:{Accept:"application/json"},...(typeof AbortSignal!=="undefined"?{signal:AbortSignal.timeout(12000)}:{})});
 if(response.status===404)return {provider,doi:canonical,status:"not_found"};
 if(response.status===429||response.status===402)return {provider,doi:canonical,status:"quota_or_rate_limit_stop"};
 if(!response.ok)throw Error("Index request failed: "+response.status);
 const j=await response.json();
 if(!j||typeof j!=="object"||Array.isArray(j))throw Error("Invalid index record");
 const actual=provider==="openalex"?(typeof j.doi==="string"?j.doi.replace(/^https:\/\/doi\.org\//i,""):null):j.externalIds?.DOI;
 if(typeof actual!=="string"||actual.toLowerCase()!==canonical)throw Error("Returned DOI mismatch");
 const id=provider==="openalex"?j.id:j.paperId;
 if(typeof id!=="string"||!id.trim()||id!==id.trim())throw Error("Missing or malformed index record ID");
 const year=(provider==="openalex"?j.publication_year:j.year)??null;
 if(year!==null&&(!Number.isInteger(year)||year<1||year>9999))throw Error("Invalid publication year");
 return {provider,doi:canonical,status:"metadata_match",record_id:id,title:typeof j.title==="string"?j.title:null,publication_year:year,peer_review_verified:false,author_identity_verified:false};
}
async function selfTest(){
 let n=0;const ok=x=>{if(!x)throw Error("check "+n);n++};
 const doi="10.1234/example",oa={doi:"https://doi.org/"+doi,id:"https://openalex.org/W123",title:"Synthetic",publication_year:2026},ss={externalIds:{DOI:doi},paperId:"test-paper",title:"Synthetic",year:2026};
 const mock=(data,status=200)=>{const calls=[];return {calls,request:async(url,opts)=>{calls.push({url,opts});return {status,ok:status===200,json:async()=>data}}}};
 for(const [provider,data,host] of [["openalex",oa,"api.openalex.org"],["semantic-scholar",ss,"api.semanticscholar.org"]]){
 let m=mock(data);const x=await lookup(provider,doi.toUpperCase(),m.request);ok(x.status==="metadata_match");ok(x.doi===doi);ok(x.peer_review_verified===false&&x.author_identity_verified===false);ok(m.calls.length===1&&m.calls[0].url.startsWith("https://"+host+"/"));ok(m.calls[0].opts.method==="GET"&&m.calls[0].opts.redirect==="error");
 for(const status of [404,429,402]){m=mock({},status);const y=await lookup(provider,doi,m.request);ok(y.status===(status===404?"not_found":"quota_or_rate_limit_stop"));ok(m.calls.length===1)}
 }
 for(const [provider,d] of [["bad",doi],["openalex","https://example.org"],["openalex","10.1234/a?x"],["semantic-scholar","10.1234/a#b"]]){let m=mock(oa),failed=false;try{await lookup(provider,d,m.request)}catch{failed=true}ok(failed&&m.calls.length===0)}
 for(const [provider,data] of [["openalex",{...oa,doi:"https://doi.org/10.1234/wrong"}],["semantic-scholar",{...ss,paperId:null}]]){let failed=false;try{await lookup(provider,doi,mock(data).request)}catch{failed=true}ok(failed)}
 for(const provider of ["openalex","semantic-scholar"]){
 for(const d of [doi+"\n",doi+"\r"]){let m=mock(oa),failed=false;try{await lookup(provider,d,m.request)}catch{failed=true}ok(failed&&m.calls.length===0)}
 for(const id of [" "," padded "]){const data=provider==="openalex"?{...oa,id}:{...ss,paperId:id};let failed=false;try{await lookup(provider,doi,mock(data).request)}catch{failed=true}ok(failed)}
 }
 for(const [provider,data,key] of [["openalex",oa,"publication_year"],["semantic-scholar",ss,"year"]]){
 for(const year of [{unverified:"2026"},"2026",2026.5,0,-1,10000]){let failed=false;try{await lookup(provider,doi,mock({...data,[key]:year}).request)}catch(e){failed=e.message==="Invalid publication year"}ok(failed)}
 for(const year of [2026,null,undefined]){const x=await lookup(provider,doi,mock({...data,[key]:year}).request);ok(x.publication_year===(year??null))}
 for(const bad of [null,[]]){let failed=false;try{await lookup(provider,doi,mock(bad).request)}catch(e){failed=e.message==="Invalid index record"}ok(failed)}
 }
 let failed=false;try{await lookup("openalex",doi,mock({...oa,doi:42}).request)}catch(e){failed=e.message==="Returned DOI mismatch"}ok(failed);
 return n;
}
module.exports={lookup,selfTest};
if(require.main===module){
 const [provider,doi]=process.argv.slice(2);
 (async()=>{if(provider==="self-test")console.log(JSON.stringify({mock_checks_passed:await selfTest()}));else console.log(JSON.stringify(await lookup(provider,doi,fetch),null,2))})().catch(e=>{console.error(e.message);process.exitCode=1});
}
