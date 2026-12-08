import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBoard } from '../../context/BoardContext.jsx';
import { cv, links, person, roles, web3formsKey, WEB3FORMS_URL } from '../../data/content.js';
import { ExtLink } from '../ui/Bits.jsx';
import { Download, Heart } from '../ui/Icons.jsx';

const ease = [0.16, 1, 0.3, 1];
const EMPTY = { name: '', email: '', company: '', role: '', message: '', botcheck: '' };

/** Send the postcard to Web3Forms, which emails it to the inbox tied to the key. */
async function sendPostcard(values, roleLabel) {
  const res = await fetch(WEB3FORMS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: web3formsKey,
      subject: `New postcard from ${values.name} (portfolio)`,
      from_name: 'Pinned · Portfolio postcard',
      replyto: values.email,
      name: values.name,
      email: values.email,
      company: values.company || '—',
      'hiring for': roleLabel,
      message: values.message,
      // Honeypot: only sent when a bot ticks it, as in Web3Forms' own examples.
      // (Sending it empty can get a real postcard silently filtered as spam.)
      ...(values.botcheck ? { botcheck: true } : {}),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.message || `HTTP ${res.status}`);
}

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Your name, please.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'A valid email so I can write back.';
  if (v.message.trim().length < 10) e.message = 'A few more words (10+ characters).';
  return e;
}

export default function Contact() {
  const { role } = useBoard();
  const [values, setValues] = useState({ ...EMPTY, role: role === 'all' ? '' : role });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sealing | sent | error

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`f-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setStatus('sealing');
    const roleLabel = roles.find((r) => r.key === values.role)?.label || 'Not specified';
    const sealAnimation = new Promise((r) => setTimeout(r, 1300)); // let the seal + envelope play
    try {
      if (web3formsKey) {
        await Promise.all([sendPostcard(values, roleLabel), sealAnimation]);
      } else {
        // No key configured: hand the letter to the visitor's mail app.
        const body = `${values.message}\n\n— ${values.name}${values.company ? `, ${values.company}` : ''}\nRole: ${roleLabel}\nReply to: ${values.email}`;
        window.location.href = `mailto:${person.email}?subject=${encodeURIComponent(
          `Hello from ${values.name}`
        )}&body=${encodeURIComponent(body)}`;
        await sealAnimation;
      }
      setStatus('sent');
    } catch (err) {
      console.error('Postcard failed to send:', err);
      setStatus('error');
    }
  };

  const reset = () => {
    setValues({ ...EMPTY });
    setStatus('idle');
  };

  return (
    <section id="contact" className="page contact" aria-labelledby="contact-title">
      <div className="page__inner">
        <motion.header
          className="page__head page__head--center"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease }}
        >
          <p className="kicker">Contact · Say hello</p>
          <h2 id="contact-title" className="page__title">
            Send me a <em>postcard.</em>
          </h2>
        </motion.header>

        <div className="contact__stage">
          <AnimatePresence mode="wait">
            {status !== 'sent' ? (
              <motion.div
                key="postcard"
                className="envelope-wrap"
                initial={{ opacity: 0, y: 30, rotate: -2 }}
                animate={
                  status === 'sealing'
                    ? { opacity: 1, y: 0, rotate: 0 }
                    : { opacity: 1, y: 0, rotate: -1 }
                }
                exit={{ x: '120vw', y: -160, rotate: 18, transition: { duration: 0.8, ease: [0.6, 0, 0.3, 1] } }}
                transition={{ type: 'spring', stiffness: 120, damping: 16 }}
              >
                <form className="postcard" onSubmit={submit} noValidate aria-describedby="postcard-note">
                  {/* Honeypot for spam bots: hidden from people and screen readers. */}
                  <input
                    type="checkbox"
                    name="botcheck"
                    className="postcard__honeypot"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    checked={Boolean(values.botcheck)}
                    onChange={(e) => setValues((v) => ({ ...v, botcheck: e.target.checked ? 'on' : '' }))}
                  />
                  <div className="postcard__left">
                    <p className="postcard__greet hand">Dear Dhruvie,</p>
                    <Field id="message" label="Message" error={errors.message}>
                      <textarea
                        id="f-message"
                        rows={6}
                        value={values.message}
                        onChange={set('message')}
                        placeholder="We loved your work and would like to talk about…"
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? 'e-message' : undefined}
                      />
                    </Field>
                    <p id="postcard-note" className="postcard__note">
                      Replies within a couple of days. Or write directly:{' '}
                      <a href={links.email}>{person.email}</a>
                    </p>
                  </div>
                  <div className="postcard__divider" aria-hidden="true" />
                  <div className="postcard__right">
                    <div className="postcard__stamp" aria-hidden="true">
                      <Heart size={26} filled />
                      <small>INDIA · ₹5</small>
                    </div>
                    <Field id="name" label="From" error={errors.name}>
                      <input id="f-name" value={values.name} onChange={set('name')} autoComplete="name" placeholder="Your name"
                        aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'e-name' : undefined} />
                    </Field>
                    <Field id="email" label="Email" error={errors.email}>
                      <input id="f-email" type="email" value={values.email} onChange={set('email')} autoComplete="email" placeholder="you@studio.com"
                        aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'e-email' : undefined} />
                    </Field>
                    <Field id="company" label="Company">
                      <input id="f-company" value={values.company} onChange={set('company')} autoComplete="organization" placeholder="Studio / agency" />
                    </Field>
                    <Field id="role" label="Hiring for">
                      <select id="f-role" value={values.role} onChange={set('role')}>
                        <option value="">Choose a role…</option>
                        {roles.map((r) => (
                          <option key={r.key} value={r.key}>{r.label}</option>
                        ))}
                        <option value="other">Something else</option>
                      </select>
                    </Field>
                    <div className="postcard__send">
                      <WaxSeal sealing={status === 'sealing'} />
                      <AnimatePresence>
                        {status === 'error' && (
                          <motion.p
                            className="form-error"
                            role="alert"
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }}
                            exit={{ opacity: 0 }}
                          >
                            The post office is closed. Try again, or{' '}
                            <a href={links.email}>email me directly</a>.
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                  <AnimatePresence>
                    {status === 'sealing' && (
                      <motion.div
                        className="postcard__flap"
                        initial={{ rotateX: -180, opacity: 0 }}
                        animate={{ rotateX: 0, opacity: 1 }}
                        transition={{ delay: 0.45, duration: 0.55, ease }}
                        aria-hidden="true"
                      />
                    )}
                  </AnimatePresence>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="sent"
                className="sent"
                role="status"
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 140, damping: 14 }}
              >
                <motion.span
                  className="sent__heart"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                >
                  <Heart size={42} filled />
                </motion.span>
                <h3>Posted ♡</h3>
                <p>
                  {web3formsKey
                    ? 'Your postcard is on its way. I’ll write back soon.'
                    : 'Your mail app should have opened with your postcard ready to send.'}
                </p>
                <button className="btn btn--ghost" onClick={reset}>Write another</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="contact__links">
          <motion.ul
            className="contact__socials"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={{ show: { transition: { staggerChildren: 0.06 } } }}
          >
            {[
              ['Email', links.email],
              ['Instagram', links.instagram],
              ['LinkedIn', links.linkedin],
              ['YouTube', links.youtube],
              ['Poetry Blog', links.blog],
            ].map(([label, href]) => (
              <motion.li key={label} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
                {href.startsWith('mailto:') ? (
                  <a className="social-link" href={href}>{label}</a>
                ) : (
                  <ExtLink className="social-link" href={href}>{label}</ExtLink>
                )}
              </motion.li>
            ))}
          </motion.ul>

          <div className="contact__cvs">
            <p className="kicker">Download a CV</p>
            <div className="contact__cv-list">
              <a className="btn btn--cherry btn--sm" href={cv.all} download>
                <Download /> General CV
              </a>
              {roles.map((r) => (
                <a key={r.key} className="btn btn--ghost btn--sm" href={cv[r.key]} download>
                  <Download /> {r.label}
                </a>
              ))}
            </div>
          </div>
          <p className="contact__location">📍 {person.location}, India</p>
        </div>
      </div>
    </section>
  );
}

function Field({ id, label, error, children }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={`f-${id}`}>{label}</label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.span
            id={`e-${id}`}
            className="field__error"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

function WaxSeal({ sealing }) {
  return (
    <motion.button
      type="submit"
      className="wax-seal"
      disabled={sealing}
      whileHover={sealing ? undefined : { scale: 1.06, rotate: -6 }}
      whileTap={{ scale: 0.92 }}
      animate={sealing ? { scale: [1.6, 0.9, 1], rotate: [-25, 6, 0] } : { scale: 1, rotate: 0 }}
      transition={sealing ? { duration: 0.6, times: [0, 0.6, 1], ease: 'easeOut' } : { type: 'spring', stiffness: 260, damping: 16 }}
      data-cursor="send"
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path
          d="M50 4c8 0 10 6 17 8s14-1 18 6-2 11 0 18 8 10 6 18-9 8-13 14-1 14-8 18-12-2-20 0-11 8-18 6-7-9-13-13-14-2-17-9 3-12 1-19-8-10-5-17 10-6 14-12 3-13 10-15 9 5 13 4z"
          fill="#B8284F"
        />
        <circle cx="50" cy="50" r="30" fill="none" stroke="#8E1D3C" strokeWidth="3" />
        <text x="50" y="60" textAnchor="middle" fontFamily="'Playfair Display', serif" fontStyle="italic" fontWeight="700" fontSize="30" fill="#F4C6CF">
          D
        </text>
      </svg>
      <span className="wax-seal__label">{sealing ? 'Sealing…' : 'Seal & send'}</span>
    </motion.button>
  );
}
