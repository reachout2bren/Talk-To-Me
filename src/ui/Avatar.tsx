import type { Backdrop, Tutor } from '../data/scenes';
import type { Mouth } from '../lib/text';

const MOUTHS: Record<Mouth, React.ReactNode> = {
  closed: <path d="M179 236q21 15 42 0" fill="none" stroke="#7a2a22" strokeWidth="5" strokeLinecap="round" />,
  small: <path d="M183 235q17-5 34 0q-4 13-17 13t-17-13z" fill="#6d1f1b" />,
  open: <><path d="M178 232q22-7 44 0q-3 31-22 31t-22-31z" fill="#6d1f1b" /><path d="M182 233q18-5 36 0l-2 6h-32z" fill="#fff" /><path d="M188 257q12-9 24 0q-5 6-12 6t-12-6z" fill="#e0705f" /></>,
  wide: <><path d="M174 233q26-6 52 0q-5 19-26 19t-26-19z" fill="#6d1f1b" /><path d="M178 234q22-5 44 0l-3 7h-38z" fill="#fff" /></>,
  round: <ellipse cx="200" cy="243" rx="11" ry="13" fill="#6d1f1b" />,
};

function Backdrop({ kind }: { kind: Backdrop }) {
  switch (kind) {
    case 'cafe':
      return <>
        <rect width="800" height="600" fill="#f2664c" />
        <rect y="0" width="800" height="70" fill="#d93820" />
        <path d="M70 120h210v230H70z" fill="#bfe3f5" /><path d="M70 270q60-50 110-14t100-20v114H70z" fill="#8fc7e3" />
        <path d="M70 120h210v230H70zM175 120v230M70 232h210" fill="none" stroke="#fff" strokeWidth="12" />
        <path d="M530 170h220M530 290h220" stroke="#8f2415" strokeWidth="14" />
        {[548, 590, 632, 674, 716].map((x, i) => <g key={x}>
          <path d={`M${x} 128h26v35h-26z`} fill={i % 2 ? '#ffd23f' : '#fff'} /><path d={`M${x + 18} 128h8v35h-8z`} fill="#22223a" opacity=".14" />
          <path d={`M${x - 2} 252q15-14 30 0v31h-30z`} fill={i % 2 ? '#bfe3f5' : '#ffd23f'} />
        </g>)}
        <path d="M400 0v44" stroke="#22223a" strokeWidth="4" /><path d="M362 78q4-36 38-36t38 36z" fill="#ffd23f" />
      </>;
    case 'market':
      return <>
        <rect width="800" height="600" fill="#bfe3f5" />
        <path d="M0 330V190h110v-50h120v80h110v110zM560 330V170h90v-40h150v200z" fill="#8fc7e3" />
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 80} 0h80v88q-40 44-80 0z`} fill={i % 2 ? '#fff' : '#d93820'} />)}
        <path d="M0 0h800v16H0z" fill="#22223a" opacity=".15" />
        <path d="M0 390h800v210H0z" fill="#a4562f" /><path d="M0 390h800v16H0z" fill="#c9743f" />
        {[30, 90, 150, 60, 120].map((x, i) => <circle key={i} cx={x + 10} cy={i > 2 ? 338 : 372} r="28" fill={i > 2 ? '#ff8f4d' : '#f5772b'} />)}
        {[600, 660, 720, 630, 690].map((x, i) => <circle key={i} cx={x + 20} cy={i > 2 ? 338 : 372} r="28" fill={i > 2 ? '#ffd23f' : '#f5b921'} />)}
      </>;
    case 'street':
      return <>
        <rect width="800" height="600" fill="#ffd9a8" />
        <circle cx="610" cy="130" r="52" fill="#fff3d6" />
        <path d="M0 600V210h150v-70h110v460zM560 600V190h120v-60h120v470z" fill="#e88a5d" />
        <path d="M0 600V280h110v320zM670 600V260h130v340z" fill="#c4553a" />
        {[24, 66].map((x) => [310, 380, 450].map((y) => <path key={`${x}${y}`} d={`M${x} ${y}h22v36h-22z`} fill="#ffd23f" />))}
        {[694, 742].map((x) => [290, 360, 430].map((y) => <path key={`${x}${y}`} d={`M${x} ${y}h24v36h-24z`} fill="#ffd23f" />))}
        <path d="M0 500h800v100H0z" fill="#5b4a5e" />
        <path d="M588 500V230" stroke="#22223a" strokeWidth="10" /><path d="M520 236h110l22 22-22 22H520z" fill="#1f6f8b" /><path d="M656 300H560l-22 20 22 20h96z" fill="#fff" />
      </>;
    case 'park':
      return <>
        <rect width="800" height="600" fill="#cdeaf7" />
        <path d="M80 90q10-34 48-28 20-30 54-8 40-4 38 36zM560 130q8-28 40-24 16-24 46-6 32-2 32 30z" fill="#fff" />
        <path d="M0 360q190-110 400-40t400-30v310H0z" fill="#7fbf7a" /><path d="M0 440q260-70 800 0v160H0z" fill="#5ba465" />
        <path d="M118 400V270h24v130zM668 410V250h26v160z" fill="#7a4a30" />
        <path d="M130 130c70 0 100 50 84 98 6 50-50 74-84 66-40 8-92-20-82-70-12-50 30-94 82-94z" fill="#3f8a55" /><path d="M176 156c40 26 50 60 38 84-6 40-50 60-84 54 60-20 74-80 46-138z" fill="#2f7046" />
        <path d="M682 100c76 0 104 54 90 104 6 50-50 78-92 70-46 8-96-26-88-74-10-54 36-100 90-100z" fill="#4b9a5f" /><path d="M734 130c36 28 46 60 38 80-4 46-52 70-92 64 62-20 84-84 54-144z" fill="#37804d" />
      </>;
    case 'study':
      return <>
        <rect width="800" height="600" fill="#1f6f8b" /><path d="M0 480h800v120H0z" fill="#17536a" />
        {[60, 550].map((x) => <g key={x}>
          <path d={`M${x} 70h200v380H${x}z`} fill="#8a4a2c" />
          {[90, 212, 334].map((y, r) => <g key={y}><path d={`M${x + 14} ${y}h172v100h-172z`} fill="#5f2f1b" />
            {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${x + 20 + i * 26} ${y + 14 + ((i * 7 + r * 5) % 4) * 7}h20V${y + 100}h-20z`} fill={['#ffd23f', '#f2664c', '#bfe3f5', '#fff', '#f5b921', '#8fc7e3'][(i + r * 2) % 6]} />)}</g>)}
        </g>)}
      </>;
  }
}

/** Things in front of the tutor, so they stand in the scene and not on it. */
function Foreground({ kind }: { kind: Backdrop }) {
  if (kind !== 'cafe') return null;
  return <>
    <path d="M0 524h800v76H0z" fill="#8f2415" /><path d="M0 524h800v14H0z" fill="#ffd9cf" />
    <path d="M150 478h70v18q0 28-35 28t-35-28z" fill="#fff" /><path d="M218 484q26-2 24 14t-28 14" fill="none" stroke="#fff" strokeWidth="8" /><path d="M200 478h20v18q0 26-30 28 12-14 10-46z" fill="#22223a" opacity=".12" />
    <g className="steam" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8"><path d="M172 464q-10-14 0-26t0-24" /><path d="M196 464q-10-14 0-26t0-24" /></g>
    <path d="M590 524q0-50 50-50t50 50z" fill="#f5b06a" /><path d="M612 490l14 14M634 480l14 16M658 484l10 14" stroke="#c9743f" strokeWidth="6" strokeLinecap="round" />
  </>;
}

function Person({ t, mouth, mood }: { t: Tutor; mouth: Mouth; mood: Mood }) {
  const { skin, shade, hair } = t;
  return (
    <g className={`person ${mood}`}>
      {t.style === 'bob' && <path d="M200 46c-84 0-108 62-104 134 2 52-10 78-22 100 60 22 192 22 252 0-12-22-24-48-22-100 4-72-20-134-104-134z" fill={hair} />}
      {t.style === 'bun' && <><circle cx="200" cy="38" r="38" fill={hair} /><path d="M200 52c-78 0-98 54-94 124h188c4-70-16-124-94-124z" fill={hair} /></>}
      <path d="M30 470q4-120 106-142l64-14 64 14q102 22 106 142z" fill={t.top} />
      <path d="M264 328q102 22 106 142h-60q2-90-46-142z" fill="#22223a" opacity=".16" />
      <path d="M152 324l48 44 48-44 14 6-62 74-62-74z" fill={t.collar} />
      <path d="M168 262h64v62q-32 38-64 0z" fill={shade} />
      <g className="head">
        <ellipse cx="112" cy="188" rx="15" ry="23" fill={shade} /><ellipse cx="288" cy="188" rx="15" ry="23" fill={shade} />
        <path d="M200 72c58 0 86 40 86 98 0 72-40 122-86 122s-86-50-86-122c0-58 28-98 86-98z" fill={skin} />
        <path d="M262 98c36 60 18 150-62 194 46 0 86-50 86-122 0-32-8-56-24-72z" fill={shade} opacity=".45" />
        <g className="brows" stroke={hair} strokeWidth="7" strokeLinecap="round" fill="none"><path d="M144 154q16-11 32-4" /><path d="M224 150q16-7 32 4" /></g>
        <g className="eyes">
          <ellipse cx="161" cy="184" rx="14" ry="12" fill="#fff" /><ellipse cx="239" cy="184" rx="14" ry="12" fill="#fff" />
          <circle cx="162" cy="185" r="8.5" fill="#2a1a17" /><circle cx="238" cy="185" r="8.5" fill="#2a1a17" />
          <circle cx="165" cy="181" r="3" fill="#fff" /><circle cx="241" cy="181" r="3" fill="#fff" />
        </g>
        <path d="M200 188q-9 22-3 25t12 0" fill="none" stroke={shade} strokeWidth="5" strokeLinecap="round" />
        <circle cx="142" cy="218" r="13" fill="#e8604a" opacity=".22" /><circle cx="258" cy="218" r="13" fill="#e8604a" opacity=".22" />
        {MOUTHS[mouth]}
        {t.style === 'bob' && <path d="M108 190c-6-84 34-124 92-124s98 40 92 124c-10-34-24-56-40-70-34 22-80 28-112 18-14 12-26 28-32 52z" fill={hair} />}
        {t.style === 'bun' && <path d="M110 178c-4-74 34-112 90-112s94 38 90 112c-10-32-34-60-90-66-56 6-80 34-90 66z" fill={hair} />}
        {t.style === 'short' && <><path d="M112 172c-14-82 34-116 88-116s102 34 88 116c-6-18-10-34-18-48-40-14-100-14-140 0-8 14-12 30-18 48z" fill={hair} />
          <path d="M150 262q50 30 100 0-14 34-50 34t-50-34z" fill={hair} opacity=".55" /></>}
      </g>
    </g>
  );
}

export type Mood = 'idle' | 'talking' | 'listening' | 'thinking';

export function Stage({ tutor, backdrop, mouth, mood }: { tutor: Tutor; backdrop: Backdrop; mouth: Mouth; mood: Mood }) {
  return (
    <svg className="stage" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${tutor.name}, your conversation partner`}>
      <Backdrop kind={backdrop} />
      <g transform="translate(170 66) scale(1.15)"><Person t={tutor} mouth={mouth} mood={mood} /></g>
      <Foreground kind={backdrop} />
    </svg>
  );
}
