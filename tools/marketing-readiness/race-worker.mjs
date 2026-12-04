import {parentPort,workerData} from "node:worker_threads";
import {openOutbox} from "./outbox.mjs";
const db=openOutbox(workerData.path,{accounts:workerData.accounts}), gate=new Int32Array(workerData.gate);
if(Atomics.add(gate,0,1)===1){Atomics.store(gate,1,1);Atomics.notify(gate,1);}
else if(Atomics.wait(gate,1,0,4000)==="timed-out")throw Error("worker barrier timeout");
parentPort.postMessage(db.claim(workerData.job,"instagram")?.claim??null);
db.close();
