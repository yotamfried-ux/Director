import React from 'react';
import {AbsoluteFill, Img, interpolate, interpolateColors, staticFile, useCurrentFrame} from 'remotion';
import {Background, Monitor, Phone, Sheen, Shot, fontFamily} from './Promo';
import {Highlight, lerp, prog} from './lib/motion';

/**
 * Tori reels, 1080x1920 @30. Three separate ideas (reminders / waitlist / daily overview), each with its own hook.
 * Everything on screen is traced to products/tori.md "Verified claims" and to the UI strings in the product repo
 * (messages/he.json). Demo data is labelled "נתוני דמו". No cursor, soft highlight on the pressed element.
 */
const ACCENT = '#4fd1bb';
const BG = '#050d0e';
const W = 1080, H = 1920;
const R = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const card: React.CSSProperties = {direction: 'rtl', borderRadius: 38, padding: '38px 46px', background: 'linear-gradient(135deg, rgba(10,32,34,.95), rgba(5,16,18,.95))', boxShadow: '0 24px 60px rgba(0,0,0,.55)', border: `2px solid ${ACCENT}66`};

type Cap = {t: string; a: number; b: number};

const Hook: React.FC<{l1: string; l2: string}> = ({l1, l2}) => {
  const f = useCurrentFrame();
  const u1 = prog(f, 2, 16), u2 = prog(f, 14, 28), out = prog(f, 56, 74);
  const line = (text: string, u: number, color: string) => (
    <div style={{direction: 'rtl', fontFamily, fontWeight: 800, fontSize: 100, lineHeight: 1.2, color, opacity: u, transform: `translateY(${(1 - u) * 44}px)`, textShadow: color === ACCENT ? `0 0 60px ${ACCENT}99` : 'none'}}>{text}</div>
  );
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 1 - out, transform: `scale(${lerp(1, 1.04, prog(f, 0, 70))})`}}>
      <div style={{textAlign: 'center', maxWidth: 1000}}>{line(l1, u1, '#f2fffc')}{line(l2, u2, ACCENT)}</div>
    </AbsoluteFill>
  );
};

const Caption: React.FC<{cap: Cap; f: number}> = ({cap, f}) => {
  const o = interpolate(f, [cap.a, cap.a + 12, cap.b - 12, cap.b], [0, 1, 1, 0], R);
  const y = (1 - prog(f, cap.a, cap.a + 16)) * 14;
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: H - 300, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${y}px)`}}>
      <div style={{direction: 'rtl', fontFamily, fontWeight: 700, fontSize: 56, lineHeight: 1.18, color: '#f2fffc', padding: '16px 42px', borderRadius: 999, background: 'rgba(4,14,15,.82)', border: `2px solid ${ACCENT}88`, boxShadow: `0 0 44px ${ACCENT}44`, maxWidth: W - 80, textAlign: 'center'}}>{cap.t}</div>
    </div>
  );
};

const DemoTag: React.FC<{f: number; a: number; b: number}> = ({f, a, b}) => {
  const o = interpolate(f, [a, a + 12, b - 12, b], [0, 0.85, 0.85, 0], R);
  if (o <= 0) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: H - 190, textAlign: 'center', direction: 'rtl', fontFamily, fontWeight: 600, fontSize: 36, color: '#b4d3ce', opacity: o}}>נתוני דמו</div>;
};

const Outro: React.FC<{f: number; start: number; total: number}> = ({f, start, total}) => {
  const k = prog(f, start, start + 24);
  const fadeOut = prog(f, total - 12, total);
  if (k <= 0.001) return null;
  const pulse = 0.5 + 0.5 * Math.sin((f - start) / 14);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: k}}>
      <div style={{position: 'absolute', width: 1300, height: 1300, borderRadius: 999, background: `radial-gradient(circle, ${ACCENT}${Math.round((70 + 40 * pulse) * k).toString(16).padStart(2, '0')}, transparent 60%)`}} />
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${(1 - k) * 24}px) scale(${lerp(0.94, 1, k)})`}}>
        <Img src={staticFile('logo-icon.png')} style={{width: 420, height: 'auto', filter: `drop-shadow(0 0 36px ${ACCENT}cc)`}} />
        <div style={{marginTop: 26, fontFamily, fontWeight: 700, fontSize: 132, letterSpacing: 35, color: '#f2fffc', textShadow: `0 0 44px ${ACCENT}`, paddingLeft: 35}}>TORI</div>
        <div style={{marginTop: 12, direction: 'rtl', fontFamily, fontWeight: 700, fontSize: 60, color: ACCENT}}>ניהול יומן ותורים</div>
        <div style={{marginTop: 34, fontFamily, fontWeight: 600, fontSize: 44, color: '#b4d3ce', letterSpacing: 1}}>turim.d2ryf.com</div>
      </div>
      <AbsoluteFill style={{background: BG, opacity: fadeOut}} />
    </AbsoluteFill>
  );
};

/** Wraps hook + body + captions + outro with a drifting background. `body` receives the absolute frame. */
const ReelShell: React.FC<{bare?: boolean; l1: string; l2: string; caps: Cap[]; demo?: [number, number]; total: number; outroAt: number; body: (f: number) => React.ReactNode}> = ({bare, l1, l2, caps, demo, total, outroAt, body}) => {
  const f = useCurrentFrame();
  const bodyOut = 1 - prog(f, outroAt - 6, outroAt + 14);
  return (
    <AbsoluteFill style={{fontFamily, background: BG}}>
      <Background accent={ACCENT} bg={BG} f={f * 1.3} />
      <AbsoluteFill style={{opacity: bodyOut, transform: `scale(${lerp(1, 1.035, f / total)})`}}>{body(f)}</AbsoluteFill>
      {!bare && <Hook l1={l1} l2={l2} />}
      <AbsoluteFill style={{opacity: bodyOut}}>
        {!bare && caps.map((c) => <Caption key={c.a} cap={c} f={f} />)}
        {!bare && demo && <DemoTag f={f} a={demo[0]} b={demo[1]} />}
      </AbsoluteFill>
      {!bare && <Outro f={f} start={outroAt} total={total} />}
      <AbsoluteFill style={{background: BG, opacity: 1 - prog(f, 0, 4)}} />
    </AbsoluteFill>
  );
};

const PhoneShot: React.FC<{f: number; a: number; d: number; shots: {src: string; at: number}[]; h?: number; x?: number; y?: number}> = ({f, a, d, shots, h = 1400, x = 0, y = -90}) => {
  const k = prog(f, a, a + 26), out = prog(f, a + d - 22, a + d);
  const t = f - a;
  const float = Math.sin(f / 24) * 6;
  const rotY = lerp(-14, -6, prog(t, 0, d)), rotX = lerp(8, 3, prog(t, 0, d));
  if (k <= 0.001 || out >= 0.999) return null;
  return (
    <AbsoluteFill style={{perspective: 2600, opacity: k}}>
      <div style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) translate(${x}px, ${y + float + out * out * 1500}px) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${lerp(0.92, 1, k) * lerp(1, 1.05, prog(t, 0, d))})`}}>
        <Phone h={h} accent={ACCENT} glow={1}>
          {shots.map((s, i) => <Shot key={s.src} src={s.src} opacity={i === 0 ? 1 : prog(f, a + s.at, a + s.at + 20)} />)}
          <Sheen f={f * 1.5} />
        </Phone>
      </div>
    </AbsoluteFill>
  );
};

const Title: React.FC<{text: string}> = ({text}) => <div style={{direction: 'rtl', fontFamily, fontWeight: 800, fontSize: 48, color: ACCENT, marginBottom: 10}}>{text}</div>;

// ---------------------------------------------------------------- reel 1: reminders
export const REEL1_FRAMES = 450;
const ReminderCard: React.FC<{f: number}> = ({f}) => {
  const inn = prog(f, 56, 92), out = prog(f, 196, 224);
  const L = f - 56;
  const press = prog(L, 70, 80) - prog(L, 84, 98);
  const done = prog(L, 78, 104);
  if (inn <= 0.001 || out >= 0.999) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: inn * (1 - out), transform: `translateY(${-60 + (1 - inn) * 60}px) scale(${lerp(1.02, 1, inn)})`, filter: `blur(${(1 - inn) * 8 + out * 8}px)`}}>
      <div style={{...card, width: 920, position: 'relative'}}>
        <Title text="תזכורת אוטומטית" />
        <div style={{fontFamily, fontWeight: 500, fontSize: 36, color: '#9fc2bd', marginBottom: 20}}>נשלחת יום לפני התור</div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 28}}>
          <div style={{fontFamily, fontWeight: 600, fontSize: 52, lineHeight: 1.3, color: '#e6f6f3', background: 'rgba(255,255,255,.07)', borderRadius: 30, padding: '28px 34px'}}>תזכורת: מחר ב-10:30</div>
          <div style={{position: 'relative', alignSelf: 'center', fontFamily, fontWeight: 800, fontSize: 52, padding: '26px 46px', borderRadius: 999, whiteSpace: 'nowrap', minWidth: 460, textAlign: 'center', color: interpolateColors(done, [0, 1], [ACCENT, '#04100f']), background: interpolateColors(done, [0, 1], [ACCENT + '00', ACCENT + 'ff']), border: `2px solid ${ACCENT}`, transform: `scale(${1 - 0.07 * press})`, boxShadow: `0 0 ${50 * done}px ${ACCENT}88`}}>
            <span style={{opacity: 1 - done, display: 'inline-block'}}>אישור הגעה</span>
            <span style={{opacity: done, position: 'absolute', left: 0, right: 0, top: '50%', transform: `translateY(-50%) scale(${lerp(0.9, 1, done)})`}}>הגעה אושרה ✓</span>
          </div>
        </div>
        <div style={{position: 'absolute', inset: 0}}><Highlight f={L} t0={58} to={[460, 330]} size={40} accent={ACCENT} /></div>
      </div>
    </AbsoluteFill>
  );
};
export const Reel1: React.FC<{bare?: boolean}> = ({bare}) => (
  <ReelShell bare={bare}
    l1="הלקוח לא הגיע?" l2="שוב?" total={REEL1_FRAMES} outroAt={376}
    caps={[{t: 'תזכורת אוטומטית יום לפני', a: 70, b: 134}, {t: 'אישור הגעה בלחיצה אחת', a: 138, b: 200}, {t: 'וכל התורים מסודרים ביומן שלכם', a: 214, b: 372}]}
    demo={[214, 372]}
    body={(f) => (<><ReminderCard f={f} /><PhoneShot f={f} a={196} d={190} shots={[{src: 'm-owner.png', at: 0}]} /></>)}
  />
);

// ---------------------------------------------------------------- reel 2: waitlist
export const REEL2_FRAMES = 450;
const WaitlistFlow: React.FC<{f: number}> = ({f}) => {
  const inn = prog(f, 56, 92), out = prog(f, 190, 218);
  const L = f - 56;
  const s2 = prog(L, 56, 82), s3 = prog(L, 90, 116);
  const col = s3 > 0 ? interpolateColors(s3, [0, 1], ['#ffc15e', ACCENT]) : interpolateColors(s2, [0, 1], ['#ff7a8a', '#ffc15e']);
  if (inn <= 0.001 || out >= 0.999) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: inn * (1 - out), transform: `translateY(${-60 + (1 - inn) * 60}px) scale(${lerp(1.02, 1, inn)})`, filter: `blur(${(1 - inn) * 8 + out * 8}px)`}}>
      <div style={{...card, width: 920}}>
        <Title text="רשימת המתנה" />
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 24}}>
          <div style={{fontFamily, fontWeight: 800, fontSize: 130, color: '#f2fffc', fontVariantNumeric: 'tabular-nums'}}>10:30</div>
          <div style={{position: 'relative', fontFamily, fontWeight: 800, fontSize: 52, borderRadius: 999, minWidth: 370, height: 112, color: col, border: `2px solid ${col}`, background: col + '22', boxShadow: `0 0 36px ${col}55`}}>
            {([['בוטל', 1 - s2], ['יש הצעה', s2 * (1 - s3)], ['נקבע תור', s3]] as [string, number][]).map(([t, o]) => <span key={t} style={{position: 'absolute', left: 0, right: 0, top: '50%', textAlign: 'center', opacity: o, transform: `translateY(calc(-50% + ${(1 - o) * 10}px))`}}>{t}</span>)}
          </div>
        </div>
        <div style={{fontFamily, fontWeight: 500, fontSize: 44, color: '#9fc2bd', marginTop: 28, lineHeight: 1.3}}>התור שהתפנה מוצע לראשון בתור.</div>
      </div>
    </AbsoluteFill>
  );
};
const OfferCard: React.FC<{f: number}> = ({f}) => {
  const inn = prog(f, 196, 232), out = prog(f, 346, 372);
  const L = f - 196;
  const press = prog(L, 84, 94) - prog(L, 98, 112);
  const done = prog(L, 92, 118);
  if (inn <= 0.001 || out >= 0.999) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: inn * (1 - out), transform: `translateY(${-60 + (1 - inn) * 60}px) scale(${lerp(1.02, 1, inn)})`, filter: `blur(${(1 - inn) * 8 + out * 8}px)`}}>
      <div style={{...card, width: 920, position: 'relative'}}>
        <div style={{position: 'relative', height: 230}}>
          <div style={{position: 'absolute', inset: 0, opacity: 1 - done}}>
            <div style={{direction: 'rtl', fontFamily, fontWeight: 800, fontSize: 62, color: '#f2fffc'}}>התפנה תור בשבילכם!</div>
            <div style={{direction: 'rtl', fontFamily, fontWeight: 500, fontSize: 42, lineHeight: 1.3, color: '#9fc2bd', marginTop: 14}}>התור שמור לכם עד 10:45. אחרי זה הוא עובר לממתין הבא.</div>
          </div>
          <div style={{position: 'absolute', inset: 0, opacity: done}}>
            <div style={{direction: 'rtl', fontFamily, fontWeight: 800, fontSize: 62, color: ACCENT}}>התור נקבע</div>
            <div style={{direction: 'rtl', fontFamily, fontWeight: 500, fontSize: 42, lineHeight: 1.3, color: '#9fc2bd', marginTop: 14}}>הוא מופיע גם באימייל האישור.</div>
          </div>
        </div>
        <div style={{position: 'relative', marginTop: 26, display: 'flex', gap: 22, direction: 'rtl'}}>
          <div style={{flex: 1, textAlign: 'center', fontFamily, fontWeight: 800, fontSize: 50, padding: '24px 20px', borderRadius: 999, color: interpolateColors(done, [0, 1], ['#04100f', ACCENT]), background: interpolateColors(done, [0, 1], [ACCENT, ACCENT + '22']), border: `2px solid ${ACCENT}`, transform: `scale(${1 - 0.06 * press})`, boxShadow: `0 0 ${40 * (1 - done)}px ${ACCENT}66`}}>{done > 0.5 ? '✓' : 'אישור התור'}</div>
          <div style={{textAlign: 'center', fontFamily, fontWeight: 600, fontSize: 42, padding: '24px 34px', borderRadius: 999, color: '#9fc2bd', border: '2px solid rgba(255,255,255,.18)', opacity: 1 - done}}>לא מתאים לי</div>
        </div>
        <div style={{position: 'absolute', inset: 0}}><Highlight f={L} t0={70} to={[640, 420]} size={40} accent={ACCENT} /></div>
      </div>
    </AbsoluteFill>
  );
};
export const Reel2: React.FC<{bare?: boolean}> = ({bare}) => (
  <ReelShell bare={bare}
    l1="ביטול ברגע האחרון?" l2="המקום לא נשאר ריק." total={REEL2_FRAMES} outroAt={376}
    caps={[{t: 'התור שהתפנה מוצע לראשון ברשימה', a: 70, b: 190}, {t: 'ההצעה נשלחת באימייל, לזמן מוגבל', a: 206, b: 372}]}
    demo={[206, 372]}
    body={(f) => (<><WaitlistFlow f={f} /><OfferCard f={f} /></>)}
  />
);

// ---------------------------------------------------------------- reel 3: daily overview
export const REEL3_FRAMES = 480;
const ReportCard: React.FC<{f: number}> = ({f}) => {
  const inn = prog(f, 296, 328), out = prog(f, 398, 424);
  const L = f - 296;
  const kpis: [string, number, (n: number) => string][] = [
    ['תורים', 128, (n) => String(Math.round(n))],
    ['הכנסות', 14200, (n) => '₪' + Math.round(n).toLocaleString('en-US')],
    ['אי-הגעות', 3, (n) => Math.round(n) + '%'],
    ['לקוחות חוזרים', 64, (n) => Math.round(n) + '%'],
  ];
  if (inn <= 0.001 || out >= 0.999) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: inn * (1 - out), transform: `translateY(${-60 + (1 - inn) * 60}px)`, filter: `blur(${(1 - inn) * 8 + out * 8}px)`}}>
      <div style={{width: 940, direction: 'rtl', fontFamily}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div style={{fontWeight: 800, fontSize: 80, color: '#f2fffc'}}>דוחות</div>
          <div style={{fontWeight: 700, fontSize: 38, padding: '14px 32px', borderRadius: 999, border: `2px solid ${ACCENT}`, color: ACCENT, opacity: prog(L, 60, 82)}}>ייצוא ל-Excel</div>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26, marginTop: 34}}>
          {kpis.map(([label, v, fmt], i) => {
            const u = prog(L, 6 + i * 8, 30 + i * 8), n = prog(L, 14 + i * 8, 62 + i * 8);
            return (
              <div key={label} style={{...card, padding: '30px 38px', opacity: u, transform: `translateY(${(1 - u) * 40}px)`}}>
                <div style={{fontWeight: 500, fontSize: 42, color: '#9fc2bd'}}>{label}</div>
                <div style={{fontWeight: 800, fontSize: 104, color: '#f2fffc', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1}}>{fmt(v * n)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
export const Reel3: React.FC<{bare?: boolean}> = ({bare}) => (
  <ReelShell bare={bare}
    l1="כל התורים של היום." l2="במבט אחד." total={REEL3_FRAMES} outroAt={406}
    caps={[{t: 'תורים, תפוסה ושעות פנויות להיום', a: 70, b: 184}, {t: 'יומן יומי, שבועי וחודשי', a: 200, b: 290}, {t: 'דוחות והורדה ל-Excel', a: 306, b: 400}]}
    demo={[70, 400]}
    body={(f) => (
      <>
        <PhoneShot f={f} a={52} d={146} shots={[{src: 'm-owner.png', at: 0}]} h={1450} y={-110} />
        <MonitorScene f={f} />
        <ReportCard f={f} />
      </>
    )}
  />
);
const MonitorScene: React.FC<{f: number}> = ({f}) => {
  const a = 176, d = 124;
  const t = f - a;
  const k = prog(f, a, a + 28), out = prog(f, a + d - 22, a + d);
  if (k <= 0.001 || out >= 0.999) return null;
  const float = Math.sin(f / 26) * 5;
  return (
    <AbsoluteFill style={{perspective: 2600, opacity: k}}>
      <div style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) translate(${lerp(-60, 0, k) - 20}px, ${-250 + float - out * out * 1500}px) rotateY(${lerp(22, 12, prog(t, 0, d))}deg) rotateX(3deg) scale(${lerp(0.9, 1.02, prog(t, 0, d))})`}}>
        <Monitor w={1040} accent={ACCENT}>
          <Shot src="d-week.png" style={{filter: 'brightness(1.2) contrast(1.05)'}} />
          <Sheen f={f * 1.5} strength={0.7} />
        </Monitor>
      </div>
    </AbsoluteFill>
  );
};

export const REELS_META = {Reel1: REEL1_FRAMES, Reel2: REEL2_FRAMES, Reel3: REEL3_FRAMES};
