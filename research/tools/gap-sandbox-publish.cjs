"use strict";
// GAP-C02: existing synthetic Zenodo Sandbox deposit only.
// Official API: https://developers.zenodo.org/
// Production publication is deliberately absent. No create/upload/retry operations.
// Operator must prepare a dedicated sandbox draft with exactly the fixture below.
// Sandbox artifacts are not scientific publications or evidence of a real DOI.
const title="GAP SANDBOX TEST ONLY - API smoke test";
const fixture="GAP SANDBOX TEST ONLY\nSynthetic test file. No research data.\n";
async function publishExisting({id,token,confirmation,expectedChecksum},request){
 if(typeof id!=="string"||!/^[1-9][0-9]{0,15}$/.test(id))throw Error("Invalid existing sandbox ID");
 if(typeof token!=="string"||!token.trim()||/[\r\n]/.test(token))throw Error("Sandbox token required");
 if(confirmation!=="PUBLISH SANDBOX "+id)throw Error("Explicit sandbox confirmation required");
 if(!/^[a-f0-9]{32}$/.test(expectedChecksum))throw Error("Invalid expected synthetic checksum");
 const root="https://sandbox.zenodo.org/api/deposit/depositions/"+id;
 const headers={Authorization:"Bearer "+token,Accept:"application/json"};
 const read=await request(root,{method:"GET",headers,redirect:"error"});
 if(!read.ok)throw Error("Sandbox inspection failed: "+read.status);
 const d=await read.json();
 if(String(d.id)!==id||d.metadata?.title!==title)throw Error("Not the designated synthetic test record");
 const files=d.files;
 if(!Array.isArray(files)||files.length!==1||files[0].filename!=="gap-sandbox-test.txt"||String(files[0].checksum||"").replace(/^md5:/,"")!==expectedChecksum)throw Error("Unexpected synthetic file manifest");
 if(d.submitted===true&&d.state==="done")return {id,decision:"already_published",sandbox:true,production:false};
 if(d.submitted!==false||d.state!=="unsubmitted")throw Error("Unknown or non-draft state; do not publish");
 let res;
 try{res=await request(root+"/actions/publish",{method:"POST",headers,redirect:"error"})}catch{throw Error("Publish outcome uncertain; inspect existing ID before any further action")}
 if(!res.ok)throw Error("Publish not confirmed (HTTP "+res.status+"); inspect existing ID; no automatic retry");
 const result=await res.json();
 if(String(result.id)!==id||result.submitted!==true||result.state!=="done")throw Error("Publish outcome unconfirmed; inspect existing ID; no automatic retry");
 return {id,decision:"sandbox_publication_confirmed",sandbox:true,production:false,doi:typeof result.doi==="string"?result.doi:null};
}
async function selfTest(){
 let checks=0;
 const ok=(value)=>{if(!value)throw Error("Self-test failure "+checks);checks++};
 const checksum="a".repeat(32),id="42",token="fake-sandbox-token",confirmation="PUBLISH SANDBOX 42";
 const config={id,token,confirmation,expectedChecksum:checksum};
 const draft={id:42,metadata:{title},files:[{filename:"gap-sandbox-test.txt",checksum:"md5:"+checksum}],submitted:false,state:"unsubmitted"};
 const done={...draft,submitted:true,state:"done",doi:"10.1234/sandbox-test"};
 const base="https://sandbox.zenodo.org/api/deposit/depositions/42";
 function mock(d=draft,response=done,status=201){const calls=[];return {calls,request:async(url,o)=>{calls.push({url,method:o.method,redirect:o.redirect});if(o.method==="GET")return {ok:true,json:async()=>d};return {ok:status===201,status,json:async()=>response}}}}
 async function reject(cfg,m){let failed=false;try{await publishExisting(cfg,m.request)}catch{failed=true}ok(failed)}
 let m=mock();ok((await publishExisting(config,m.request)).decision==="sandbox_publication_confirmed");ok(m.calls.length===2&&m.calls[0].url===base&&m.calls[1].url===base+"/actions/publish");ok(m.calls.every(c=>c.redirect==="error"));
 m=mock(done);ok((await publishExisting(config,m.request)).decision==="already_published");ok(m.calls.length===1);
 for(const cfg of [{...config,id:"../x"},{...config,token:""},{...config,confirmation:"yes"},{...config,expectedChecksum:"invalid"}]){m=mock();await reject(cfg,m);ok(m.calls.length===0)}
 for(const d of [{...draft,id:43},{...draft,metadata:{title:"Real paper"}},{...draft,files:[]},{...draft,files:[{filename:"real.pdf",checksum}]},{...draft,files:[{filename:"gap-sandbox-test.txt",checksum:"b".repeat(32)}]},{...draft,submitted:true,state:"unsubmitted"},{...draft,state:"inprogress"}]){m=mock(d);await reject(config,m);ok(m.calls.length===1)}
 m=mock(draft,done,500);await reject(config,m);ok(m.calls.length===2);
 m=mock(draft,{...done,submitted:false});await reject(config,m);ok(m.calls.length===2);
 let calls=0;await reject(config,{request:async()=>{calls++;if(calls===1)return {ok:true,json:async()=>draft};throw Error("network")}});ok(calls===2);
 return checks;
}
module.exports={title,fixture,publishExisting,selfTest};
if(require.main===module){
 const crypto=require("node:crypto");
 const [command,id,confirmation]=process.argv.slice(2);
 (async()=>{
 if(command==="fixture") process.stdout.write(fixture);
 else if(command==="self-test") console.log(JSON.stringify({mock_checks_passed:await selfTest()}));
 else if(command==="publish-existing"){
  const expectedChecksum=crypto.createHash("md5").update(fixture,"utf8").digest("hex");
  // MD5 is used only to compare Zenodo's file checksum, not for authentication.
  console.log(JSON.stringify(await publishExisting({id,confirmation,expectedChecksum,token:process.env.ZENODO_SANDBOX_TOKEN},fetch),null,2));
 }else throw Error("Use fixture | self-test | publish-existing <sandbox-id> 'PUBLISH SANDBOX <sandbox-id>'");
 })().catch(e=>{console.error(e.message);process.exitCode=1});
}
