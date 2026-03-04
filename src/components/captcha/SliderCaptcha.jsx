import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './SliderCaptcha.css';

const THRESHOLD = 92; // percent of track that counts as "end"

export default function SliderCaptcha({ onVerified }) {
    const [dragging, setDragging] = useState(false);
    const [percent, setPercent] = useState(0);
    const [status, setStatus] = useState('idle'); // idle | dragging | success | fail
    const [leaving, setLeaving] = useState(false);

    const trackRef = useRef(null);
    const startXRef = useRef(null);
    const lastPercentRef = useRef(0);

    const computePercent = useCallback((clientX) => {
        const rect = trackRef.current.getBoundingClientRect();
        const thumbWidth = 52;
        const usableWidth = rect.width - thumbWidth;
        const relative = clientX - rect.left - thumbWidth / 2;
        return Math.min(100, Math.max(0, (relative / usableWidth) * 100));
    }, []);

    const onPointerDown = useCallback((e) => {
        if (status === 'success') return;
        e.currentTarget.setPointerCapture(e.pointerId);
        startXRef.current = e.clientX;
        setDragging(true);
        setStatus('dragging');
        setLeaving(false);
    }, [status]);

    const onPointerMove = useCallback((e) => {
        if (!dragging) return;
        const p = computePercent(e.clientX);
        lastPercentRef.current = p;
        setPercent(p);
    }, [dragging, computePercent]);

    const onPointerUp = useCallback(() => {
        if (!dragging) return;
        setDragging(false);

        if (lastPercentRef.current >= THRESHOLD) {
            setPercent(100);
            setStatus('success');
            setTimeout(() => onVerified?.(), 600);
        } else {
            setStatus('fail');
            setLeaving(true);
            setTimeout(() => {
                setPercent(0);
                lastPercentRef.current = 0;
                setStatus('idle');
                setLeaving(false);
            }, 700);
        }
    }, [dragging, onVerified]);

    useEffect(() => {
        if (dragging) {
            const up = () => onPointerUp();
            window.addEventListener('pointerup', up);
            return () => window.removeEventListener('pointerup', up);
        }
    }, [dragging, onPointerUp]);

    const thumbX = `calc(${percent}% * (1 - 52px / 100%))`;

    const trackLabel = {
        idle: 'Slide to verify',
        dragging: 'Keep going…',
        success: '✓ Verified',
        fail: 'Try again',
    }[status];

    return (
        <div className={`slider-captcha ${status}`}>
            <div className="slider-label">{trackLabel}</div>

            <div className="slider-track" ref={trackRef}>
                {/* Fill */}
                <motion.div
                    className="slider-fill"
                    animate={{ width: `calc(${percent}% * (1 - 52px / 100%) + 26px)` }}
                    transition={{ type: 'spring', stiffness: 400, damping: 40 }}
                />

                {/* Text inside track */}
                <span className="track-text">{status === 'success' ? '' : 'slide →'}</span>

                {/* Thumb */}
                <motion.div
                    className={`slider-thumb ${status}`}
                    style={{ left: `calc(${percent}% * (1 - 52px / 100%))` }}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    whileHover={status !== 'success' ? { scale: 1.05 } : {}}
                    animate={
                        status === 'fail'
                            ? { x: [0, -8, 8, -6, 6, 0] }
                            : status === 'success'
                                ? { scale: [1, 1.15, 1] }
                                : {}
                    }
                    transition={
                        status === 'fail'
                            ? { duration: 0.4, ease: 'easeInOut' }
                            : { duration: 0.4 }
                    }
                    aria-label="Slide to verify"
                    role="slider"
                    aria-valuenow={Math.round(percent)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    {status === 'success' ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                        </svg>
                    ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6" />
                        </svg>
                    )}
                </motion.div>
            </div>

            {status === 'fail' && (
                <motion.p
                    className="slider-error"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                >
                    Slide all the way to the end to verify
                </motion.p>
            )}
        </div>
    );
}
