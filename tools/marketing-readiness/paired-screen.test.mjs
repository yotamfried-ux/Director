import assert from "node:assert/strict";
import {test} from "node:test";
import {evaluate} from "./paired-screen.mjs";
const plan={product:"tori",locale:"he",platform:"instagram",objective:"demo-clicks",metricDefinition:"attributed-demo-clicks/unique-reach-v1",ageHours:48,experimentId:"tori-ig-he-hook-001",preregistered:true,assignmentProtocol:"matched-slot-randomized-variant-v1",changedFields:["hook"]};
const pairs=(n=8)=>Array.from({length:n},(_,i)=>{
 const block="matched-slot-"+i;
 const p={...plan,block,verifiedByProvider:true,reach:500,publishedAt:"2026-12-03T12:00:00.000Z",measuredAt:"2026-12-05T12:00:00.000Z"};
 return {block,assignmentReceipt:"randomized-"+i,control:{...p,providerId:"c-"+i,actions:9+i},variant:{...p,providerId:"v-"+i,actions:19+i}};
});
test("pilot-only inputs do not trigger optimization",()=>assert.equal(evaluate(plan,pairs(1)).reason,"not_enough_independent_pairs"));
test("crossing language, initial age, platform, or metric definition is blocked",()=>{
 for(const [k,value] of [["locale","en"],["ageHours",168],["platform","facebook"],["metricDefinition","different-v1"]]){
  const test=pairs(); test[0].variant[k]=value;
  assert.equal(evaluate(plan,test).reason,"unverified_mixed_or_reused_observation");
 }
});
test("zero is a provider-proven number, not a substitute for missing",()=>{
 const test=pairs();test[0].control.actions=undefined;
 assert.equal(evaluate(plan,test).reason,"unknown_or_immature_metrics");
 test[0].control.actions=0;
 assert.equal(evaluate(plan,test).action,"independent_retest");
});
test("the same post cannot appear in two pairs",()=>{
 const test=pairs();test[4].variant.providerId=test[0].variant.providerId;
 assert.equal(evaluate(plan,test).reason,"unverified_mixed_or_reused_observation");
});
test("the strongest eligible result calls for independent retest, not automatic rollout",()=>{
 const r=evaluate(plan,pairs());
 assert.equal(r.action,"independent_retest");assert.equal(r.p,1/256);assert.equal(r.publicationAuthority,false);
});
test("single-variable tests only",()=>{
 assert.equal(evaluate({...plan,changedFields:["hook","soundtrack"]},pairs()).reason,"invalid_experiment_plan");
});

test("reported age cannot override real timestamps",()=>{const x=pairs();x[0].variant.measuredAt="2026-12-06T12:00:00.000Z";assert.equal(evaluate(plan,x).reason,"observation_age_mismatch");});
