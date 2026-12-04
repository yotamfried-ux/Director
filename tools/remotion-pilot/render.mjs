import {bundle} from "@remotion/bundler";
import {selectComposition,renderStill,renderMedia} from "@remotion/renderer";
import {resolve} from "node:path";
import { toriHebrew,validateReel } from "./reel-contract.mjs";
const serveUrl=await bundle({entryPoint:resolve("index.jsx")});
const inputProps=validateReel(toriHebrew);
const browserExecutable=process.env.REMOTION_BROWSER;
const composition=await selectComposition({serveUrl,id:"ProductReel",inputProps,browserExecutable});
for(const frame of [18,101,200,280,372])await renderStill({composition,serveUrl,inputProps,browserExecutable,output:`out/tori-proof-${frame}.png`,frame});
if(process.env.RENDER_STILLS_ONLY!=="1") await renderMedia({codec:"h264",composition,serveUrl,inputProps,browserExecutable,outputLocation:"out/tori-remotion-preview.mp4",concurrency:2,crf:21});


// Verify that the independent English/LTR layout can render without pretending these are English product screens.
const english=validateReel({...toriHebrew,locale:"en",direction:"ltr",scenes:toriHebrew.scenes.map((_s,k)=>({
 locale:"en",overline:"Layout test only",title:k===0?"Book in a few taps":"Product demo layout",body:"English fixture, not for publication",
}))});
const englishComposition=await selectComposition({serveUrl,id:"ProductReel",inputProps:english,browserExecutable});
await renderStill({composition:englishComposition,serveUrl,inputProps:english,browserExecutable,output:"out/english-layout-proof.png",frame:18});
