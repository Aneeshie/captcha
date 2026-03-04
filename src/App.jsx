import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CaptchaModal } from './components/captcha';
import './App.css';

export default function App() {
  const [captchaOpen, setCaptchaOpen] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleVerified = useCallback(() => {
    setIsVerified(true);
    setCaptchaOpen(false);
  }, []);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (!isVerified) {
      setCaptchaOpen(true);
      return;
    }
    setSubmitted(true);
  }, [isVerified]);

  const handleReset = useCallback(() => {
    setIsVerified(false);
    setSubmitted(false);
  }, []);

  return (
    <div className="app">
      {/* Background grid */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '440px' }}>
        {/* Header */}
        <div className="app-header">
          <div className="logo">
            <div className="logo-icon">🛡️</div>
            <span style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.02em' }}>VerifyAI</span>
          </div>
          <h1>Smart CAPTCHA System</h1>
          <p>
            Slide to prove you're human, or solve an image challenge — your choice.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {submitted ? (
            /* ── Submitted / Success card ── */
            <motion.div
              key="done"
              className="demo-card"
              initial={{ opacity: 0, scale: 0.93, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 340, damping: 26 }}
              style={{ textAlign: 'center' }}
            >
              <motion.div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: '50%',
                  background: 'rgba(34,197,94,0.12)',
                  border: '2px solid rgba(34,197,94,0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  fontSize: '2rem',
                }}
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
              >
                ✅
              </motion.div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>Form Submitted!</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 24 }}>
                You passed the CAPTCHA and submitted the form successfully.
              </p>
              <button className="submit-btn" onClick={handleReset}>
                Start Over
              </button>
            </motion.div>
          ) : (
            /* ── Demo Form card ── */
            <motion.div
              key="form"
              className="demo-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: 'spring', stiffness: 340, damping: 26 }}
            >
              <p className="demo-card-title">Demo Sign-Up Form</p>

              <form onSubmit={handleSubmit} noValidate>
                <div className="demo-field">
                  <label htmlFor="name">Full Name</label>
                  <input id="name" type="text" placeholder="John Doe" autoComplete="name" />
                </div>

                <div className="demo-field">
                  <label htmlFor="email">Email</label>
                  <input id="email" type="email" placeholder="john@example.com" autoComplete="email" />
                </div>

                <div className="demo-field">
                  <label htmlFor="password">Password</label>
                  <input id="password" type="password" placeholder="••••••••" autoComplete="new-password" />
                </div>

                {/* Verification status */}
                <div style={{ marginTop: 16, marginBottom: 4 }}>
                  <AnimatePresence mode="wait">
                    {isVerified ? (
                      <motion.div
                        key="verified"
                        className="verified-badge"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                          <polyline points="9 12 11 14 15 10" />
                        </svg>
                        Human verification passed
                      </motion.div>
                    ) : (
                      <motion.button
                        key="captcha-trigger"
                        type="button"
                        className="captcha-trigger"
                        onClick={() => setCaptchaOpen(true)}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          width: '100%',
                          padding: '12px 14px',
                          background: 'var(--bg-elevated)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-sm)',
                          color: 'var(--text-secondary)',
                          fontSize: '0.85rem',
                          fontFamily: 'inherit',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'border-color 0.2s',
                        }}
                      >
                        <span style={{
                          width: 20, height: 20,
                          borderRadius: 4,
                          border: '2px solid var(--border)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0,
                        }} />
                        <span>I'm not a robot</span>
                        <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          🛡️ VerifyAI
                        </span>
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>

                <button type="submit" className="submit-btn" style={{ marginTop: 14 }}>
                  {isVerified ? 'Create Account →' : 'Verify & Submit'}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <CaptchaModal
        isOpen={captchaOpen}
        onVerified={handleVerified}
        onClose={() => setCaptchaOpen(false)}
      />
    </div>
  );
}
