import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { items } from '../../data/content.js';
import { CountUp } from '../../hooks/useCountUp.jsx';
import ItemArt from '../board/ItemArt.jsx';
import SkillsPeel from '../ui/SkillsPeel.jsx';
import LiteYouTube from './LiteYouTube.jsx';

const ease = [0.16, 1, 0.3, 1];

export function SpreadHero({ item }) {
  switch (item.variant) {
    case 'film':
      return (
        <div className={`spread-hero spread-hero--film ${item.vertical ? 'is-vertical' : ''}`}>
          <LiteYouTube id={item.videoId} title={item.title} vertical={item.vertical} />
          <div className="spread-hero__logline">
            <p className="kicker">Logline</p>
            <p className="serif-lead">{item.logline}</p>
          </div>
        </div>
      );
    case 'render':
      return (
        <div className={`spread-hero spread-hero--render ${item.video === 'shorts' ? 'is-vertical' : ''}`}>
          <LiteYouTube id={item.videoId} title={item.title} vertical={item.video === 'shorts'} />
          <ProcessPeel item={item} />
        </div>
      );
    case 'script':
      return <TypewriterPage item={item} />;
    case 'social':
      return <SocialHero item={item} />;
    case 'poem':
      return <PoemReveal item={item} />;
    case 'skills':
      return (
        <div className="spread-hero spread-hero--skills">
          <p className="kicker">Hover or tap a sticker to peel it</p>
          <SkillsPeel groups={item.skillGroups} />
        </div>
      );
    case 'reels':
      return <ReelsHero item={item} />;
    case 'process':
    case 'feature':
    default:
      return (
        <div className="spread-hero spread-hero--art">
          <motion.div
            className="spread-hero__art"
            style={{ fontSize: item.board.w < 200 ? '24px' : '20px' }}
            initial={{ rotate: -6, scale: 0.9, opacity: 0 }}
            animate={{ rotate: -2, scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 120, damping: 14, delay: 0.2 }}
          >
            <ItemArt item={item} context="spread" />
          </motion.div>
        </div>
      );
  }
}

export function SpreadExtras({ item }) {
  const navigate = useNavigate();
  const { search } = useLocation();

  if (item.variant === 'script') {
    return (
      <div className="spread-extras">
        <div className="numbers-strip">
          {item.numbers.map((n) => (
            <div key={n.label} className="numbers-strip__item">
              <CountUp to={n.value} className="numbers-strip__value" />
              <span>{n.label}</span>
            </div>
          ))}
        </div>
        <ol className="timeline">
          {item.timeline.map((t, i) => (
            <motion.li
              key={t.when}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.5, ease }}
            >
              <b>{t.when} 2026</b>
              <span>{t.what}</span>
            </motion.li>
          ))}
        </ol>
      </div>
    );
  }
  if (item.related) {
    const rel = items.find((i) => i.slug === item.related);
    return (
      <div className="spread-extras">
        <button
          className="btn btn--ghost"
          onClick={() => navigate({ pathname: `/work/${rel.slug}`, search }, { replace: true, preventScrollReset: true })}
        >
          Read about the poem: {rel.title} →
        </button>
      </div>
    );
  }
  return null;
}

/** The two collab Reels, embedded from Instagram, with the hats worn. */
function ReelsHero({ item }) {
  // Instagram embeds post their content height; size each frame to fit it.
  const frames = useRef([]);
  const [heights, setHeights] = useState({});
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== 'https://www.instagram.com') return;
      let data = e.data;
      try {
        if (typeof data === 'string') data = JSON.parse(data);
      } catch {
        return;
      }
      const h = data?.type === 'MEASURE' && Number(data.details?.height);
      if (!h) return;
      const i = frames.current.findIndex((f) => f && f.contentWindow === e.source);
      if (i >= 0) setHeights((prev) => (prev[i] === h ? prev : { ...prev, [i]: h }));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);
  return (
    <div className="spread-hero spread-hero--reels">
      <ul className="reels-hats" aria-label="My role on these Reels">
        {item.hats.map((h, i) => (
          <motion.li
            key={h}
            className={`stat-sticker bg-${['blush', 'lilac', 'butter', 'rose'][i % 4]}`}
            initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: ((i * 7) % 9) - 4 }}
            transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.3 + i * 0.1 }}
          >
            <b>{h}</b>
            <small>by me</small>
          </motion.li>
        ))}
      </ul>
      <div className="reels-embeds">
        {item.reels.map((r, i) => (
          <motion.figure
            key={r.code}
            className="reel-embed"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + i * 0.15, duration: 0.6, ease }}
          >
            <div className="reel-embed__frame" style={heights[i] ? { height: Math.min(heights[i], 720) } : undefined}>
              <iframe
                ref={(el) => (frames.current[i] = el)}
                src={`https://www.instagram.com/${r.type}/${r.code}/embed`}
                title={`${item.title}: ${r.label}`}
                loading="lazy"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </div>
            <figcaption>
              <span>{r.label}</span>
              <a href={r.href} target="_blank" rel="noopener noreferrer">
                Open on Instagram ↗
              </a>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </div>
  );
}

/** Process peel-back wipe: texture → lighting → final (PRD 7.5). */
function ProcessPeel({ item }) {
  const [v, setV] = useState(0);
  const stages = item.process || [
    { label: 'Texture', filter: 'grayscale(1) contrast(1.1) brightness(1.15)' },
    { label: 'Lighting', filter: 'saturate(.35) contrast(1.25) brightness(.8)' },
    { label: 'Final render', filter: 'none' },
  ];
  const texClip = Math.max(0, 100 - Math.min(v, 100));
  const lightClip = Math.max(0, 100 - Math.max(0, v - 100));
  const stageIdx = v < 50 ? 0 : v < 150 ? 1 : 2;
  return (
    <div className="peelback">
      <p className="kicker">Peel back the process</p>
      <div className="peelback__frame">
        <img src={stages[2].image || item.image} alt={`${item.title}: final render`} style={{ filter: stages[2].filter }} />
        <img
          src={stages[1].image || item.image}
          alt=""
          aria-hidden="true"
          style={{ filter: stages[1].filter, clipPath: `inset(0 ${100 - lightClip}% 0 0)` }}
        />
        <img
          src={stages[0].image || item.image}
          alt=""
          aria-hidden="true"
          style={{ filter: stages[0].filter, clipPath: `inset(0 ${100 - texClip}% 0 0)` }}
        />
        <motion.span className="peelback__label" key={stageIdx} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          {stages[stageIdx].label}
        </motion.span>
      </div>
      <input
        type="range"
        min="0"
        max="200"
        value={v}
        onChange={(e) => setV(Number(e.target.value))}
        className="peelback__range"
        aria-label="Peel from texture to lighting to final render"
        aria-valuetext={stages[stageIdx].label}
      />
      <div className="peelback__stops" aria-hidden="true">
        {stages.map((s, i) => (
          <button key={s.label} tabIndex={-1} className={i === stageIdx ? 'is-active' : ''} onClick={() => setV(i * 100)}>
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function TypewriterPage({ item }) {
  return (
    <div className="spread-hero spread-hero--script">
      <div className="typewriter-page">
        <p className="typewriter-page__slug">INT. PRODUCER BAZAAR WRITERS’ ROOM — DAY</p>
        <p className="typewriter-page__action">
          A desk buried in index cards. Thirty of them, numbered, pinned in a grid. DHRUVIE (20s) moves one card three places to the left.
        </p>
        {item.did.map((line, i) => (
          <motion.p
            key={line}
            className="typewriter-page__line"
            initial={{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
            whileInView={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.9, delay: i * 0.08, ease: 'linear' }}
          >
            <span className="typewriter-page__cue">{String(i + 1).padStart(2, '0')}.</span> {line}
          </motion.p>
        ))}
        <p className="typewriter-page__slug typewriter-page__end">SMASH CUT TO: EPISODE 30.</p>
      </div>
    </div>
  );
}

function SocialHero({ item }) {
  return (
    <div className="spread-hero spread-hero--social">
      <div className="spread-hero__phone" style={{ fontSize: '22px' }}>
        <ItemArt item={item} context="spread" />
      </div>
      <div className="social-stats">
        <p className="kicker">Tracked in Insights, every week</p>
        <div className="social-stats__grid">
          {item.kpis.map((k, i) => (
            <motion.div
              key={k}
              className={`stat-sticker bg-${['blush', 'lilac', 'butter', 'rose'][i % 4]}`}
              initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
              whileInView={{ opacity: 1, scale: 1, rotate: ((i * 7) % 9) - 4 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.15 + i * 0.1 }}
            >
              <b>{k}</b>
              <small>optimised</small>
            </motion.div>
          ))}
        </div>
        <div className="formats">
          {['Reels', 'Carousels', 'Interactive Stories', 'Monthly calendar'].map((f) => (
            <span key={f} className="chip">{f}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Poem revealed line by line with an ink-write blur (PRD 8.8). */
function PoemReveal({ item }) {
  return (
    <div className="spread-hero spread-hero--poem">
      <div className="poem-page">
        {item.anthology && (
          <p className="poem-page__meta">
            {item.anthology} Anthology · {item.publisher}
          </p>
        )}
        <div className="poem-page__lines">
          {item.lines.map((l, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ delay: 0.4 + i * 0.45, duration: 0.9, ease }}
            >
              {l}
            </motion.p>
          ))}
        </div>
        <motion.span
          className="poem-page__sign hand"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 + item.lines.length * 0.45 }}
        >
          — Dhruvie
        </motion.span>
      </div>
    </div>
  );
}
