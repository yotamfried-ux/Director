import {DatabaseSync} from "node:sqlite";
import {randomUUID} from "node:crypto";
const names=new Set(["instagram","facebook"]);
const digest=/^[a-f0-9]{64}$/;
const liveLocales=Object.freeze({tori:"he"});
const cadenceMs=24*60*60*1000;
export function openOutbox(path,{now=Date.now,accounts}={}) {
 if(!accounts||Object.keys(accounts).length!==2||![...names].every(p=>typeof accounts[p]==="string"&&/^\d{8,24}$/.test(accounts[p])))throw Error("explicit verified deployment account bindings required");
 const targets=Object.freeze({...accounts});
 const db=new DatabaseSync(path);
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS jobs(
 job TEXT NOT NULL, product TEXT NOT NULL, locale TEXT NOT NULL, platform TEXT NOT NULL, account TEXT NOT NULL,
 asset TEXT NOT NULL, caption TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'queued',
 expires INTEGER NOT NULL, claimed_at INTEGER, claim TEXT, provider TEXT, link TEXT, changed INTEGER NOT NULL,
 PRIMARY KEY(job,platform), UNIQUE(platform,account,asset,caption), UNIQUE(platform,account,provider),
 CHECK(state IN('queued','sending','accepted','published','blocked','ambiguous'))
 ) STRICT;
 CREATE TABLE IF NOT EXISTS control(id INTEGER PRIMARY KEY CHECK(id=1), paused INTEGER NOT NULL CHECK(paused IN(0,1)));
 INSERT OR IGNORE INTO control VALUES(1,1);
 CREATE TABLE IF NOT EXISTS binding(id INTEGER PRIMARY KEY CHECK(id=1), instagram TEXT NOT NULL, facebook TEXT NOT NULL) STRICT;`);
 db.prepare("INSERT OR IGNORE INTO binding VALUES(1,?,?)").run(targets.instagram,targets.facebook);
 const verified=db.prepare("SELECT instagram,facebook FROM binding WHERE id=1").get();
 if(![...names].every(p=>verified[p]===targets[p])){db.close();throw Error("database has different verified account bindings");}
 const insert=db.prepare("INSERT INTO jobs(job,product,locale,platform,account,asset,caption,changed,expires) VALUES(?,?,?,?,?,?,?,?,?)");
 const claim=db.prepare("UPDATE jobs SET state='sending',claim=?,changed=?,claimed_at=? WHERE job=? AND platform=? AND state='queued' AND expires>? AND (SELECT paused FROM control WHERE id=1)=0 RETURNING *");
 const recent=db.prepare("SELECT 1 FROM jobs WHERE platform=? AND account=? AND (claimed_at>? OR state IN ('sending','accepted','ambiguous')) LIMIT 1");
 const accepted=db.prepare("UPDATE jobs SET state='accepted',provider=?,changed=? WHERE job=? AND platform=? AND claim=? AND state='sending' RETURNING *");
 const publish=db.prepare("UPDATE jobs SET state='published',link=?,changed=? WHERE job=? AND platform=? AND claim=? AND provider=? AND state='accepted' RETURNING *");
 const ambiguous=db.prepare("UPDATE jobs SET state='ambiguous',changed=? WHERE job=? AND platform=? AND claim=? AND state='sending' RETURNING *");
 const get=db.prepare("SELECT * FROM jobs WHERE job=? ORDER BY platform");
 return {
  close:()=>db.close(),
  pause:(enabled)=>db.prepare("UPDATE control SET paused=? WHERE id=1").run(enabled?1:0),
  stage(input) {
   const {job,product,locale,asset,caption,accounts,expires}=input;
   if(!/^[a-z0-9-]{3,70}$/.test(job??"")||!["tori","sportreel"].includes(product)||!["he","en"].includes(locale)||!digest.test(asset??"")||!digest.test(caption??"")||!accounts||Object.keys(accounts).length!==2||![...names].every(p=>typeof accounts[p]==="string"&&/^\d{8,24}$/.test(accounts[p])))throw Error("invalid verified manifest");
   if(liveLocales[product]!==locale||![...names].every(p=>accounts[p]===targets[p]))throw Error("unapproved product locale or account");
   const time=now();
   if(!Number.isSafeInteger(expires)||expires<=time||expires>time+3*cadenceMs)throw Error("invalid admission expiry");
   db.exec("BEGIN IMMEDIATE");
   try {
    const found=get.all(job);
    if(found.length){
     if(found.length!==2||!found.every(x=>x.product===product&&x.locale===locale&&x.asset===asset&&x.caption===caption&&x.account===accounts[x.platform]&&x.expires===expires))throw Error("job identity already bound to other content");
     db.exec("COMMIT");return found;
    }
    for(const p of names)insert.run(job,product,locale,p,accounts[p],asset,caption,time,expires);
    db.exec("COMMIT");return get.all(job);
   }catch(e){db.exec("ROLLBACK");throw e;}
  },
  get:(job)=>get.all(job),
  claim:(job,platform)=>{
   if(!names.has(platform))return;
   const time=now();
   db.exec("BEGIN IMMEDIATE");
   try{
    const row=recent.get(platform,targets[platform],time-cadenceMs)?undefined:claim.get(randomUUID(),time,time,job,platform,time);
    db.exec("COMMIT");return row;
   }catch(e){db.exec("ROLLBACK");throw e;}
  },
  receive(job,platform,claimId,provider){
   if(!/^\d{1,24}(?:_\d{1,24})?$/.test(provider??""))throw Error("invalid provider receipt");
   return accepted.get(provider,now(),job,platform,claimId);
  },
  uncertain:(job,platform,claimId)=>ambiguous.get(now(),job,platform,claimId),
  confirm(job,platform,claimId,provider,link,fromAccount){
   const j=get.all(job).find(r=>r.platform===platform);
   let u;try{u=new URL(link)}catch{return undefined}
   const expected=platform==="instagram"?["instagram.com","www.instagram.com"]:["facebook.com","www.facebook.com"];
   if(!j||fromAccount!==j.account||u.protocol!=="https:"||u.username||u.password||u.port||!expected.includes(u.hostname)||u.pathname==="/")return undefined;
   return publish.get(link,now(),job,platform,claimId,provider);
  }
 };
}
