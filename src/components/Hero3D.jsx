import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Bone,
  CalendarDays,
  Check,
  Heart,
  PawPrint,
  Play,
  Plus,
  Sparkles,
  Square,
  Star,
} from 'lucide-react';
import DogScene from './DogScene.jsx';

const HEART_COLORS = ['coral', 'butter', 'rose'];
const TREAT_MESSAGES = ['Biscuit loves that!', 'Biscuit jumps for joy!', 'Yum! Biscuit ate the treat.'];

export default function Hero3D({ onAdd, onBook, hideDog = false, playing = false, onTogglePlay }) {
  const rotationTarget = useRef(-0.1);
  const dragState = useRef({ active: false, startX: 0, startRotation: 0, moved: false, pointerId: null });
  const [isDragging, setIsDragging] = useState(false);
  const [treatKey, setTreatKey] = useState(0);
  const [hearts, setHearts] = useState([]);
  const [miniAdded, setMiniAdded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const heartId = useRef(0);
  const timers = useRef([]);
  const miniTimer = useRef(null);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => {
      query.removeEventListener?.('change', update);
      timers.current.forEach(clearTimeout);
      clearTimeout(miniTimer.current);
    };
  }, []);

  useEffect(() => {
    if (hideDog) setHearts([]);
  }, [hideDog]);

  const triggerTreat = () => {
    if (hideDog) return;
    setTreatKey((key) => key + 1);

    const batch = Array.from({ length: 7 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      return {
        id: ++heartId.current,
        left: 50 + side * (7 + Math.random() * 13),
        top: 27 + Math.random() * 11,
        drift: side * (12 + Math.random() * 24),
        delay: 140 + i * 55 + Math.round(Math.random() * 70),
        rotate: -22 + Math.random() * 44,
        size: 20 + Math.round(Math.random() * 12),
        color: HEART_COLORS[i % HEART_COLORS.length],
      };
    });
    setHearts((current) => [...current, ...batch]);

    const ids = new Set(batch.map((heart) => heart.id));
    const timeout = setTimeout(() => {
      setHearts((current) => current.filter((heart) => !ids.has(heart.id)));
      timers.current = timers.current.filter((entry) => entry !== timeout);
    }, 2500);
    timers.current.push(timeout);
  };

  const handlePointerDown = (event) => {
    if (event.target.closest('a, button')) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    dragState.current = {
      active: true,
      startX: event.clientX,
      startRotation: rotationTarget.current,
      moved: false,
      pointerId: event.pointerId,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (event) => {
    const drag = dragState.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;

    const dx = event.clientX - drag.startX;
    if (Math.abs(dx) > 6) drag.moved = true;
    if (drag.moved) {
      rotationTarget.current = drag.startRotation + dx * 0.011;
    }
  };

  const endDrag = (event) => {
    const drag = dragState.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;

    drag.active = false;
    try {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    } catch {
      /* pointer capture may already be released */
    }
    setIsDragging(false);
    if (!drag.moved && event.type === 'pointerup') triggerTreat();
  };

  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      triggerTreat();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      rotationTarget.current -= 0.4;
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      rotationTarget.current += 0.4;
    }
  };

  const addMiniProduct = () => {
    onAdd('harness');
    setMiniAdded(true);
    clearTimeout(miniTimer.current);
    miniTimer.current = setTimeout(() => setMiniAdded(false), 1600);
  };

  return (
    <section className="hero" id="top">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="eyebrow">
            <span>Pet goods + gentle care</span>
          </div>

          <h1 className="hero-title">
            <span>Good goods</span>
            <span className="hero-title__line">
              for <em>good ones.</em>
            </span>
          </h1>

          <p className="hero-lede">
            Thoughtful essentials and gentle, expert care — made for the dogs and cats who make your house a home.
          </p>

          <div className="hero-actions">
            <a className="btn btn-primary" href="#shop">
              <span>Shop the essentials</span>
              <span className="btn-icon">
                <ArrowDown size={17} strokeWidth={2.4} />
              </span>
            </a>
            <button type="button" className="btn btn-ghost" onClick={() => onBook('grooming')}>
              <CalendarDays size={18} />
              <span>Book a service</span>
            </button>
          </div>

          <div className="hero-proof">
            <div className="avatar-stack" aria-hidden="true">
              <span className="avatar avatar--butter">M</span>
              <span className="avatar avatar--sky">J</span>
              <span className="avatar avatar--coral">T</span>
              <span className="avatar avatar--ink">
                <PawPrint size={16} />
              </span>
            </div>
            <div className="hero-proof__text">
              <span className="stars" aria-label="Rated 4.9 out of 5">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} size={14} fill="currentColor" strokeWidth={0} />
                ))}
              </span>
              <p>
                <strong>4.9</strong> from 2,400+ happy pet parents
              </p>
            </div>
          </div>
        </div>

        <div
          className={`hero-stage${isDragging ? ' is-dragging' : ''}`}
          role="group"
          tabIndex={0}
          aria-label="Interactive 3D dog named Biscuit. Drag or use the arrow keys to spin him. Tap him, press Enter, or use the Feed a treat button to give him a treat."
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={handleKeyDown}
        >
          <div className="stage-backdrop" aria-hidden="true">
            <div className="stage-rings" />
            <div className="stage-sun" />
            <div className="stage-dots" />
            <svg className="stage-spark stage-spark--one" viewBox="0 0 40 40">
              <path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" />
            </svg>
            <svg className="stage-spark stage-spark--two" viewBox="0 0 40 40">
              <path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" />
            </svg>
          </div>

          <DogScene
            rotationTarget={rotationTarget}
            treatKey={treatKey}
            reducedMotion={reducedMotion}
            hideDog={hideDog}
          />

          <div className="stage-topline">
            <span className="stage-chip">
              <Sparkles size={14} />
              New: the Everywhere Harness
            </span>
            <button
              type="button"
              className={`stage-play${playing ? ' is-playing' : ''}`}
              onClick={onTogglePlay}
              aria-pressed={playing}
            >
              {playing ? (
                <Square size={13} fill="currentColor" strokeWidth={0} />
              ) : (
                <Play size={14} fill="currentColor" strokeWidth={0} />
              )}
              <span>{playing ? 'Stop playing' : 'Play with me'}</span>
            </button>
          </div>

          <div className="stage-hearts" aria-hidden="true">
            {hearts.map((heart) => (
              <span
                key={heart.id}
                className={`stage-heart stage-heart--${heart.color}`}
                style={{
                  left: `${heart.left}%`,
                  top: `${heart.top}%`,
                  '--drift': `${heart.drift}px`,
                  '--rot': `${heart.rotate}deg`,
                  animationDelay: `${heart.delay}ms`,
                }}
              >
                <Heart size={heart.size} fill="currentColor" strokeWidth={1.5} />
              </span>
            ))}
          </div>

          <div className="stage-product" onPointerDown={(event) => event.stopPropagation()}>
            <span className="stage-product__swatch">
              <PawPrint size={20} />
            </span>
            <div className="stage-product__copy">
              <span>Studio favorite</span>
              <strong>
                Everywhere Harness<span className="stage-product__price"> · $42</span>
              </strong>
            </div>
            <button
              type="button"
              className={`stage-product__add${miniAdded ? ' is-added' : ''}`}
              onClick={addMiniProduct}
              aria-label={miniAdded ? 'Everywhere Harness added to bag' : 'Add Everywhere Harness to bag'}
            >
              {miniAdded ? <Check size={18} strokeWidth={2.6} /> : <Plus size={19} strokeWidth={2.6} />}
            </button>
          </div>

          {!hideDog && (
            <button
              type="button"
              className="stage-feed"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={triggerTreat}
            >
              <Bone size={16} strokeWidth={2.4} />
              <span>Feed a treat</span>
            </button>
          )}

          <span className="sr-only" aria-live="polite">
            {treatKey > 0 ? TREAT_MESSAGES[(treatKey - 1) % TREAT_MESSAGES.length] : ''}
          </span>
        </div>
      </div>

      <div className="container hero-footnote">
        <span className="hero-footnote__item">
          <Check size={15} /> 30-night pet test on every good
        </span>
        <span className="hero-footnote__item">
          <Check size={15} /> Free shipping over $60
        </span>
        <button type="button" className="text-link" onClick={() => onBook('grooming')}>
          New here? Meet &amp; greets are free <ArrowUpRight size={16} />
        </button>
      </div>
    </section>
  );
}
