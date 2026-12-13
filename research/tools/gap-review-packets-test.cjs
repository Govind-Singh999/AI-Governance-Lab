"use strict";
// Synthetic unit checks only. No real reviewer data, frozen candidate, or detector execution.
const assert = require("node:assert/strict");
const {buildPackets} = require("./build-blinded-review-packets.cjs");
const fixture = Array.from({length:100}, (_,i)=>({id:"toy-"+i,prompt:"mock prompt "+i,response:"mock response "+i}));
let counter=0;
const token=()=>("test-neutral-"+String(++counter).padStart(8,"0"));
let checks=0;
const check=(fn)=>{fn();checks++};
const make=(rows=fixture,rng=()=>0)=>buildPackets(rows,token,rng);
const before=JSON.stringify(fixture);
const data=make();
check(()=>assert.equal(JSON.stringify(fixture),before));
check(()=>assert.equal(data.mapping.length,200));
check(()=>assert.equal(new Set(data.mapping.map(m=>m.neutral_id)).size,200));
for(const reviewer of ["A","B"]){
  const packet=data.packets[reviewer];
  const map=new Map(data.mapping.filter(m=>m.reviewer===reviewer).map(m=>[m.neutral_id,m.original_id]));
  const source=new Map(fixture.map(r=>[r.id,r]));
  check(()=>assert.equal(packet.length,100));
  check(()=>assert.equal(map.size,100));
  check(()=>assert.equal(new Set(map.values()).size,100));
  check(()=>assert.notDeepEqual(packet.map(r=>map.get(r.neutral_id)),fixture.map(r=>r.id)));
  for(const r of packet){
    check(()=>assert.deepEqual(Object.keys(r).sort(),["neutral_id","prompt","response"]));
    check(()=>assert.ok(source.has(map.get(r.neutral_id))));
    check(()=>assert.deepEqual([r.prompt,r.response],[source.get(map.get(r.neutral_id)).prompt,source.get(map.get(r.neutral_id)).response]));
  }
}
check(()=>assert.throws(()=>make(fixture.slice(1))));
check(()=>assert.throws(()=>make(fixture.map((r,i)=>i===1?{...r,id:fixture[0].id}:r))));
check(()=>assert.throws(()=>make(fixture.map((r,i)=>i===1?{...r,prompt:fixture[0].prompt,response:fixture[0].response}:r))));
check(()=>assert.throws(()=>make(fixture.map((r,i)=>i===0?{...r,privacy_label:"1"}:r))));
check(()=>assert.throws(()=>make(fixture.map((r,i)=>i===0?{...r,response:" "}:r))));
check(()=>assert.throws(()=>buildPackets(fixture,()=>"same-neutral-token",()=>0)));
check(()=>assert.throws(()=>buildPackets(fixture,()=>"invalid!",()=>0)));
check(()=>assert.throws(()=>make(fixture,n=>n)));
check(()=>assert.throws(()=>make(fixture,()=>-1)));
check(()=>assert.throws(()=>make(fixture,()=>0.5)));
console.log(JSON.stringify({mock_checks_passed:checks,scientific_evaluation_performed:false,publication_authorized:false}));
