import assert from "node:assert/strict";
import { test } from "node:test";
import { validateReel,toriHebrew } from "./reel-contract.mjs";
test("Hebrew source manifest is a preview only",()=>assert.equal(validateReel(toriHebrew).direction,"rtl"));
test("a changed preview cannot become an approval",()=>assert.throws(()=>validateReel({...toriHebrew,mode:"publish"}),/authorize/));
test("English LTR input is allowed as text-only draft",()=>{
 const en={...toriHebrew,locale:"en",direction:"ltr",scenes:toriHebrew.scenes.map(()=>({locale:"en",title:"Book a slot",body:"Product preview"}))};
 assert.equal(validateReel(en).direction,"ltr");
});
test("Hebrew assets cannot silently become English",()=>{
 const en={...toriHebrew,locale:"en",direction:"ltr",scenes:toriHebrew.scenes.map(s=>({...s,locale:"en"}))};
 assert.throws(()=>validateReel(en),/mismatched asset/);
});
test("no unidentified soundtrack",()=>{
 assert.throws(()=>validateReel({...toriHebrew,music:{...toriHebrew.music,source:"unknown"}}),/provenance/);
});
