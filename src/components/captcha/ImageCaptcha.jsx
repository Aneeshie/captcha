import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './ImageCaptcha.css';

// Emoji-based image grid — no external images needed
const CHALLENGES = [
    {
        label: 'traffic lights',
        emoji: '🚦',
        description: 'Select all images with traffic lights',
        tiles: [
            { emoji: '🚦', isTarget: true },
            { emoji: '🌳', isTarget: false },
            { emoji: '🚦', isTarget: true },
            { emoji: '🏠', isTarget: false },
            { emoji: '🐕', isTarget: false },
            { emoji: '🚦', isTarget: true },
            { emoji: '🚗', isTarget: false },
            { emoji: '🌸', isTarget: false },
            { emoji: '🚦', isTarget: true },
        ],
    },
    {
        label: 'bicycles',
        emoji: '🚲',
        description: 'Select all images containing a bicycle',
        tiles: [
            { emoji: '🚗', isTarget: false },
            { emoji: '🚲', isTarget: true },
            { emoji: '🏍️', isTarget: false },
            { emoji: '🚲', isTarget: true },
            { emoji: '🛵', isTarget: false },
            { emoji: '🚲', isTarget: true },
            { emoji: '✈️', isTarget: false },
            { emoji: '🚌', isTarget: false },
            { emoji: '🚲', isTarget: true },
        ],
    },
    {
        label: 'fire hydrants',
        emoji: '🚒',
        description: 'Select all fire hydrant images',
        tiles: [
            { emoji: '🌊', isTarget: false },
            { emoji: '🚿', isTarget: false },
            { emoji: '🪣', isTarget: true },
            { emoji: '🚒', isTarget: true },
            { emoji: '🌧️', isTarget: false },
            { emoji: '🪣', isTarget: true },
            { emoji: '🐟', isTarget: false },
            { emoji: '🚒', isTarget: true },
            { emoji: '🌿', isTarget: false },
        ],
    },
    {
        label: 'mountains',
        emoji: '⛰️',
        description: 'Select all images with mountains',
        tiles: [
            { emoji: '⛰️', isTarget: true },
            { emoji: '🏖️', isTarget: false },
            { emoji: '🌋', isTarget: true },
            { emoji: '🌊', isTarget: false },
            { emoji: '⛰️', isTarget: true },
            { emoji: '🌴', isTarget: false },
            { emoji: '🗻', isTarget: true },
            { emoji: '🏜️', isTarget: false },
            { emoji: '⛰️', isTarget: true },
        ],
    },
];

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

export default function ImageCaptcha({ onVerified }) {
    const [challengeIndex] = useState(() => Math.floor(Math.random() * CHALLENGES.length));
    const challenge = CHALLENGES[challengeIndex];

    const [tiles, setTiles] = useState(() => shuffle(challenge.tiles).map((t, i) => ({ ...t, id: i })));
    const [selected, setSelected] = useState(new Set());
    const [status, setStatus] = useState('idle'); // idle | success | fail

    const targetCount = useMemo(() => tiles.filter(t => t.isTarget).length, [tiles]);

    const toggle = useCallback((id) => {
        if (status !== 'idle') return;
        setSelected(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    }, [status]);

    const verify = useCallback(() => {
        const correct = tiles.filter(t => t.isTarget).map(t => t.id);
        const allCorrect = correct.every(id => selected.has(id)) && selected.size === correct.length;

        if (allCorrect) {
            setStatus('success');
            setTimeout(() => onVerified?.(), 800);
        } else {
            setStatus('fail');
            setTimeout(() => {
                setSelected(new Set());
                setStatus('idle');
            }, 1200);
        }
    }, [tiles, selected, onVerified]);

    const refresh = useCallback(() => {
        setTiles(shuffle(challenge.tiles).map((t, i) => ({ ...t, id: i })));
        setSelected(new Set());
        setStatus('idle');
    }, [challenge]);

    return (
        <div className={`image-captcha ${status}`}>
            <div className="image-captcha-header">
                <div className="challenge-icon">{challenge.emoji}</div>
                <div>
                    <p className="challenge-description">{challenge.description}</p>
                    <p className="challenge-hint">
                        {targetCount} image{targetCount !== 1 ? 's' : ''} to find · {selected.size} selected
                    </p>
                </div>
            </div>

            <div className="image-grid">
                {tiles.map((tile, idx) => (
                    <motion.button
                        key={tile.id}
                        className={`image-tile ${selected.has(tile.id) ? 'selected' : ''} ${status === 'success' && tile.isTarget ? 'correct' : ''} ${status === 'fail' && selected.has(tile.id) && !tile.isTarget ? 'wrong' : ''}`}
                        onClick={() => toggle(tile.id)}
                        whileHover={status === 'idle' ? { scale: 1.04 } : {}}
                        whileTap={status === 'idle' ? { scale: 0.97 } : {}}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.04, type: 'spring', stiffness: 300 }}
                        aria-pressed={selected.has(tile.id)}
                        aria-label={`Tile ${idx + 1}`}
                    >
                        <span className="tile-emoji">{tile.emoji}</span>
                        <AnimatePresence>
                            {selected.has(tile.id) && (
                                <motion.div
                                    className="tile-overlay"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.button>
                ))}
            </div>

            <div className="image-captcha-footer">
                <button className="refresh-btn" onClick={refresh} aria-label="Refresh challenge">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="23 4 23 10 17 10" />
                        <polyline points="1 20 1 14 7 14" />
                        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                    </svg>
                    New challenge
                </button>

                <AnimatePresence mode="wait">
                    {status === 'success' ? (
                        <motion.span
                            key="success"
                            className="status-text success"
                            initial={{ opacity: 0, x: 8 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                        >
                            ✓ Correct!
                        </motion.span>
                    ) : status === 'fail' ? (
                        <motion.span
                            key="fail"
                            className="status-text fail"
                            initial={{ opacity: 0, x: 8 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                        >
                            ✗ Try again
                        </motion.span>
                    ) : (
                        <motion.button
                            key="verify"
                            className="verify-btn"
                            onClick={verify}
                            disabled={selected.size === 0}
                            whileHover={selected.size > 0 ? { scale: 1.02 } : {}}
                            whileTap={selected.size > 0 ? { scale: 0.98 } : {}}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            Verify
                        </motion.button>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
