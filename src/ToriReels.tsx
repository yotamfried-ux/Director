import React from 'react';
import {AbsoluteFill, Img, interpolate, interpolateColors, staticFile, useCurrentFrame} from 'remotion';
import {Background, Monitor, Phone, Sheen, Shot, SHOT_H, SHOT_W, fontFamily} from './Promo';
import {Highlight, lerp, prog} from './lib/motion';

// Tori Reels, 1080x1920 @30. Three separate stories (products/tori-script-v7.md).
// Real shots from public/shots + motion graphics built from the product's real Hebrew labels (messages/he.json).
// Invented numbers/times are labelled "נתוני דמו". No payments, no SMS, no cursor, no hard cuts.

const ACC = '#4fd1bb', BG = '#050d0e', BAD = '#ff7a8a', AMBER = '#ffc15e';
const W = 1080, H = 1920;
const R = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const bl = (x: number): string | undefined => (x > 0.05 ? `blur(${x}px)` : undefined);
const cardStyle: React.CSSProperties = {direction: 'rtl', borderRadius: 42, background: 'linear-gradient(135deg, rgba(10,32,34,.95), rgba(5,16,18,.95))', boxShadow: '0 24px 70px rgba(0,0,0,.55)'};

// ---- shared pieces ----
const Cap: React.FC<{f: number; a: number; b: number; text: string; y?: number}> = ({f, a, b, text, y = H - 430}) => {
  const o = interpolate(f, [a, a + 10, b - 10, b], [0, 1, 1, 0], R);
  if (o <= 0) return null;
  const dy = interpolate(f, [a, a + 16], [14, 0], R);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${dy}px)`}}>
      <div style={{direction: 'rtl', fontFamily, fontWeight: 700, fontSize: 56, lineHeight: 1.15, color: '#f2fffc', padding: '16px 40px', borderRadius: 999, background: 'rgba(4,14,15,.84)', border: `2px solid ${ACC}88`, boxShadow: `0 0 44px ${ACC}44`, maxWidth: W - 70, textAlign: 'center'}}>{text}</div>
    </div>
  );
};

const Hook: React.FC<{f: number; a: number; b: number; lines: [string, string]; top?: number; size?: number}> = ({f, a, b, lines, top = 190, size = 128}) => {
  const i = interpolate(f, [a - 8, a + 8], [0, 1], R), o = interpolate(f, [b - 20, b], [1, 0], R);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', direction: 'rtl', fontFamily, fontWeight: 800, fontSize: size, lineHeight: 1.12, opacity: i * o, transform: `translateY(${(1 - i) * 30 - (1 - o) * 14}px)`, filter: bl((1 - o) * 10)}}>
      <div style={{color: '#f2fffc'}}>{lines[0]}</div>
      <div style={{color: ACC, textShadow: `0 0 60px ${ACC}99`}}>{lines[1]}</div>
    </div>
  );
};

const Outro: React.FC<{f: number; a: number; lines: [string, string]; k?: number}> = ({f, a, lines, k = 0.0009}) => {
  const u = prog(f, a, a + 26), drift = (f - a) * k;
  if (u <= 0.001) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: u}}>
      <div style={{position: 'absolute', width: 1300, height: 1300, borderRadius: 999, background: `radial-gradient(circle, ${ACC}66, transparent 60%)`}} />
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${(1 - u) * 30}px) scale(${1 + drift})`}}>
        <div style={{direction: 'rtl', fontFamily, fontWeight: 800, fontSize: 112, lineHeight: 1.15, textAlign: 'center', color: '#f2fffc'}}>{lines[0]}</div>
        <div style={{direction: 'rtl', fontFamily, fontWeight: 800, fontSize: 112, lineHeight: 1.15, textAlign: 'center', color: ACC, textShadow: `0 0 60px ${ACC}99`, marginBottom: 70}}>{lines[1]}</div>
        <Img src={staticFile('logo-icon.png')} style={{width: 250, height: 'auto', filter: `drop-shadow(0 0 30px ${ACC}cc)`}} />
        <div style={{marginTop: 18, fontFamily, fontWeight: 700, fontSize: 104, letterSpacing: 28, color: '#f2fffc', textShadow: `0 0 40px ${ACC}`, paddingLeft: 28}}>TORI</div>
        <div style={{marginTop: 6, direction: 'rtl', fontFamily, fontWeight: 700, fontSize: 52, color: ACC}}>ניהול יומן ותורים</div>
        <div style={{marginTop: 14, fontFamily, fontWeight: 400, fontSize: 42, color: '#e6f6f3', letterSpacing: 1}}>turim.d2ryf.com</div>
      </div>
    </AbsoluteFill>
  );
};

const Check: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

const scene = (f: number, a: number, b: number, c: number, d: number): React.CSSProperties => {
  const i = prog(f, a, b), o = prog(f, c, d);
  return {opacity: i * (1 - o), filter: bl((1 - i) * 10 + o * 12), transform: `scale(${lerp(1.03, 1, i) * lerp(1, 0.985, o)})`};
};

// =====================================================================
// p1: pain-first. "מתי פנוי לך?" -> customer books alone (real shots)
// =====================================================================
export const ToriReelP1: React.FC = () => {
  const f = useCurrentFrame();
  const bubbles: [string, number, number][] = [['מתי פנוי לך?', 0, 0], ['ומחר בערב?', 14, 1], ['אולי בחמישי?', 28, 0], ['???', 42, 1]];
  const bubOut = prog(f, 62, 90);
  const phoneIn = prog(f, 64, 112), phoneOut = prog(f, 384, 414);
  const phoneH = 1300;
  const sh = phoneH - 2 * phoneH * 0.016, sw = (sh * SHOT_W) / SHOT_H;
  const rotY = lerp(-14, -4, prog(f, 60, 220)) - 5 * prog(f, 220, 400);
  const rotX = lerp(7, 2, prog(f, 60, 220));
  const t = (a: number, b: number) => prog(f, a, b);
  return (
    <AbsoluteFill style={{fontFamily}}>
      <Background accent={ACC} bg={BG} f={f * 1.3} />
      <Hook f={f} a={0} b={72} lines={['עוד פעם', '״מתי פנוי לך?״']} top={190} />
      {f < 96 && (
        <AbsoluteFill style={{opacity: 1 - bubOut, filter: bl(bubOut * 14)}}>
          {bubbles.map(([text, at, side], i) => {
            const u = interpolate(f, [at - 4, at + 12], [0, 1], R);
            return (
              <div key={text} style={{position: 'absolute', top: 760 + i * 170, left: side ? 70 : undefined, right: side ? undefined : 70, opacity: u, transform: `translateY(${(1 - u) * 50}px) scale(${lerp(0.9, 1, u)})`}}>
                <div style={{direction: 'rtl', fontFamily, fontWeight: 600, fontSize: 68, color: '#e6f6f3', padding: '24px 46px', borderRadius: 54, borderBottomRightRadius: side ? 54 : 12, borderBottomLeftRadius: side ? 12 : 54, background: side ? '#17282a' : '#223a3c', border: '2px solid rgba(255,255,255,.1)'}}>{text}</div>
              </div>
            );
          })}
        </AbsoluteFill>
      )}
      <Hook f={f} a={88} b={128} lines={['הלקוח', 'קובע לבד']} top={130} size={104} />
      <AbsoluteFill style={{perspective: 2600, opacity: phoneIn * (1 - phoneOut), filter: bl((1 - phoneIn) * 8 + phoneOut * 12)}}>
        <div style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) translate(0px, ${lerp(600, 190, phoneIn) + Math.sin(f / 26) * 5}px) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${lerp(0.9, 1, phoneIn) * lerp(1, 0.94, phoneOut)})`}}>
          <Phone h={phoneH} accent={ACC} glow={1 + 0.4 * Math.sin(Math.PI * t(314, 340))}>
            <Shot src="m-services.png" />
            <Shot src="m-date.png" opacity={t(176, 198)} style={{transform: `translateX(${(1 - t(176, 198)) * -50}px)`}} />
            <Shot src="m-time.png" opacity={t(246, 268)} style={{transform: `translateX(${(1 - t(246, 268)) * -50}px)`}} />
            <Shot src="m-confirm.png" opacity={t(314, 336)} style={{transform: `scale(${lerp(1.04, 1, t(314, 336))})`}} />
            {[[148, 0.5, 0.33], [218, 0.63, 0.4], [286, 0.5, 0.4977]].map(([t0, x, y]) => <Highlight key={t0} f={f} t0={t0} to={[sw * x, sh * y]} size={sw * 0.045} accent={ACC} />)}
            <div style={{position: 'absolute', top: '-10%', bottom: '-10%', width: '40%', left: `${lerp(-60, 130, t(314, 344))}%`, transform: 'skewX(-14deg)', background: `linear-gradient(90deg, transparent, ${ACC}55, transparent)`, mixBlendMode: 'screen', opacity: Math.sin(Math.PI * t(314, 344))}} />
            <Sheen f={f * 1.5} />
          </Phone>
        </div>
      </AbsoluteFill>
      <Cap f={f} a={118} b={172} text="בוחר שירות" />
      <Cap f={f} a={184} b={242} text="רואה רק ימים פנויים" />
      <Cap f={f} a={254} b={310} text="ובוחר שעה פנויה" />
      <Cap f={f} a={322} b={394} text="והתור מאושר מיד" />
      <Outro f={f} a={398} lines={['פחות הודעות.', 'יותר תורים.']} />
    </AbsoluteFill>
  );
};
export const P1_FRAMES = 450;

// =====================================================================
// p2: loss and recovery. cancelled slot -> offered to first waiting customer
// (real labels: owner.waitlist.*, waitlist.page.offer/booked)
// =====================================================================
export const ToriReelP2: React.FC = () => {
  const f = useCurrentFrame();
  const s2 = prog(f, 62, 92), s3 = prog(f, 240, 270);
  const statusCol = s3 > 0 ? interpolateColors(s3, [0, 1], [AMBER, ACC]) : interpolateColors(s2, [0, 1], [BAD, AMBER]);
  const slotY = lerp(740, 300, prog(f, 108, 150));
  const slotScene = 1 - prog(f, 318, 346);
  const offerIn = prog(f, 138, 178), accepted = prog(f, 232, 262), press = prog(f, 212, 222) - prog(f, 226, 240);
  const toggleScene = scene(f, 326, 356, 392, 412);
  const knob = prog(f, 352, 376);
  return (
    <AbsoluteFill style={{fontFamily}}>
      <Background accent={ACC} bg={BG} f={f * 1.3 + 40} />
      <Hook f={f} a={0} b={100} lines={['תור התבטל', 'ברגע האחרון?']} top={190} />
      {/* slot card */}
      <AbsoluteFill style={{opacity: slotScene, filter: bl((1 - slotScene) * 12)}}>
        <div style={{position: 'absolute', left: 90, right: 90, top: slotY, ...cardStyle, padding: '40px 52px', border: `2px solid ${statusCol}88`, boxShadow: `0 0 ${50 + 30 * s2}px ${statusCol}44, 0 24px 70px rgba(0,0,0,.55)`}}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <div style={{fontFamily, fontWeight: 800, fontSize: 168, color: '#f2fffc', fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>10:30</div>
            <div style={{position: 'relative', fontFamily, fontWeight: 800, fontSize: 58, borderRadius: 999, minWidth: 420, height: 118, color: statusCol, border: `3px solid ${statusCol}`, background: statusCol + '22', boxShadow: `0 0 36px ${statusCol}55`}}>
              {([['בוטל', (1 - s2)], ['הוצע לממתין', s2 * (1 - s3)], ['נקבע', s3]] as [string, number][]).map(([txt, o]) => <span key={txt} style={{position: 'absolute', left: 0, right: 0, top: '50%', textAlign: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(calc(-50% + ${(1 - o) * 10}px))`}}>{txt}</span>)}
            </div>
          </div>
          <div style={{fontFamily, fontWeight: 500, fontSize: 36, color: '#6f908b', marginTop: 18}}>נתוני דמו</div>
        </div>
      </AbsoluteFill>
      {/* the customer's offer (waitlist.page.offer) */}
      <div style={{position: 'absolute', left: 90, right: 90, top: 760, transformOrigin: 'top center', ...cardStyle, padding: '44px 52px 48px', border: `2px solid ${ACC}77`, opacity: offerIn * slotScene, transform: `translateY(${(1 - offerIn) * 90}px) scale(${lerp(1.06, 1.14, offerIn)})`, filter: bl((1 - offerIn) * 8 + (1 - slotScene) * 12)}}>
        <div style={{display: 'flex', justifyContent: 'flex-start'}}>
          <div style={{fontFamily, fontWeight: 700, fontSize: 36, color: ACC, border: `2px solid ${ACC}88`, borderRadius: 999, padding: '6px 24px', marginBottom: 22}}>נשלח באימייל</div>
        </div>
        <div style={{position: 'relative', minHeight: 420}}>
          <div style={{opacity: 1 - accepted}}>
            <div style={{fontFamily, fontWeight: 800, fontSize: 70, color: '#f2fffc', lineHeight: 1.15}}>התפנה תור בשבילכם!</div>
            <div style={{fontFamily, fontWeight: 500, fontSize: 44, lineHeight: 1.35, color: '#b4cfca', marginTop: 20}}>התור שמור לכם עד 10:45. אחרי זה הוא עובר לממתין הבא.</div>
            <div style={{display: 'flex', gap: 22, marginTop: 40}}>
              <div style={{fontFamily, fontWeight: 800, fontSize: 48, padding: '24px 46px', borderRadius: 999, color: '#04100f', background: ACC, transform: `scale(${1 - 0.07 * press})`, boxShadow: `0 0 ${34 * press + 20}px ${ACC}88`}}>אישור התור</div>
              <div style={{fontFamily, fontWeight: 700, fontSize: 44, padding: '24px 40px', borderRadius: 999, color: '#9fc2bd', border: '2px solid rgba(255,255,255,.18)'}}>לא מתאים לי</div>
            </div>
          </div>
          <div style={{position: 'absolute', inset: 0, opacity: accepted, transform: `translateY(${(1 - accepted) * 16}px)`}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
              <div style={{width: 110, height: 110, borderRadius: 999, background: ACC, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 50px ${ACC}88`}}><Check size={70} color="#04100f" /></div>
              <div style={{fontFamily, fontWeight: 800, fontSize: 78, color: '#f2fffc'}}>התור נקבע</div>
            </div>
            <div style={{fontFamily, fontWeight: 500, fontSize: 46, color: '#b4cfca', marginTop: 26}}>הוא מופיע גם באימייל האישור.</div>
          </div>
          <div style={{position: 'absolute', inset: 0}}><Highlight f={f} t0={196} to={[170, 270]} size={44} accent={ACC} /></div>
        </div>
      </div>
      {/* owner switch (owner.waitlist.auto / autoOn) */}
      {f >= 322 && f < 416 && (
        <AbsoluteFill style={toggleScene}>
          <div style={{position: 'absolute', left: 90, right: 90, top: 640, transformOrigin: 'top center', transform: 'scale(1.1)', ...cardStyle, padding: '48px 52px', border: `2px solid ${ACC}66`}}>
            <div style={{fontFamily, fontWeight: 800, fontSize: 64, color: ACC}}>רשימת המתנה</div>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 30, marginTop: 34}}>
              <div style={{fontFamily, fontWeight: 600, fontSize: 52, color: '#e6f6f3', lineHeight: 1.25}}>הצעה אוטומטית כשמתפנה תור</div>
              <div style={{width: 150, height: 82, borderRadius: 999, flex: '0 0 150px', background: interpolateColors(knob, [0, 1], ['rgba(255,255,255,0.16)', ACC]), position: 'relative', boxShadow: `0 0 ${34 * Math.sin(Math.PI * knob)}px ${ACC}aa`}}>
                <div style={{position: 'absolute', top: 9, right: 9 + 68 * knob, width: 64, height: 64, borderRadius: 999, background: '#fff'}} />
              </div>
            </div>
            <div style={{fontFamily, fontWeight: 500, fontSize: 42, color: '#9fc2bd', marginTop: 28, opacity: knob}}>התור שהתפנה מוצע לראשון בתור.</div>
          </div>
        </AbsoluteFill>
      )}
      <Cap f={f} a={80} b={140} text="המועד מוצע אוטומטית לממתין" />
      <Cap f={f} a={190} b={262} text="הממתין מאשר בלחיצה" />
      <Cap f={f} a={266} b={326} text="והשעה מלאה שוב" />
      <Cap f={f} a={344} b={404} text="אתם מפעילים. המערכת מציעה." />
      <Outro f={f} a={398} lines={['שעה שהתפנתה', 'מוצעת לממתין הבא']} />
    </AbsoluteFill>
  );
};
export const P2_FRAMES = 450;

// =====================================================================
// p3: control. owner day view (real phone shot) -> week calendar (real desktop shot) -> reports (labels real, numbers demo)
// =====================================================================
const KPIS: [string, number, (n: number) => string][] = [
  ['תורים', 128, (n) => String(Math.round(n))],
  ['הכנסות', 14200, (n) => '₪' + Math.round(n).toLocaleString('en-US')],
  ['אי-הגעות', 3, (n) => Math.round(n) + '%'],
  ['לקוחות חוזרים', 64, (n) => Math.round(n) + '%'],
];
const DAYS = [5, 7, 6, 9, 8, 4, 2, 6, 8, 7, 10, 9, 5, 3];

export const ToriReelP3: React.FC = () => {
  const f = useCurrentFrame();
  const phoneH = 1400;
  const sh = phoneH - 2 * phoneH * 0.016, sw = (sh * SHOT_W) / SHOT_H;
  const phoneOut = prog(f, 150, 186);
  const pulse = 0.5 + 0.5 * Math.sin(f / 9);
  const frame = prog(f, 34, 56) * (1 - prog(f, 140, 160));
  const monIn = prog(f, 150, 196), monOut = prog(f, 318, 346);
  const repIn = prog(f, 332, 362), repOut = prog(f, 462, 490);
  const zoom = lerp(1, 1.55, prog(f, 176, 300));
  return (
    <AbsoluteFill style={{fontFamily}}>
      <Background accent={ACC} bg={BG} f={f * 1.3 + 90} />
      <Hook f={f} a={0} b={64} lines={['היום שלך,', 'במבט אחד']} top={170} size={120} />
      {/* phone with the real owner day view */}
      <AbsoluteFill style={{perspective: 2600, opacity: 1 - phoneOut, filter: bl(phoneOut * 12)}}>
        <div style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) translate(${phoneOut * 240}px, ${lerp(250, 190, prog(f, 0, 40)) + Math.sin(f / 26) * 5}px) rotateY(${lerp(-12, -5, prog(f, 0, 140))}deg) rotateX(4deg) scale(${lerp(0.94, 1.06, prog(f, 0, 150))})`}}>
          <Phone h={phoneH} accent={ACC}>
            <Shot src="m-owner.png" />
            <div style={{position: 'absolute', left: sw * 0.04, top: sh * 0.2, width: sw * 0.92, height: sh * 0.285, borderRadius: 26, border: `4px solid ${ACC}`, opacity: frame * (0.55 + 0.45 * pulse), boxShadow: `0 0 50px ${ACC}aa, inset 0 0 40px ${ACC}33`}} />
            <Sheen f={f * 1.5} />
          </Phone>
        </div>
      </AbsoluteFill>
      {/* real week calendar on a monitor */}
      {monIn > 0.001 && monOut < 0.999 && (
        <AbsoluteFill style={{perspective: 2600, opacity: monIn * (1 - monOut), filter: bl((1 - monIn) * 10 + monOut * 12)}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', direction: 'rtl', fontFamily, fontWeight: 800, fontSize: 110, color: '#f2fffc'}}>יומן <span style={{color: ACC, textShadow: `0 0 50px ${ACC}99`}}>שבועי</span></div>
          <div style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) translate(${lerp(-70, 0, monIn)}px, 90px) rotateY(${lerp(22, 8, monIn)}deg) rotateX(3deg) scale(${lerp(0.9, 1, monIn)})`}}>
            <Monitor w={1000} accent={ACC}>
              <Shot src="d-week.png" style={{filter: 'brightness(1.2) contrast(1.05)', transform: `scale(${zoom})`, transformOrigin: '60% 72%'}} />
              <Sheen f={f * 1.5} strength={0.7} />
            </Monitor>
          </div>
        </AbsoluteFill>
      )}
      {/* reports: real labels, demo numbers */}
      {repIn > 0.001 && repOut < 0.999 && (
        <AbsoluteFill style={{opacity: repIn * (1 - repOut), filter: bl((1 - repIn) * 10 + repOut * 12), transform: `scale(${lerp(1.03, 1, repIn)})`}}>
          <div style={{position: 'absolute', top: 190, left: 70, right: 70, direction: 'rtl', fontFamily}}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <div style={{fontWeight: 800, fontSize: 96, color: '#f2fffc'}}>דוחות</div>
              <div style={{display: 'flex', gap: 12}}>{['7 ימים', '30 ימים', '90 ימים'].map((c, i) => <div key={c} style={{fontWeight: 700, fontSize: 32, padding: '10px 22px', borderRadius: 999, color: i === 1 ? '#04100f' : '#9fc2bd', background: i === 1 ? ACC : 'rgba(255,255,255,.08)'}}>{c}</div>)}</div>
            </div>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, marginTop: 34}}>
              {KPIS.map(([label, v, fmt], i) => {
                const L = f - 332, u = prog(L, 8 + i * 8, 34 + i * 8), n = prog(L, 16 + i * 8, 64 + i * 8);
                return (
                  <div key={label} style={{...cardStyle, padding: '28px 34px', border: `2px solid ${ACC}55`, opacity: u, transform: `translateY(${(1 - u) * 40}px)`}}>
                    <div style={{fontWeight: 500, fontSize: 38, color: '#9fc2bd'}}>{label}</div>
                    <div style={{fontWeight: 800, fontSize: 92, color: '#f2fffc', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1}}>{fmt(v * n)}</div>
                  </div>
                );
              })}
            </div>
            <div style={{...cardStyle, marginTop: 24, padding: '28px 38px', border: `2px solid ${ACC}55`, opacity: prog(f - 332, 40, 64)}}>
              <div style={{fontWeight: 700, fontSize: 38, color: '#9fc2bd'}}>תורים לפי יום</div>
              <div style={{display: 'flex', alignItems: 'flex-end', gap: 12, height: 250, marginTop: 14, direction: 'ltr'}}>
                {DAYS.map((d, i) => <div key={i} style={{flex: 1, height: `${d * 10 * prog(f - 332, 48 + i * 2, 84 + i * 2)}%`, borderRadius: 10, background: `linear-gradient(180deg, ${ACC}, ${ACC}55)`, boxShadow: `0 0 18px ${ACC}44`}} />)}
              </div>
            </div>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 26, opacity: prog(f - 332, 80, 104)}}>
              <div style={{fontWeight: 700, fontSize: 40, padding: '14px 34px', borderRadius: 999, border: `2px solid ${ACC}`, color: ACC}}>ייצוא ל-Excel</div>
              <div style={{fontWeight: 600, fontSize: 36, color: '#9fc2bd'}}>נתוני דמו</div>
            </div>
          </div>
        </AbsoluteFill>
      )}
      <Cap f={f} a={34} b={104} text="תורים, תפוסה ושעות פנויות" />
      <Cap f={f} a={108} b={160} text="הכול על מסך אחד" />
      <Cap f={f} a={196} b={312} text="וכל השבוע ביומן אחד" />
      <Cap f={f} a={366} b={470} text="דוחות ברורים וייצוא ל-Excel" y={H - 330} />
      <Outro f={f} a={470} k={0.004} lines={['ניהול יומן', 'בראש שקט']} />
    </AbsoluteFill>
  );
};
export const P3_FRAMES = 540;
