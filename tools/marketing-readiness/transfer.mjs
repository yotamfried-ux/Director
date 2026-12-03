import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Buffer } from "node:buffer";

const sha=b=>createHash("sha256").update(b).digest("hex");
const isHash=x=>/^[a-f0-9]{64}$/.test(x??"");
const max=32*1024*1024;

// This is private spool storage, not a public URL or transport to Meta.
export function privateSpool(dir) {
 return {
  async put(bytes, expected) {
   if(!Buffer.isBuffer(bytes)||!bytes.length||bytes.length>max||!isHash(expected)||sha(bytes)!==expected)throw Error("render bytes do not match reviewed digest");
   await mkdir(dir,{mode:0o700,recursive:true});
   try { await writeFile(join(dir,expected),bytes,{flag:"wx",mode:0o600}); }
   catch(e) { if(e.code!=="EEXIST")throw e; }
   await this.get(expected);
   return expected;
  },
  async get(expected) {
   if(!isHash(expected))throw Error("invalid digest");
   const b=await readFile(join(dir,expected));
   if(!b.length||b.length>max||sha(b)!==expected)throw Error("private media integrity failure");
   return b;
  }
 };
}

export async function dispatchIsolated({outbox,spool,fixturePublisher,job,platform,caption}) {
 const row=outbox.get(job).find(r=>r.platform===platform);
 if(!row || typeof caption!=="string" || sha(caption)!==row.caption)throw Error("caption mismatch");
 const bytes=await spool.get(row.asset);
 const claim=outbox.claim(job,platform);
 if(!claim)return {status:"no-claim"};
 let sent;
 try { sent=await fixturePublisher.send({job,platform,account:claim.account,bytes,caption}); }
 catch { outbox.uncertain(job,platform,claim.claim);return {status:"ambiguous"}; }
 let accepted;
 try { accepted=outbox.receive(job,platform,claim.claim,sent.provider); } catch {}
 if(!accepted){outbox.uncertain(job,platform,claim.claim);return {status:"ambiguous"};}
 let receipt;
 try {receipt=await fixturePublisher.verify({job,platform,provider:accepted.provider});} catch {}
 if(receipt?.provider!==accepted.provider)return {status:"accepted"};
 const confirmed=outbox.confirm(job,platform,claim.claim,receipt.provider,receipt.link,receipt.account);
 return confirmed?{status:"published",provider:confirmed.provider,link:confirmed.link}:{status:"accepted"};
}
