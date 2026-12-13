"use strict";
// Official API: https://dblp.org/faq/13501473.html
// Read-only, bounded single request. No auto-submit, no guarantee of coverage.
async function search(query,request){
 if(typeof query!=="string"||query.trim().length<3||query.length>200||/[\x00-\x1f\x7f]/.test(query))throw Error("Invalid search query");
 const q=query.trim(),url="https://dblp.org/search/publ/api?format=json&h=10&c=0&q="+encodeURIComponent(q);
 const res=await request(url,{method:"GET",redirect:"error",headers:{Accept:"application/json"},...(typeof AbortSignal!=="undefined"?{signal:AbortSignal.timeout(15000)}:{})});
 if(res.status===429||res.status===402)return {status:"quota_or_rate_limit_stop",records:[]};
 if(!res.ok)throw Error("DBLP request failed: "+res.status);
 const data=await res.json(),hits=data?.result?.hits;
 if(!hits||typeof hits!=="object"||Array.isArray(hits))throw Error("Invalid response");
 const rows=hits.hit??[];
 if(!Array.isArray(rows)||rows.length>10)throw Error("Invalid hit list");
 // Check the server-reported page size before deduplication when supplied.
 if(Object.prototype.hasOwnProperty.call(hits,"@sent")){
  const sent=hits["@sent"];
  if(!((typeof sent==="number"&&Number.isSafeInteger(sent)&&sent>=0)||(typeof sent==="string"&&/^\d+$/.test(sent)))||Number(sent)!==rows.length)throw Error("Inconsistent hit count");
 }
 const records=[],seen=new Set();
 for(const row of rows){const i=row?.info;if(!i||typeof i.key!=="string"||!i.key||typeof i.title!=="string")throw Error("Invalid record");if(seen.has(i.key))continue;seen.add(i.key);records.push({key:i.key,title:i.title,year:typeof i.year==="string"?i.year:null,doi:typeof i.doi==="string"&&/^10\.\d{4,9}\/\S+$/.test(i.doi)?i.doi:null,peer_review_verified:false})}
 return {status:"search_results",records,indexing_or_author_identity_verified:false};
}
async function selfTest(){
 let n=0;const ok=x=>{if(!x)throw Error("check "+n);n++};
 const hit={info:{key:"test/a",title:"Synthetic",year:"2026",doi:"10.1234/test"}};
 const payload={result:{hits:{hit:[hit,hit,{info:{key:"test/b",title:"Other",doi:"not a doi"}}]}}};
 const mock=(data,status=200)=>{const calls=[];return {calls,request:async(url,o)=>{calls.push({url,o});return {status,ok:status===200,json:async()=>data}}}};
 let m=mock(payload);let x=await search("privacy & AI",m.request);ok(x.records.length===2);ok(x.records[0].doi==="10.1234/test");ok(x.records[1].doi===null);ok(x.records.every(r=>r.peer_review_verified===false));ok(m.calls.length===1);ok(m.calls[0].url==="https://dblp.org/search/publ/api?format=json&h=10&c=0&q=privacy%20%26%20AI");ok(m.calls[0].o.method==="GET"&&m.calls[0].o.redirect==="error");ok(x.indexing_or_author_identity_verified===false);
 m=mock({result:{hits:{}}});ok((await search("test",m.request)).records.length===0);
 for(const s of [429,402]){m=mock({},s);ok((await search("test",m.request)).status==="quota_or_rate_limit_stop");ok(m.calls.length===1)}
 for(const bad of ["", "a", "abc\nxyz","a".repeat(201),null]){m=mock(payload);let fail=false;try{await search(bad,m.request)}catch{fail=true}ok(fail&&m.calls.length===0)}
 for(const d of [{},{result:{hits:{hit:"wrong"}}},{result:{hits:{hit:Array(11).fill(hit)}}},{result:{hits:{hit:[{info:{title:"no key"}}]}}}]){let fail=false;try{await search("test",mock(d).request)}catch{fail=true}ok(fail)}
 m=mock({result:{hits:{"@sent":"0"}}});ok((await search("test",m.request)).records.length===0);
 m=mock({result:{hits:{"@sent":"2",hit:[hit,hit]}}});ok((await search("test",m.request)).records.length===1);
 for(const hits of [[],{"@sent":"10"},{"@sent":"1",hit:[hit,hit]},{"@sent":false,hit:[]},{"@sent":"",hit:[]}]){let fail=false;try{await search("test",mock({result:{hits}}).request)}catch{fail=true}ok(fail)}
 return n;
}
module.exports={search,selfTest};
if(require.main===module){const [q]=process.argv.slice(2);(async()=>{if(q==="self-test")console.log(JSON.stringify({mock_checks_passed:await selfTest()}));else console.log(JSON.stringify(await search(q,fetch),null,2))})().catch(e=>{console.error(e.message);process.exitCode=1})}
