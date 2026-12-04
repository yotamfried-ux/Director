import {mkdtempSync, statfsSync, rmSync} from "node:fs";
import {spawnSync} from "node:child_process";
import {resolve} from "node:path";
import {networkInterfaces} from "node:os";
import {openOutbox} from "./outbox.mjs";

const root=process.argv[2];
if(!root||!root.startsWith("/")||resolve(root)==="/") {
 console.error("Usage: node private-host-preflight.mjs /absolute/private/work-root");
 process.exit(2);
}
const result={node24:process.versions.node.startsWith("24."),networkInterfacesReadable:false,ffmpeg:false,ffprobe:false,workspaceWritable:false,durableQueueFixture:false};
try { networkInterfaces();result.networkInterfacesReadable=true; } catch {}
for(const name of ["ffmpeg","ffprobe"]) {
 const r=spawnSync(name,["-version"],{stdio:"ignore",timeout:5000});
 result[name]=r.status===0;
}
let work;
try{
 const fs=statfsSync(root);
 result.availableGiB=Math.floor(fs.bavail*fs.bsize/2**30);
 work=mkdtempSync(resolve(root,"marketing-preflight-"));
 result.workspaceWritable=true;
 const accounts={instagram:"8123000000000111",facebook:"8123000000000222"};
 const file=resolve(work,"local-fixture.sqlite");
 openOutbox(file,{accounts}).close();
 const db=openOutbox(file,{accounts});
 result.durableQueueFixture=db.claim("absent-test-job","instagram")===undefined;
 db.close();
}catch{}
finally{ if(work)rmSync(work,{recursive:true,force:true}); }
console.log(JSON.stringify(result));
if(Object.entries(result).some(([key,v])=>key!=="availableGiB"&&v!==true))process.exitCode=1;
