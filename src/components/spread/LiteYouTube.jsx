import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play } from '../ui/Icons.jsx';

/** Thumbnail first, iframe only on click (FR-7). */
export default function LiteYouTube({ id, title, vertical = false }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={`lite-yt ${vertical ? 'lite-yt--vertical' : ''}`}>
      <AnimatePresence initial={false}>
        {playing ? (
          <motion.iframe
            key="iframe"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <motion.button
            key="poster"
            className="lite-yt__poster"
            onClick={() => setPlaying(true)}
            exit={{ opacity: 0 }}
            data-cursor="play"
            aria-label={`Play video: ${title}`}
          >
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
            <span className="lite-yt__shade" aria-hidden="true" />
            <motion.span className="lite-yt__btn" whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }} aria-hidden="true">
              <Play size={30} />
            </motion.span>
            <span className="lite-yt__label">Play film</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
