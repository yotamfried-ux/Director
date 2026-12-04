import {openOutbox} from "./outbox.mjs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
const manifest={job:"tori-demo-v2",product:"tori",locale:"he",expires:Date.now()+3600000,asset:"a".repeat(64),caption:"b".repeat(64),accounts:{instagram:"8123000000000111",facebook:"8123000000000222"}};
test("publication takes one durable guarded claim; failures cannot trigger another send",t=>{
 const root=mkdtempSync(join(tmpdir(),"marketing-"));
 const a=openOutbox(join(root,"state.db"),{accounts:manifest.accounts}),b=openOutbox(join(root,"state.db"),{accounts:manifest.accounts});
 t.after(()=>{a.close();b.close();rmSync(root,{recursive:true,force:true})});
 assert.equal(a.stage(manifest).length,2);assert.equal(b.stage(manifest).length,2);
 assert.throws(()=>b.stage({...manifest,locale:"en"}),/unapproved/);
 assert.throws(()=>b.stage({...manifest,job:"tori-demo-v3"}),/UNIQUE/);
 assert.equal(a.get("tori-demo-v3").length,0);
 assert.equal(a.claim(manifest.job,"instagram"),undefined);
 assert.equal(a.claim(manifest.job,"facebook"),undefined);
 a.pause(false);
 const ig=a.claim(manifest.job,"instagram");assert.equal(ig.state,"sending");assert.equal(b.claim(manifest.job,"instagram"),undefined);
 const fb=b.claim(manifest.job,"facebook");assert.equal(fb.state,"sending");
 assert.equal(a.receive(manifest.job,"instagram","stale-attempt","4815"),undefined);
 assert.equal(a.receive(manifest.job,"instagram",ig.claim,"4815").state,"accepted");
 assert.equal(b.confirm(manifest.job,"instagram",ig.claim,"4815","https://www.instagram.com/reel/Test","not-the-account"),undefined);
 assert.equal(b.confirm(manifest.job,"instagram",ig.claim,"4815","https://lookalike.example/reel/Test",manifest.accounts.instagram),undefined);
 assert.equal(b.confirm(manifest.job,"instagram",ig.claim,"4815","https://www.instagram.com/reel/Test",manifest.accounts.instagram).state,"published");
 assert.equal(a.uncertain(manifest.job,"facebook",fb.claim).state,"ambiguous");
 assert.equal(a.claim(manifest.job,"facebook"),undefined);
 assert.equal(b.claim(manifest.job,"instagram"),undefined);
});
test("two independent workers racing for the same post yield exactly one network authority",async t=>{
 const { Worker } = await import("node:worker_threads");
 const root=mkdtempSync(join(tmpdir(),"marketing-race-"));const path=join(root,"state.db");
 const db=openOutbox(path,{accounts:manifest.accounts});t.after(()=>{db.close();rmSync(root,{recursive:true,force:true})});
 db.stage(manifest);db.pause(false);
 const gate=new SharedArrayBuffer(8);
 const ids=await Promise.all([1,2].map(()=>new Promise((resolve,reject)=>{
  const worker=new Worker(new URL("./race-worker.mjs",import.meta.url),{workerData:{path,job:manifest.job,gate,accounts:manifest.accounts}});
  worker.once("message",resolve);worker.once("error",reject);worker.once("exit",code=>{if(code)reject(Error("worker exit "+code))});
 })));
 assert.equal(ids.filter(Boolean).length,1);
 assert.equal(db.get(manifest.job).find(x=>x.platform==="facebook").state,"queued");
});

test("persistent storage cannot reopen under different platform accounts",t=>{
 const root=mkdtempSync(join(tmpdir(),"marketing-binding-"));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const path=join(root,"state.db");
 openOutbox(path,{accounts:manifest.accounts}).close();
 assert.throws(()=>openOutbox(path,{accounts:{...manifest.accounts,facebook:"8123999999999999"}}),/different verified account/);
 openOutbox(path,{accounts:manifest.accounts}).close();
});
