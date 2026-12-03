import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, interpolateColors, staticFile, useCurrentFrame} from 'remotion';
import {Background, Phone, Shot, fontFamily, lerp} from './Promo';

// Three vertical Tori reels (9:16, 30 fps) for the daily social batch. Real screenshots in public/shots
// or motion graphics with the product's real labels; invented numbers are labelled "נתוני דמו".
// poster stills hide every overlay text (hook, captions, demo tag, outro): the visual only
const PosterCtx = React.createContext(false);
const ACCENT = '#4fd1bb', BG = '#050d0e', BAD = '#ff7a8a', AMBER = '#ffc15e';
const soft = Easing.bezier(0.45, 0, 0.2, 1);
const prog = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: soft});

// scene wrapper: soft fade + small slide + blur, absolute frames
const Scene: React.FC<{f: number; a: number; b: number; children: React.ReactNode; first?: boolean; last?: boolean}> = ({f, a, b, children, first, last}) => {
  const inn = first ? 1 : prog(f, a, a + 24), out = last ? 1 : 1 - prog(f, b - 24, b);
  if (f < a - 1 || f > b + 1) return null;
  const o = inn * out;
  return <AbsoluteFill style={{opacity: o, transform: `translateY(${(1 - inn) * 40 - (1 - out) * 30}px)`, filter: `blur(${(1 - o) * 7}px)`}}>{children}</AbsoluteFill>;
};

const Hook: React.FC<{f: number; lines: string[]; hot: number; end: number; size?: number}> = ({f, lines, hot, end, size = 112}) => {
  if (React.useContext(PosterCtx)) return null;
  const out = 1 - prog(f, end - 22, end);
  if (out <= 0.001) return null;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: out, transform: `scale(${lerp(1.0, 1.05, f / end)})`}}>
      <div style={{direction: 'rtl', fontFamily, textAlign: 'center', width: 940}}>
        {lines.map((l, i) => (
          <div key={i} style={{fontWeight: 800, fontSize: size, lineHeight: 1.18, color: i === hot ? ACCENT : '#f2fffc', textShadow: '0 6px 40px rgba(0,0,0,.8)'}}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Caption: React.FC<{f: number; a: number; b: number; text: string}> = ({f, a, b, text}) => {
  if (React.useContext(PosterCtx)) return null;
  const u = prog(f, a, a + 14) * (1 - prog(f, b - 14, b));
  if (u <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1650, display: 'flex', justifyContent: 'center', opacity: u, transform: `translateY(${(1 - u) * 16}px)`}}>
      <div style={{direction: 'rtl', fontFamily, fontWeight: 700, fontSize: 54, color: '#f2fffc', background: 'rgba(5,16,18,.86)', border: `2px solid ${ACCENT}88`, borderRadius: 999, padding: '20px 52px', maxWidth: 1000, textAlign: 'center', boxShadow: '0 12px 40px rgba(0,0,0,.5)'}}>{text}</div>
    </div>
  );
};

const DemoTag: React.FC<{top: number; f: number; a: number; b: number}> = ({top, f, a, b}) => React.useContext(PosterCtx) ? null : (
  <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: prog(f, a, a + 20) * (1 - prog(f, b - 20, b))}}>
    <div style={{direction: 'rtl', fontFamily, fontWeight: 700, fontSize: 34, color: '#b4d9d3', background: 'rgba(255,255,255,.08)', borderRadius: 999, padding: '8px 26px'}}>נתוני דמו</div>
  </div>
);

const Outro: React.FC<{f: number; a: number; line: string}> = ({f, a, line}) => {
  if (React.useContext(PosterCtx)) return null;
  const u = prog(f, a, a + 26), drift = (f - a) / 60; // linear, never eases to a stop
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: u, transform: `scale(${1 + drift * 0.16}) translateY(${-drift * 30}px)`}}>
      <div style={{direction: 'rtl', textAlign: 'center', fontFamily}}>
        <div style={{fontWeight: 800, fontSize: 104, color: '#f2fffc', marginBottom: 40, lineHeight: 1.2, whiteSpace: 'pre-line'}}>{line}</div>
        <div style={{fontWeight: 800, fontSize: 150, letterSpacing: 10, color: ACCENT, textShadow: `0 0 60px ${ACCENT}66`}}>TORI</div>
        <div style={{fontWeight: 600, fontSize: 52, color: '#d6efeb', marginTop: 12}}>ניהול יומן ותורים</div>
      </div>
    </AbsoluteFill>
  );
};

export type ReelProps = {poster?: boolean};
const Stage: React.FC<{f: number; poster?: boolean; children: React.ReactNode}> = ({f, poster = false, children}) => (
  <PosterCtx.Provider value={poster}>
    <AbsoluteFill style={{background: BG}}>
      <Background accent={ACCENT} bg={BG} f={f} />
      {children}
    </AbsoluteFill>
  </PosterCtx.Provider>
);

const PhoneStack: React.FC<{f: number; a: number; b: number; shots: {src: string; t0: number}[]}> = ({f, a, b, shots}) => {
  const u = prog(f, a, a + 28), out = 1 - prog(f, b - 24, b);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: u * out, transform: `translateY(${(1 - u) * 70 - 40}px) scale(${lerp(0.96, 1.0, u) + (f - a) * 0.0005})`}}>
      <Phone h={1250} accent={ACCENT} glow={0.9}>
        {shots.map((s, i) => <Shot key={s.src} src={s.src} opacity={i === 0 ? 1 : prog(f, s.t0, s.t0 + 24)} />)}
      </Phone>
    </AbsoluteFill>
  );
};

// ---------- P1: customer books alone (pain-first hook) ----------
export const ToriReelBook: React.FC<ReelProps> = ({poster}) => {
  const f = useCurrentFrame();
  return (
    <Stage f={f} poster={poster}>
      <Hook f={f} lines={['עוד הודעה:', '"מתי אתה פנוי?"']} hot={1} end={78} />
      <PhoneStack f={f} a={58} b={398} shots={[{src: 'm-date.png', t0: 0}, {src: 'm-time.png', t0: 190}, {src: 'm-confirm.png', t0: 292}]} />
      <DemoTag top={150} f={f} a={70} b={398} />
      <Caption f={f} a={86} b={186} text="הלקוח בוחר יום" />
      <Caption f={f} a={196} b={288} text="ורואה רק שעות פנויות" />
      <Caption f={f} a={298} b={394} text="התור נקבע ומאושר מיד" />
      <Outro f={f} a={398} line={"הם קובעים.\nאתם עובדים."} />
    </Stage>
  );
};

// ---------- P2: owner sees the day at a glance (insight hook) ----------
const WeekPan: React.FC<{f: number; a: number; b: number}> = ({f, a, b}) => {
  const u = prog(f, a, a + 26), out = 1 - prog(f, b - 24, b);
  const S = 1.2, W = 1040, H = 1000;
  const tx = lerp(-923 * S, -130 * S, prog(f, a + 34, a + 140));
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: u * out, transform: `translateY(${(1 - u) * 60 - 40}px)`}}>
      <div style={{position: 'relative', width: W, height: H, borderRadius: 34, overflow: 'hidden', background: '#0b1213', border: `2px solid ${ACCENT}88`, boxShadow: `0 0 90px ${ACCENT}44, 0 30px 80px rgba(0,0,0,.6)`}}>
        <Img src={staticFile('shots/d-week.png')} style={{position: 'absolute', left: 0, top: 0, width: 1920 * S, height: 1080 * S, transform: `translate(${tx}px, ${-100 * S}px)`, filter: 'brightness(1.12)'}} />
      </div>
    </AbsoluteFill>
  );
};

export const ToriReelOwner: React.FC<ReelProps> = ({poster}) => {
  const f = useCurrentFrame();
  return (
    <Stage f={f} poster={poster}>
      <Hook f={f} lines={['כל היום שלכם', 'במבט אחד']} hot={1} end={78} />
      <PhoneStack f={f} a={58} b={226} shots={[{src: 'm-owner.png', t0: 0}]} />
      <WeekPan f={f} a={214} b={386} />
      <DemoTag top={150} f={f} a={70} b={386} />
      <Caption f={f} a={86} b={214} text="תורים היום, תפוסה ושעות פנויות" />
      <Caption f={f} a={236} b={382} text="ובמבט שבועי רואים איפה יש חלון" />
      <Outro f={f} a={386} line="היומן שלכם. מסודר." />
    </Stage>
  );
};

// ---------- P3: waitlist refills a cancelled slot, reminder confirms arrival (relief hook) ----------
const card: React.CSSProperties = {direction: 'rtl', borderRadius: 40, padding: '38px 46px', background: 'linear-gradient(135deg, rgba(10,32,34,.95), rgba(5,16,18,.95))', boxShadow: '0 24px 60px rgba(0,0,0,.55)'};

const WaitlistScene: React.FC<{f: number; a: number; b: number}> = ({f, a, b}) => {
  const L = f - a;
  const s2 = prog(L, 52, 68), s3 = prog(L, 104, 120);
  const col = s3 > 0 ? interpolateColors(s3, [0, 1], [AMBER, ACCENT]) : interpolateColors(s2, [0, 1], [BAD, AMBER]);
  const labels: [string, number][] = [['בוטל', 1 - s2], ['הוצע לממתין', s2 * (1 - s3)], ['נקבע', s3]];
  return (
    <Scene f={f} a={a} b={b}>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{...card, width: 940, transform: `scale(${1.04 + L * 0.0004})`, border: `2px solid ${col}99`}}>
          <div style={{fontFamily, fontWeight: 800, fontSize: 48, color: ACCENT, marginBottom: 24}}>רשימת המתנה</div>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <div>
              <div style={{fontFamily, fontWeight: 800, fontSize: 130, color: '#f2fffc', fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>10:30</div>
              <div style={{fontFamily, fontWeight: 500, fontSize: 40, color: '#9fc2bd', marginTop: 8}}>תספורת גברים</div>
            </div>
            <div style={{position: 'relative', fontFamily, fontWeight: 800, fontSize: 52, borderRadius: 999, minWidth: 380, height: 112, color: col, border: `3px solid ${col}`, background: col + '22', boxShadow: `0 0 50px ${col}55`}}>
              {labels.map(([t, o]) => <span key={t} style={{position: 'absolute', left: 0, right: 0, top: '50%', textAlign: 'center', opacity: o, transform: `translateY(calc(-50% + ${(1 - o) * 10}px))`}}>{t}</span>)}
            </div>
          </div>
          <div style={{position: 'relative', height: 60, marginTop: 34}}>
            {[['לקוח ביטל תור', 1 - s2], ['ההצעה נשלחה אוטומטית לממתין הראשון', s2 * (1 - s3)], ['המועד התמלא מחדש', s3]].map(([t, o]) => (
              <div key={t as string} style={{position: 'absolute', right: 0, left: 0, fontFamily, fontWeight: 600, fontSize: 40, color: '#cfe8e4', opacity: o as number}}>{t}</div>
            ))}
          </div>
        </div>
      </AbsoluteFill>
      <DemoTag top={1260} f={f} a={a + 10} b={b} />
    </Scene>
  );
};

const ReminderScene: React.FC<{f: number; a: number; b: number}> = ({f, a, b}) => {
  const L = f - a;
  const press = prog(L, 70, 80) - prog(L, 84, 96), done = prog(L, 78, 94);
  return (
    <Scene f={f} a={a} b={b}>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{...card, width: 940, transform: `scale(${1.04 + L * 0.0004})`, border: `2px solid ${ACCENT}99`}}>
          <div style={{fontFamily, fontWeight: 800, fontSize: 48, color: ACCENT, marginBottom: 26}}>תזכורת אוטומטית</div>
          <div style={{fontFamily, fontWeight: 600, fontSize: 56, lineHeight: 1.3, color: '#e6f6f3', background: 'rgba(255,255,255,.06)', borderRadius: 30, padding: '30px 36px'}}>תזכורת: מחר ב-10:30</div>
          <div style={{display: 'flex', justifyContent: 'center', marginTop: 40}}>
            <div style={{position: 'relative', fontFamily, fontWeight: 800, fontSize: 56, padding: '28px 54px', borderRadius: 999, minWidth: 520, textAlign: 'center', color: interpolateColors(done, [0, 1], [ACCENT, '#04100f']), background: interpolateColors(done, [0, 1], [ACCENT + '00', ACCENT + 'ff']), border: `3px solid ${ACCENT}`, transform: `scale(${1 - 0.06 * press})`, boxShadow: `0 0 ${60 * done}px ${ACCENT}88`}}>
              <span style={{opacity: 1 - done, display: 'inline-block'}}>אישור הגעה</span>
              <span style={{opacity: done, position: 'absolute', left: 0, right: 0, top: '50%', transform: `translateY(-50%) scale(${lerp(0.9, 1, done)})`}}>הגעה אושרה ✓</span>
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <DemoTag top={1260} f={f} a={a + 10} b={b} />
    </Scene>
  );
};

export const ToriReelWaitlist: React.FC<ReelProps> = ({poster}) => {
  const f = useCurrentFrame();
  return (
    <Stage f={f} poster={poster}>
      <Hook f={f} lines={['ביטול ברגע האחרון?', 'המקום לא נשאר ריק']} hot={1} end={78} size={92} />
      <WaitlistScene f={f} a={58} b={244} />
      <ReminderScene f={f} a={232} b={426} />
      <Caption f={f} a={86} b={236} text="התור התפנה? הממתין מקבל הצעה" />
      <Caption f={f} a={262} b={420} text="תזכורת ואישור הגעה בלחיצה" />
      <Outro f={f} a={430} line="פחות חורים ביומן." />
    </Stage>
  );
};
