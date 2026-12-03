import React from "react";
import {AbsoluteFill,Composition,Html5Audio,Img,Sequence,interpolate,registerRoot,spring,staticFile,useCurrentFrame} from "remotion";
import {toriHebrew,validateReel} from "./reel-contract.mjs";
const FPS=30;
const CUT=[0,67,134,234,334,400];
function Panel({s,locale,direction,index,site}){
 const f=useCurrentFrame();
 const motion=spring({frame:f,fps:FPS,config:{damping:21,stiffness:125}});
 const fade=interpolate(f,[0,8],[0,1],{extrapolateRight:"clamp"});
 const asset=s.asset?staticFile(s.asset):null;
 return <AbsoluteFill style={{background:"#081e1c",color:"#f1fffc",fontFamily:locale==="he"?"ToriHebrew":"ToriEnglish",overflow:"hidden",direction}}>
 <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at 23% 21%, #226059 0%, #102f2b 32%, #081e1c 78%)"}}/>
 <div style={{position:"absolute",inset:"140px 90px 252px",border:"1px solid rgba(161,250,225,.22)",borderRadius:42}}/>
 <div style={{position:"absolute",left:133,top:183,padding:"13px 31px 11px",direction:"ltr",borderRadius:36,background:"#99f2d9",color:"#123a30",fontFamily:"ToriEnglish",fontSize:39}}>Tori</div>
 <div style={{position:"absolute",left:136,right:136,top:asset?312:560,textAlign:"center",opacity:fade,transform:`translateY(${34*(1-motion)}px)`}}>
 <div style={{fontSize:32,color:"#b9e9dd",letterSpacing:locale==="en"?2:0}}>{s.overline}</div>
 <div style={{fontSize:asset?76:98,lineHeight:1.07,marginTop:19,marginBottom:22}}>{s.title}</div>
 <div style={{fontSize:asset?40:45,fontWeight:500,color:"#b8ded5"}}>{s.body}</div>
 </div>
 {asset?<div style={{position:"absolute",top:618,left:139,right:139,bottom:341,display:"flex",alignItems:"center",justifyContent:"center",opacity:fade,transform:`translateY(${52*(1-motion)}px) scale(${.975+.025*motion})`}}>
 <Img src={asset} style={{maxWidth:"100%",maxHeight:"100%",border:"8px solid #2f6960",borderRadius:45,boxShadow:"0 24px 60px #020c0b"}}/>
 </div>:<div style={{position:"absolute",left:214,right:214,top:1004,borderRadius:50,padding:"26px 0",textAlign:"center",background:index===4?"#99f2d9":"#2b6258",color:index===4?"#102c28":"#dcfff3",fontSize:36,fontFamily:index===4?"ToriEnglish":(locale==="he"?"ToriHebrew":"ToriEnglish"),opacity:fade}}>{index===4?site:(locale==="he"?"משם הכול קורה בקישור אחד":"One link for the whole flow")}</div>}
 <div style={{position:"absolute",bottom:300,left:139,right:139,display:"flex",gap:12,direction:"ltr"}}>{Array.from({length:5},(_,i)=><div key={i} style={{height:5,borderRadius:5,flex:1,background:i<=index?"#9df5df":"#335b54"}}/>)}</div>
 </AbsoluteFill>;
}
function Reel(props){
 const x=validateReel(props);
 return <AbsoluteFill>
 <style>{`@font-face{font-family:ToriHebrew;src:url('${staticFile("media/NotoSansHebrew-Bold.ttf")}')} @font-face{font-family:ToriEnglish;src:url('${staticFile("media/DejaVuSans-Bold.ttf")}')}`}</style>
 <Html5Audio src={staticFile(x.music.path)} volume={0.9}/>
 {x.scenes.map((s,i)=><Sequence key={i} from={CUT[i]} durationInFrames={CUT[i+1]-CUT[i]}><Panel s={s} locale={x.locale} direction={x.direction} index={i} site={x.site}/></Sequence>)}
 </AbsoluteFill>;
}
function Root(){return <Composition id="ProductReel" component={Reel} width={1080} height={1920} fps={FPS} durationInFrames={400} defaultProps={toriHebrew}/>;}
registerRoot(Root);
