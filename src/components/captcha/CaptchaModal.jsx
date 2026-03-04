import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SliderCaptcha from './SliderCaptcha';
import ImageCaptcha from './ImageCaptcha';
import './CaptchaModal.css';

const CHALLENGE_TYPES = [
    { id: 'slider', label: 'Slide to Verify', icon: '↔️' },
    { id: 'image', label: 'Image Select', icon: '🖼️' },
];

export default function CaptchaModal({ isOpen, onVerified, onClose }) {
    const [activeType, setActiveType] = useState('slider');
    const [verified, setVerified] = useState(false);
    const [key, setKey] = useState(0); // force remount on type change

    const handleVerified = useCallback(() => {
        setVerified(true);
        setTimeout(() => {
            onVerified?.();
        }, 1200);
    }, [onVerified]);

    const switchType = useCallback((type) => {
        if (type === activeType) return;
        setActiveType(type);
        setVerified(false);
        setKey(k => k + 1);
    }, [activeType]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        className="modal-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        className="modal-container"
                        initial={{ opacity: 0, scale: 0.92, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.94, y: 10 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        role="dialog"
                        aria-modal="true"
                        aria-label="CAPTCHA Verification"
                    >
                        {/* Header */}
                        <div className="modal-header">
                            <div className="modal-title-group">
                                <div className="modal-shield">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="modal-title">Human Verification</h2>
                                    <p className="modal-subtitle">Complete the challenge below</p>
                                </div>
                            </div>
                            <button className="modal-close" onClick={onClose} aria-label="Close">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        </div>

                        {/* Type Switcher */}
                        <div className="type-tabs">
                            {CHALLENGE_TYPES.map(type => (
                                <button
                                    key={type.id}
                                    className={`type-tab ${activeType === type.id ? 'active' : ''}`}
                                    onClick={() => switchType(type.id)}
                                    disabled={verified}
                                >
                                    <span>{type.icon}</span>
                                    <span>{type.label}</span>
                                </button>
                            ))}
                        </div>

                        {/* Challenge Area */}
                        <div className="modal-body">
                            <AnimatePresence mode="wait">
                                {verified ? (
                                    <motion.div
                                        key="success"
                                        className="success-state"
                                        initial={{ opacity: 0, scale: 0.85 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ type: 'spring', stiffness: 350, damping: 26 }}
                                    >
                                        <motion.div
                                            className="success-ring"
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
                                        >
                                            <motion.div
                                                initial={{ pathLength: 0 }}
                                                animate={{ pathLength: 1 }}
                                            >
                                                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                    <motion.polyline
                                                        points="20 6 9 17 4 12"
                                                        initial={{ pathLength: 0 }}
                                                        animate={{ pathLength: 1 }}
                                                        transition={{ duration: 0.4, delay: 0.25 }}
                                                    />
                                                </svg>
                                            </motion.div>
                                        </motion.div>
                                        <motion.p
                                            className="success-title"
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.3 }}
                                        >
                                            You're human! 🎉
                                        </motion.p>
                                        <motion.p
                                            className="success-subtitle"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: 0.45 }}
                                        >
                                            Verification successful
                                        </motion.p>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key={`challenge-${activeType}-${key}`}
                                        initial={{ opacity: 0, x: 12 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -12 }}
                                        transition={{ duration: 0.22 }}
                                    >
                                        {activeType === 'slider' ? (
                                            <SliderCaptcha onVerified={handleVerified} />
                                        ) : (
                                            <ImageCaptcha onVerified={handleVerified} />
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Footer */}
                        <div className="modal-footer">
                            <div className="footer-brand">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                </svg>
                                <span>Protected by VerifyAI</span>
                            </div>
                            <div className="footer-links">
                                <span>Privacy</span>
                                <span>·</span>
                                <span>Terms</span>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
