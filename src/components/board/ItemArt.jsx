import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { languages, receiptLines, skills } from '../../data/content.js';
import { CountUp } from '../../hooks/useCountUp.jsx';
import { Tape, Pin } from '../ui/Bits.jsx';
import { Heart, Mic, Play } from '../ui/Icons.jsx';
import Portrait from '../ui/Portrait.jsx';

/**
 * The visual for a board object. Sized in em so the same art renders on the
 * board (1em = 16px × board scale) and inside editorial tiles and spreads.
 */
export default function ItemArt({ item, context = 'board' }) {
  const Comp = ART[item.kind] || Fallback;
  return (
    <div className={`art art--${item.kind}`} style={{ width: `${item.board.w / 16}em` }}>
      <Comp item={item} context={context} />
    </div>
  );
}

function Fallback({ item }) {
  return <div className="paper pad">{item.title}</div>;
}

function Polaroid({ item }) {
  return (
    <div className="polaroid">
      <Tape tone="lilac" className="tape--top" />
      <div className="polaroid__photo">
        <Portrait />
      </div>
      <div className="polaroid__caption">
        <span className="hand">{item.caption}</span>
        <small>Writer • Director • Poet • Performer</small>
      </div>
    </div>
  );
}

function CallSheet({ item }) {
  return (
    <div className="callsheet">
      <div className="callsheet__clip" aria-hidden="true" />
      <div className="callsheet__paper">
        <div className="callsheet__head">
          <span>CALL SHEET</span>
          <span>2026</span>
        </div>
        <p className="callsheet__prod">PRODUCER BAZAAR</p>
        <p className="callsheet__sub">by Fipchain · Script Writer Intern</p>
        <ul className="callsheet__rows">
          <li><b>EP 01–30</b> original micro-drama</li>
          <li><b>TRANS.</b> scripts into English</li>
          <li><b>SCREEN</b> pitch decks · Startup Singham</li>
          <li><b>BLOG</b> behind the scenes, Swiped</li>
          <li><b>BUDGET</b> production sheets</li>
          <li><b>BRKDN</b> script + costume, dir. Kulandhai</li>
          <li><b>MAP</b> talent &amp; creators, Pondicherry</li>
        </ul>
        <span className="callsheet__stamp">30 EPS</span>
      </div>
    </div>
  );
}

const IG_TILES = ['blush', 'butter', 'lilac', 'rose', 'oat', 'blush', 'lilac', 'butter', 'rose'];

function Phone({ item, context }) {
  const [week, setWeek] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setWeek((w) => (w + 1) % 4), 1600);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="phone">
      <div className="phone__notch" aria-hidden="true" />
      <div className="phone__screen">
        <div className="phone__profile">
          <span className="phone__avatar" aria-hidden="true">P</span>
          <div>
            <b>pitolwalafurnishings</b>
            <small>Furniture &amp; décor</small>
          </div>
        </div>
        <div className="phone__grid" aria-hidden="true">
          {IG_TILES.map((t, i) => (
            <span key={i} className={`phone__tile bg-${t}`}>
              {i % 3 === 0 && <Play size={10} />}
            </span>
          ))}
        </div>
        <div className="phone__cal" aria-label="Content calendar">
          <div className="phone__cal-head">
            <span>Calendar</span>
            <span>Wk {week + 1}</span>
          </div>
          <div className="phone__cal-grid" aria-hidden="true">
            {Array.from({ length: 28 }).map((_, i) => {
              const inWeek = Math.floor(i / 7) === week;
              const kind = [1, 3, 5].includes(i % 7) ? (i % 7 === 1 ? 'reel' : i % 7 === 3 ? 'car' : 'story') : null;
              return (
                <motion.span
                  key={i}
                  className={`phone__day ${kind ? `is-${kind}` : ''}`}
                  animate={{ opacity: inWeek ? 1 : 0.35, scale: inWeek && kind ? 1.12 : 1 }}
                  transition={{ duration: 0.4 }}
                />
              );
            })}
          </div>
          <div className="phone__legend" aria-hidden="true">
            <span className="is-reel">Reel</span>
            <span className="is-car">Carousel</span>
            <span className="is-story">Story</span>
          </div>
        </div>
      </div>
      {context !== 'thumb' && (
        <span className="sticker-stat" aria-hidden="true">Insights ✓</span>
      )}
    </div>
  );
}

function Process({ item }) {
  return (
    <div className="process paper">
      <Tape tone="butter" className="tape--top" />
      <p className="hand process__title">How I run a page</p>
      <svg viewBox="0 0 300 90" className="process__svg" aria-hidden="true">
        <motion.path
          d="M18 46 C 50 14, 70 14, 100 46 S 150 78, 182 46 S 236 14, 282 46"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.4 }}
        />
      </svg>
      <ol className="process__steps">
        {item.steps.map((s, i) => (
          <motion.li
            key={s.label}
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 + i * 0.22 }}
          >
            {s.label}
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

function Render({ item }) {
  return (
    <div className={`render ${item.flicker ? 'render--flicker' : ''}`}>
      <Tape tone={item.tape || 'pink'} className="tape--top" />
      <div className="render__img">
        <img src={item.image} alt={`${item.title} render`} loading="lazy" draggable="false" />
        <span className="render__gloss" aria-hidden="true" />
        <span className="render__play" aria-hidden="true"><Play size={14} /></span>
      </div>
      <div className="render__cap">
        <b>{item.title}</b>
        <small>{item.caption}</small>
      </div>
    </div>
  );
}

function Film({ item }) {
  return (
    <div className={`film ${item.vertical ? 'film--vertical' : ''}`}>
      <div className="film__strip">
        <span className="film__holes" aria-hidden="true" />
        <div className="film__frame">
          <img src={item.image} alt={`Still from ${item.title}`} loading="lazy" draggable="false" />
          <span className="film__play" aria-hidden="true"><Play size={16} /></span>
        </div>
        <span className="film__holes" aria-hidden="true" />
      </div>
      <div className="film__cap">
        <b>{item.title}</b>
        <small>{item.credit}</small>
      </div>
      <Pin />
    </div>
  );
}

function PlaySticker({ item }) {
  return (
    <div className="play-sticker">
      <div className="play-sticker__btn">
        <Play size={34} />
      </div>
      <div className="play-sticker__count">
        <CountUp to={2} suffix="K" duration={1.2} />
        <small>subscribers</small>
      </div>
    </div>
  );
}

function Rosette() {
  return (
    <div className="rosette">
      <svg viewBox="0 0 120 180" aria-hidden="true" className="rosette__svg">
        <path d="M42 90 26 172l22-14 14 20 6-86z" fill="#D98FA0" />
        <path d="M78 90l16 82-22-14-14 20-6-86z" fill="#B8284F" />
        <g>
          {Array.from({ length: 16 }).map((_, i) => (
            <ellipse key={i} cx="60" cy="24" rx="11" ry="24" fill={i % 2 ? '#F4C6CF' : '#FBE3E8'} transform={`rotate(${i * 22.5} 60 60)`} />
          ))}
        </g>
        <circle cx="60" cy="60" r="30" fill="#FFFDF9" stroke="#D98FA0" strokeWidth="3" />
      </svg>
      <div className="rosette__text">
        <b>3rd</b>
        <small>Prize</small>
      </div>
      <span className="rosette__shine" aria-hidden="true" />
    </div>
  );
}

function Torn({ item }) {
  return (
    <div className="torn">
      <Tape tone="lilac" className="tape--corner" />
      <div className="torn__paper">
        <span className="torn__margin" aria-hidden="true" />
        <p className="torn__line">{item.line}</p>
        <p className="torn__meta">dhluvie.blogspot.com</p>
      </div>
    </div>
  );
}

function Book({ item }) {
  return (
    <div className={`book book--${item.color}`}>
      <span className="book__spine" aria-hidden="true" />
      <div className="book__cover">
        <small>Anthology</small>
        <b>{item.anthology}</b>
        <span className="book__rule" aria-hidden="true" />
        <span className="book__poem">{item.title}</span>
        <small className="book__by">Dhruvie Khanna</small>
      </div>
    </div>
  );
}

function Scratch({ item, context }) {
  const canvasRef = useRef(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (context !== 'board') return;
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    const { width, height } = c.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    c.width = width * dpr;
    c.height = height * dpr;
    ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, width, height);
    g.addColorStop(0, '#D9CFEA');
    g.addColorStop(0.5, '#F4C6CF');
    g.addColorStop(1, '#F7E7A9');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(43,32,36,.55)';
    ctx.font = `600 ${Math.max(12, width / 14)}px Caveat, cursive`;
    ctx.textAlign = 'center';
    ctx.fillText('scratch me ✦', width / 2, height / 2 + 6);
    ctx.globalCompositeOperation = 'destination-out';
    // Native listener so the board's drag gesture doesn't start on the card.
    const stop = (e) => e.stopPropagation();
    c.addEventListener('pointerdown', stop);
    return () => c.removeEventListener('pointerdown', stop);
  }, [context]);

  const scratch = (e) => {
    if (done) return;
    const c = canvasRef.current;
    const ctx = c.getContext('2d');
    const r = c.getBoundingClientRect();
    ctx.beginPath();
    ctx.arc(e.clientX - r.left, e.clientY - r.top, Math.max(14, r.width / 12), 0, Math.PI * 2);
    ctx.fill();
    // Sample a coarse grid to decide when enough is revealed.
    const img = ctx.getImageData(0, 0, c.width, c.height).data;
    let clear = 0;
    let total = 0;
    for (let i = 3; i < img.length; i += 4 * 97) {
      total++;
      if (img[i] === 0) clear++;
    }
    if (clear / total > 0.5) setDone(true);
  };

  return (
    <div className="scratch">
      <p className="scratch__label hand">fun fact</p>
      <div className="scratch__area">
        <p className="scratch__fact">{item.fact}</p>
        {context === 'board' && (
          <motion.canvas
            ref={canvasRef}
            className="scratch__canvas"
            onPointerMove={scratch}
            onClick={(e) => e.stopPropagation()}
            animate={{ opacity: done ? 0 : 1 }}
            data-cursor="scratch"
            aria-hidden="true"
          />
        )}
      </div>
      <Pin tone="lilac" />
    </div>
  );
}

function Ticket({ item }) {
  return (
    <div className={`ticket ticket--${item.tone}`}>
      <div className="ticket__main">
        <small>Admit one · Theatre</small>
        <b>{item.venue}</b>
        <span>Original play · Writer &amp; Performer</span>
      </div>
      <div className="ticket__stub" aria-hidden="true">
        <span>No.</span>
        <b>{item.venue === 'IIT Madras' ? '001' : '002'}</b>
      </div>
    </div>
  );
}

function MicSticker() {
  return (
    <div className="mic">
      <div className="mic__badge">
        <Mic size={44} />
      </div>
      <div className="mic__quote paper">
        <p className="hand">“The script is a plan. The room decides the show.”</p>
        <small>Emcee · media conclaves &amp; university events</small>
      </div>
    </div>
  );
}

function Lanyard({ item }) {
  return (
    <div className="lanyard">
      <span className="lanyard__strap" aria-hidden="true" />
      <div className="lanyard__badges">
        {item.badges.map((b, i) => (
          <div key={b.title} className={`badge badge--${i ? 'lilac' : 'blush'}`} title={b.impact}>
            <span className="badge__hole" aria-hidden="true" />
            <small>{i ? 'CREW' : 'COUNCIL'}</small>
            <b>{b.title}</b>
            <span>{b.org}</span>
            <em className="badge__impact">{b.impact}</em>
          </div>
        ))}
      </div>
    </div>
  );
}

function SkillsSheet({ context }) {
  const shown = context === 'board' ? skills.slice(0, 9) : skills;
  return (
    <div className="skillsheet">
      <p className="hand skillsheet__title">peel-off stickers ✦</p>
      <div className="skillsheet__grid">
        {shown.map((s, i) => (
          <span key={s.name} className={`skill-chip bg-${s.tone}`} style={{ rotate: `${((i * 37) % 9) - 4}deg` }}>
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}

function Toolkit() {
  const tools = skills.filter((s) => s.code);
  return (
    <div className="toolkit">
      <Tape tone="pink" className="tape--top" />
      <div className="toolkit__head">
        <span className="hand">software kit</span>
        <small>{tools.length} tools</small>
      </div>
      <ul className="toolkit__grid">
        {tools.map((s) => (
          <li key={s.name}>
            <span className={`toolkit__icon bg-${s.tone}`}>{s.code}</span>
            <small>{s.name.replace('Autodesk ', '').replace(' & PowerPoint', ' / PPT')}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Two tilted Reel frames with a "collab" badge and the hats worn. */
function Reels({ item }) {
  return (
    <div className="reels">
      <Tape tone="butter" className="tape--top" />
      <div className="reels__frames" aria-hidden="true">
        {item.reels.slice(0, 2).map((r, i) => (
          <span key={r.code} className={`reels__frame reels__frame--${i + 1}`}>
            <span className="reels__bar">
              <i />
              <b>{r.label}</b>
            </span>
            <span className="reels__play">
              <Play size={14} />
            </span>
            <span className="reels__lines">
              <i />
              <i />
            </span>
          </span>
        ))}
        <span className="reels__badge">
          {(item.badge || ['BRAND', 'COLLAB'])[0]}
          <br />
          {(item.badge || ['BRAND', 'COLLAB'])[1]}
        </span>
      </div>
      <p className="reels__caption hand">{item.caption}</p>
      <ul className="reels__hats">
        {item.hats.map((h, i) => (
          <li key={h} className={`bg-${['blush', 'lilac', 'butter', 'rose'][i % 4]}`}>{h}</li>
        ))}
      </ul>
    </div>
  );
}

function IndexCard() {
  const writing = skills.filter((s) => s.group === 'writing');
  return (
    <div className="indexcard">
      <Pin tone="lilac" />
      <p className="indexcard__title">WRITING SKILLS</p>
      <ul className="indexcard__list">
        {writing.map((s) => (
          <li key={s.name}>
            <span className="indexcard__tick" aria-hidden="true">✓</span>
            {s.name}
          </li>
        ))}
      </ul>
      <p className="indexcard__note hand">the skill under every other one ♡</p>
    </div>
  );
}

function Stamps() {
  return (
    <div className="stamps">
      {languages.map((l, i) => (
        <div key={l.name} className={`stamp bg-${l.tone}`} style={{ rotate: `${(i - 1) * 5}deg` }}>
          <div className="stamp__inner">
            <b>{l.native}</b>
            <small>{l.name}</small>
          </div>
        </div>
      ))}
    </div>
  );
}

function Receipt() {
  return (
    <div className="receipt">
      <p className="receipt__head">PINNED STUDIO<br /><small>receipt no. 0001</small></p>
      <ul>
        {receiptLines.map(([k, v]) => (
          <li key={k}><span>{k}</span><span>{v}</span></li>
        ))}
      </ul>
      <p className="receipt__total"><span>TOTAL</span><span>1 storyteller</span></p>
      <p className="receipt__thanks">thank you, come again ♡</p>
    </div>
  );
}

function Postcard() {
  return (
    <div className="mini-postcard">
      <div className="mini-postcard__left">
        <p className="hand">Say hello!</p>
        <small>hiring, collaborating or just saying hi</small>
      </div>
      <div className="mini-postcard__right">
        <span className="mini-postcard__stamp" aria-hidden="true"><Heart size={18} filled /></span>
        <span className="mini-postcard__line" />
        <span className="mini-postcard__line" />
        <span className="mini-postcard__line" />
      </div>
    </div>
  );
}

const ART = {
  polaroid: Polaroid,
  callsheet: CallSheet,
  phone: Phone,
  process: Process,
  render: Render,
  film: Film,
  play: PlaySticker,
  rosette: Rosette,
  torn: Torn,
  book: Book,
  scratch: Scratch,
  ticket: Ticket,
  mic: MicSticker,
  lanyard: Lanyard,
  skills: SkillsSheet,
  toolkit: Toolkit,
  indexcard: IndexCard,
  reels: Reels,
  stamps: Stamps,
  receipt: Receipt,
  postcard: Postcard,
};

