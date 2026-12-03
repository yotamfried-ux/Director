const definitionKeys=["product","locale","platform","objective","metricDefinition","ageHours","experimentId"];
export function evaluate(plan, comparisons) {
 const hold=(reason)=>({action:"hold",reason,n:comparisons?.length??0});
 if(!plan?.preregistered||!Array.isArray(plan?.changedFields)||plan.changedFields.length!==1||!plan?.assignmentProtocol||![48,168].includes(plan?.ageHours)) return hold("invalid_experiment_plan");
 if(!Array.isArray(comparisons)||comparisons.length<6) return hold("not_enough_independent_pairs");
 if(comparisons.length>40) return hold("segment_instead_of_pooling_incompatible_windows");
 const ids=new Set(),blocks=new Set(),assignments=new Set();
 const deltas=[];
 for(const {control,variant,block,assignmentReceipt} of comparisons){
  if(!block||!control||!variant||block!==control.block||block!==variant.block||blocks.has(block)||!assignmentReceipt||assignments.has(assignmentReceipt)) return hold("not_matched");
  blocks.add(block);assignments.add(assignmentReceipt);
  for(const a of [control,variant]){
   if(!a.verifiedByProvider||!a.providerId||ids.has(a.providerId)||!definitionKeys.every(k=>a[k]!==undefined&&a[k]===plan[k])) return hold("unverified_mixed_or_reused_observation");
   const actualHours=(Date.parse(a.measuredAt)-Date.parse(a.publishedAt))/3600000;
   if(!Number.isFinite(actualHours)||Math.abs(actualHours-plan.ageHours)>(plan.ageHours===48?2:4)) return hold("observation_age_mismatch");
   if(!Number.isSafeInteger(a.reach)||a.reach<150||!Number.isSafeInteger(a.actions)||a.actions<0||a.actions>a.reach) return hold("unknown_or_immature_metrics");
   ids.add(a.providerId);
  }
  if(control.actions+variant.actions<8) return hold("too_few_measured_actions");
  deltas.push(variant.actions/variant.reach-control.actions/control.reach);
 }
 const nonzero=deltas.filter(x=>x!==0);
 if(nonzero.length<6) return hold("not_enough_informative_pairs");
 const wins=nonzero.filter(d=>d>0).length;
 let comb=1,tail=0;
 for(let i=0;i<=nonzero.length;i++){
  if(i>=wins) tail+=comb;
  comb=comb*(nonzero.length-i)/(i+1);
 }
 const p=tail*Math.pow(.5,nonzero.length);
 const sorted=[...deltas].sort((x,y)=>x-y);
 const middle=Math.floor(sorted.length/2);
 const typicalDelta=sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2;
 if(typicalDelta<.005||p>.05) return {...hold("benefit_not_supported"),p,typicalDelta};
 return {action:"independent_retest",n:nonzero.length,wins,p,typicalDelta,change:plan.changedFields[0],publicationAuthority:false};
}
