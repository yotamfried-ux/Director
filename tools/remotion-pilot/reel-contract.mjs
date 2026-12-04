export const policies = Object.freeze({
 tori: {locales:["he"], readyLanguage:"he"},
 sportreel: {locales:[], readyLanguage:null},
});
export function validateReel(input) {
 if(!input||!["he","en"].includes(input.locale)) throw Error("unsupported locale");
 if(input.mode!=="preview") throw Error("renderer cannot authorize publication");
 const direction=input.locale==="he"?"rtl":"ltr";
 if(input.direction!==direction) throw Error("wrong writing direction");
 if(!Array.isArray(input.scenes)||input.scenes.length!==5||input.scenes.some(s=>!s.title||!s.body||s.locale!==input.locale)) throw Error("unmatched scene locale");
 if(input.scenes.some(s=>s.asset&&(s.assetLocale!==input.locale||!s.asset.startsWith("media/")||s.asset.includes("..")))) throw Error("unsafe or mismatched asset");
 if(!/^media\/[a-z0-9.-]+\.wav$/.test(input.music?.path??"") || input.music?.source!=="original" || !input.music?.commercialOrganicCleared) throw Error("audio provenance invalid");
 return input;
}
export const toriHebrew = {mode:"preview",product:"tori",locale:"he",direction:"rtl",site:"turim.d2ryf.com",music:{path:"media/tori-original-score.wav",source:"original",commercialOrganicCleared:true},scenes:[
 {locale:"he",overline:"לעסקים שמקבלים לקוחות",title:"התור הבא שלכם",body:"לא חייב להתחיל בהתכתבות"},
 {locale:"he",overline:"שלב ראשון",title:"בוחרים יום",body:"רואים מתי העסק זמין",asset:"media/m-date.png",assetLocale:"he"},
 {locale:"he",overline:"שלב שני",title:"בוחרים שעה",body:"מתוך השעות הפנויות",asset:"media/m-time.png",assetLocale:"he"},
 {locale:"he",overline:"שלב שלישי",title:"מקבלים אישור",body:"התור נקבע",asset:"media/m-confirm.png",assetLocale:"he"},
 {locale:"he",overline:"מערכת תורים לעסקים",title:"קישור אחד. תור קבוע.",body:"הדגמה מתוך Tori"},
]};
