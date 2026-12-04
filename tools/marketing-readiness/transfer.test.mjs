import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {mkdtempSync,rmSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {openOutbox} from "./outbox.mjs";
import {privateSpool,dispatchIsolated} from "./transfer.mjs";
const sha=b=>createHash("sha256").update(b).digest("hex");
function fixture(t){
 const root=mkdtempSync(join(tmpdir(),"marketing-private-"));
 const dir=join(root,"private");
 let time=Date.now();
 const outbox=openOutbox(join(root,"queue.db"),{now:()=>time,accounts:{instagram:"8123000000000111",facebook:"8123000000000222"}});
 t.after(()=>{outbox.close();rmSync(root,{recursive:true,force:true});});
 const spool=privateSpool(dir),bytes=Buffer.from("isolated test media"),caption="טורי";
 const manifest={job:"tori-test",product:"tori",locale:"he",expires:time+60000,asset:sha(bytes),caption:sha(caption),accounts:{instagram:"8123000000000111",facebook:"8123000000000222"}};
 return {dir,outbox,spool,bytes,caption,manifest,advance:ms=>{time+=ms;}};
}
test("verified private render to two platform receipts, without duplicate send",async t=>{
 const f=fixture(t),{spool,outbox,manifest}=f;
 await spool.put(f.bytes,manifest.asset);
 outbox.stage(manifest);outbox.pause(false);
 let calls=0;
 const fixturePublisher={send:async({bytes})=>{assert.deepEqual(bytes,f.bytes);calls++;return {provider:"831"};},verify:async({provider,platform})=>({provider,account:manifest.accounts[platform],link:platform==="instagram"?"https://www.instagram.com/reel/Test/":"https://www.facebook.com/reel/831/"})};
 const dispatch=platform=>dispatchIsolated({...f,job:manifest.job,platform,fixturePublisher});
 assert.equal((await dispatch("instagram")).status,"published");
 assert.equal((await dispatch("facebook")).status,"published");
 assert.equal((await dispatch("instagram")).status,"no-claim");
 assert.equal(calls,2);
});
test("wrong locale, account, expiry, corrupted bytes and duplicate cadence fail closed",async t=>{
 const f=fixture(t),{spool,outbox,manifest,advance,dir}=f;
 assert.throws(()=>outbox.stage({...manifest,product:"sportreel"}),/unapproved/);
 assert.throws(()=>outbox.stage({...manifest,accounts:{...manifest.accounts,facebook:"123456789"}}),/unapproved/);
 await assert.rejects(spool.put(Buffer.from("wrong"),manifest.asset),/digest/);
 await spool.put(f.bytes,manifest.asset);
 outbox.stage(manifest);outbox.pause(false);
 writeFileSync(join(dir,manifest.asset),"corrupt");
 await assert.rejects(dispatchIsolated({...f,job:manifest.job,platform:"instagram",fixturePublisher:{send:()=>assert.fail("unexpected send")}}),/integrity/);
 assert.equal(outbox.get(manifest.job).find(r=>r.platform==="instagram").state,"queued");
 assert.ok(outbox.claim(manifest.job,"instagram"));
 const next={...manifest,job:"tori-other",asset:"c".repeat(64)};
 outbox.stage(next);assert.equal(outbox.claim(next.job,"instagram"),undefined);
 advance(60001);assert.equal(outbox.claim(next.job,"facebook"),undefined);
});
test("lost network response is held, not retried",async t=>{
 const f=fixture(t),{spool,outbox,manifest}=f;
 await spool.put(f.bytes,manifest.asset);outbox.stage(manifest);outbox.pause(false);
 let calls=0;
 const input={...f,job:manifest.job,platform:"facebook",fixturePublisher:{send:async()=>{calls++;throw Error("lost response");}}};
 assert.equal((await dispatchIsolated(input)).status,"ambiguous");
 assert.equal((await dispatchIsolated(input)).status,"no-claim");
 assert.equal(calls,1);
});
