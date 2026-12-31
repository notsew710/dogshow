import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  GraduationCap,
  Heart,
  HeartHandshake,
  Leaf,
  Mail,
  MapPin,
  PawPrint,
  Phone,
  Plus,
  Scissors,
  ShieldCheck,
  Star,
  Sun,
  Truck,
} from 'lucide-react';
import Header from './components/Header.jsx';
import Hero3D from './components/Hero3D.jsx';
import BookingModal from './components/BookingModal.jsx';
import BagDrawer from './components/BagDrawer.jsx';
import ScrollCompanion from './components/ScrollCompanion.jsx';
import { PRODUCTS, REVIEWS, SERVICES } from './data/content.js';

const SERVICE_ICONS = {
  grooming: Scissors,
  training: GraduationCap,
  daycare: Sun,
};

const MARQUEE_ITEMS = [
  'Small-batch goods',
  'Gentle, fear-free grooming',
  'Vet-reviewed formulas',
  'Recyclable packaging',
  'Made for dogs & cats',
  '1% back to shelters',
];

const STORY_POINTS = [
  { icon: Leaf, title: 'Small batches, real ingredients', text: 'No mystery fillers. Just materials and recipes we would use on our own animals.' },
  { icon: HeartHandshake, title: 'Gentle by default', text: 'Force-free grooming and training, with breaks, treats, and plenty of say.' },
  { icon: Heart, title: '1% back to shelters', text: 'Every order helps fund beds, food, and vet care for rescue animals nearby.' },
];

const STORY_STATS = [
  { value: '12k+', label: 'happy pets' },
  { value: '38', label: 'rescue partners' },
  { value: '8 yrs', label: 'in Portland' },
];

// Where the note line starts on the bubble (anchor) and the spot it points at on
// the product photo (x, y as fractions of the original image).
const NOTE_TAIL = {
  harness: { anchor: 0.5, x: 0.46, y: 0.64 },
  bed: { anchor: 0.5, x: 0.47, y: 0.63 },
  bowl: { anchor: 0.5, x: 0.4, y: 0.82 },
  wash: { anchor: 0.5, x: 0.46, y: 0.58 },
};

function ProductCard({ product, index, onAdd }) {
  const [added, setAdded] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [tail, setTail] = useState({ left: 50, angle: 0, len: 0 });
  const timer = useRef(null);
  const noteRef = useRef(null);
  const bubbleRef = useRef(null);
  const photoRef = useRef(null);
  const noteId = `product-note-${product.id}`;
  const geom = NOTE_TAIL[product.id] ?? { anchor: 0.5, x: 0.5, y: 0.6 };
  const { anchor, x: targetX, y: targetY } = geom;

  useEffect(() => () => clearTimeout(timer.current), []);

  // Aim the note line from the bubble edge at the chosen point on the photo.
  const updateTail = useCallback(() => {
    const note = noteRef.current;
    const bubble = bubbleRef.current;
    const photo = photoRef.current;
    if (!note || !bubble || !photo || !photo.naturalWidth) return;
    const artW = note.clientWidth;
    const artH = note.clientHeight;
    const scale = Math.max(artW / photo.naturalWidth, artH / photo.naturalHeight);
    const endX = (artW - photo.naturalWidth * scale) / 2 + targetX * photo.naturalWidth * scale;
    const endY = (artH - photo.naturalHeight * scale) / 2 + targetY * photo.naturalHeight * scale;
    const startX = bubble.offsetLeft + anchor * bubble.offsetWidth;
    const startY = bubble.offsetTop + bubble.offsetHeight - 1;
    const dx = endX - startX;
    const dy = endY - startY;
    setTail({
      left: Math.round(anchor * 1000) / 10,
      angle: Math.round(((-Math.atan2(dx, dy) * 180) / Math.PI) * 10) / 10,
      len: Math.max(1, Math.round(Math.hypot(dx, dy))),
    });
  }, [anchor, targetX, targetY]);

  useEffect(() => {
    const note = noteRef.current;
    const bubble = bubbleRef.current;
    updateTail();
    if (!note || !bubble || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(updateTail);
    ro.observe(note);
    ro.observe(bubble);
    return () => ro.disconnect();
  }, [updateTail]);

  const handleAdd = () => {
    onAdd(product.id);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className={`product-card${noteOpen ? ' is-open' : ''}`}>
      <div className="product-top">
        <button
          type="button"
          className="product-index"
          aria-expanded={noteOpen}
          aria-controls={noteId}
          aria-label={noteOpen ? `Hide note about ${product.name}` : `Show note about ${product.name}`}
          onClick={() => setNoteOpen((open) => !open)}
        >
          <span>0{index + 1}</span>
          <Plus size={13} strokeWidth={2.8} aria-hidden="true" />
        </button>
      </div>
      <div className="product-art" style={{ backgroundColor: product.bg }}>
        <span className="product-badge">{product.badge}</span>
        <img
          ref={photoRef}
          className="product-photo"
          src={product.image}
          alt={product.imageAlt}
          loading="lazy"
          decoding="async"
          onLoad={updateTail}
        />
        <div
          id={noteId}
          ref={noteRef}
          className={`product-note${noteOpen ? ' is-open' : ''}`}
          aria-hidden={!noteOpen}
          style={{
            '--note-left': `${tail.left}%`,
            '--note-angle': `${tail.angle}deg`,
            '--note-len': `${tail.len}px`,
          }}
        >
          <div className="product-note__bubble" ref={bubbleRef}>
            <strong>{product.name}</strong>
            <span>{product.note}</span>
            <i className="product-note__tail" aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="product-info">
        <div className="product-meta">
          <span>{product.category}</span>
          <strong>${product.price}</strong>
        </div>
        <h3>{product.name}</h3>
        <p>{product.blurb}</p>
        <button
          type="button"
          className={`add-btn${added ? ' is-added' : ''}`}
          onClick={handleAdd}
          aria-label={`Add ${product.name} to bag`}
        >
          <span className="add-btn__label">{added ? 'Added to bag' : 'Add to bag'}</span>
          <span className="add-btn__icon">
            {added ? <Check size={17} strokeWidth={2.6} /> : <Plus size={17} strokeWidth={2.6} />}
          </span>
        </button>
      </div>
    </article>
  );
}

function Stars({ count = 5, size = 14 }) {
  return (
    <span className="stars" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} size={size} fill="currentColor" strokeWidth={0} />
      ))}
    </span>
  );
}

export default function App() {
  const [bag, setBag] = useState([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [booking, setBooking] = useState(null);
  const [toast, setToast] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [joined, setJoined] = useState(false);
  const toastTimer = useRef(null);

  const bagCount = bag.reduce((sum, item) => sum + item.qty, 0);
  const stopPlaying = useCallback(() => setPlaying(false), []);
  const togglePlaying = useCallback(() => setPlaying((value) => !value), []);

  const showToast = useCallback((message) => {
    setToast({ id: Date.now(), message });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const addToBag = useCallback(
    (id) => {
      const product = PRODUCTS.find((entry) => entry.id === id);
      if (!product) return;
      setBag((current) => {
        const existing = current.find((item) => item.id === id);
        if (existing) {
          return current.map((item) => (item.id === id ? { ...item, qty: item.qty + 1 } : item));
        }
        return [...current, { id, qty: 1 }];
      });
      showToast(`${product.name} added to your bag`);
    },
    [showToast],
  );

  const updateQty = (id, qty) => {
    if (qty <= 0) {
      setBag((current) => current.filter((item) => item.id !== id));
      return;
    }
    setBag((current) => current.map((item) => (item.id === id ? { ...item, qty } : item)));
  };

  const removeFromBag = (id) => {
    setBag((current) => current.filter((item) => item.id !== id));
  };

  const openBooking = (service) => {
    setBagOpen(false);
    setBooking(service);
  };

  const openBag = () => {
    setBooking(null);
    setBagOpen(true);
  };

  const overlayOpen = bagOpen || booking !== null;

  useEffect(() => {
    if (!overlayOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setBagOpen(false);
        setBooking(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [overlayOpen]);

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('.reveal'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const handleJoin = (event) => {
    event.preventDefault();
    if (!newsletterEmail.trim()) return;
    setJoined(true);
  };

  return (
    <div className="app">
      <Header bagCount={bagCount} onOpenBag={openBag} onBook={openBooking} />

      <main>
        <Hero3D
          onAdd={addToBag}
          onBook={openBooking}
          hideDog={playing}
          playing={playing}
          onTogglePlay={togglePlaying}
        />

        <div className="marquee" aria-hidden="true">
          <div className="marquee__track">
            {[0, 1].map((copy) => (
              <div className="marquee__group" key={copy}>
                {MARQUEE_ITEMS.map((item) => (
                  <span className="marquee__item" key={item}>
                    {item}
                    <span className="marquee__star">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <section id="shop" className="section products">
          <div className="container">
            <div className="section-head reveal">
              <div>
                <div className="eyebrow">The goods</div>
                <h2 className="section-title">
                  The <em>everyday</em> essentials.
                </h2>
              </div>
              <div className="section-aside">
                <p>
                  Small-batch favorites, tested by our team and our very opinionated animals. If it doesn’t earn a tail
                  wag, it doesn’t make the shelf.
                </p>
                <div className="aside-note">
                  <Truck size={17} />
                  Free shipping on orders over $60
                </div>
              </div>
            </div>

            <div className="product-grid">
              {PRODUCTS.map((product, index) => (
                <div className={`reveal reveal-delay-${index + 1}`} key={product.id}>
                  <ProductCard product={product} index={index} onAdd={addToBag} />
                </div>
              ))}
            </div>

            <div className="product-assurance reveal">
              <div className="assurance-item">
                <span className="assurance-icon">
                  <Truck size={20} />
                </span>
                <div>
                  <strong>Free shipping over $60</strong>
                  <span>Carbon-neutral delivery in 2–4 days.</span>
                </div>
              </div>
              <div className="assurance-item">
                <span className="assurance-icon">
                  <Heart size={20} />
                </span>
                <div>
                  <strong>30-night pet test</strong>
                  <span>Not a hit? We’ll make it right, slobber and all.</span>
                </div>
              </div>
              <div className="assurance-item">
                <span className="assurance-icon">
                  <Leaf size={20} />
                </span>
                <div>
                  <strong>Kind to the planet</strong>
                  <span>Recyclable packaging and low-waste makers.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="section services">
          <div className="container">
            <div className="section-head section-head--dark reveal">
              <div>
                <div className="eyebrow eyebrow--light">Services · Portland studio</div>
                <h2 className="section-title section-title--light">
                  Care that feels like a <em>belly rub.</em>
                </h2>
              </div>
              <div className="section-aside section-aside--light">
                <p>
                  Gentle, force-free care from certified groomers, trainers, and pet people. Every visit starts with a
                  free ten-minute meet-and-greet.
                </p>
                <button type="button" className="text-link text-link--light" onClick={() => openBooking('grooming')}>
                  Find a time <ArrowUpRight size={16} />
                </button>
              </div>
            </div>

            <div className="services-grid">
              <div className="service-feature reveal">
                <img
                  src="/images/dogs-run.jpg"
                  alt="Two happy dogs running side by side outdoors at sunset"
                />
                <div className="service-feature__shade" />
                <div className="service-feature__top">
                  <span className="pill">
                    <HeartHandshake size={15} />
                    The Cedar standard
                  </span>
                </div>
                <div className="service-feature__body">
                  <p className="service-feature__quote">“Fear-free, force-free, and always treat-forward.”</p>
                  <div className="service-feature__chips">
                    <span>
                      <ShieldCheck size={15} /> Certified team
                    </span>
                    <span>
                      <Clock size={15} /> Open 7 days
                    </span>
                  </div>
                </div>
              </div>

              <div className="service-list">
                {SERVICES.map((service, index) => {
                  const Icon = SERVICE_ICONS[service.id];
                  return (
                    <article key={service.id} className={`service-row reveal reveal-delay-${index + 1}`}>
                      <span className="service-row__num">0{index + 1}</span>
                      <div className="service-row__main">
                        <div className="service-row__heading">
                          <span className="service-row__icon">
                            <Icon size={20} />
                          </span>
                          <h3>{service.name}</h3>
                        </div>
                        <p className="service-row__tag">{service.tag}</p>
                        <p className="service-row__desc">{service.desc}</p>
                      </div>
                      <div className="service-row__side">
                        <div className="service-row__price">
                          <strong>{service.price}</strong>
                          <span>{service.meta}</span>
                        </div>
                        <button
                          type="button"
                          className="round-btn"
                          onClick={() => openBooking(service.id)}
                          aria-label={`Book ${service.name}`}
                        >
                          <ArrowUpRight size={19} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section id="story" className="section story">
          <div className="container story-grid">
            <div className="story-visual reveal">
              <div className="story-photo-frame">
                <img
                  src="/images/dog-portrait.jpg"
                  alt="A golden retriever sitting outside with a yellow flower in its mouth"
                />
              </div>
              <div className="story-sticker" aria-hidden="true">
                <span>EST. 2018</span>
                <i>✦</i>
                <span>PORTLAND, OR</span>
              </div>
              <div className="story-rating-card">
                <strong>4.9</strong>
                <div>
                  <Stars size={13} />
                  <span>from 2,400+ reviews</span>
                </div>
              </div>
            </div>

            <div className="story-copy reveal reveal-delay-1">
              <div className="eyebrow">Our story</div>
              <h2 className="section-title">
                Built around animals, <em>not trends.</em>
              </h2>
              <p className="story-lede">
                Cedar &amp; Collar started at a kitchen table with a picky rescue pup, a sewing machine, and one simple
                question: what if pet stuff was made as carefully as human stuff?
              </p>
              <p>
                Today our Portland studio makes small-batch goods and offers gentle care under one roof. We test every
                product on our own very opinionated animals. If it doesn’t earn a tail wag, it doesn’t make the shelf.
              </p>

              <ul className="story-points">
                {STORY_POINTS.map((point) => {
                  const Icon = point.icon;
                  return (
                    <li key={point.title}>
                      <span className="story-point__icon">
                        <Icon size={18} />
                      </span>
                      <div>
                        <strong>{point.title}</strong>
                        <span>{point.text}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="story-stats">
                {STORY_STATS.map((stat) => (
                  <div key={stat.label}>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="reviews" className="section reviews">
          <div className="container">
            <div className="reviews-head reveal">
              <div>
                <div className="eyebrow">The pack has spoken</div>
                <h2 className="section-title">
                  Slobbery kisses, <em>five-star reviews.</em>
                </h2>
              </div>
              <div className="reviews-score">
                <strong>4.9</strong>
                <div>
                  <Stars size={16} />
                  <span>from 2,400+ verified reviews</span>
                </div>
              </div>
            </div>

            <div className="review-grid">
              {REVIEWS.map((review, index) => (
                <article
                  key={review.name}
                  className={`review-card review-card--${review.tone} reveal reveal-delay-${index + 1}`}
                >
                  <div className="review-card__top">
                    <Stars size={15} />
                    <span className="review-mark" aria-hidden="true">
                      “
                    </span>
                  </div>
                  <blockquote>{review.quote}</blockquote>
                  <div className="review-card__author">
                    <span className="review-avatar">{review.initials}</span>
                    <div>
                      <strong>{review.name}</strong>
                      <span>{review.detail}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="container">
          <div className="footer-cta reveal">
            <div>
              <div className="eyebrow eyebrow--light">The good-letter club</div>
              <h2 className="footer-title">
                Join the <em>pack.</em>
              </h2>
            </div>
            <div className="footer-cta__right">
              <p>
                Early access to new goods, care notes, and the occasional very good dog photo. No noise, we promise.
              </p>
              {joined ? (
                <div className="newsletter-success" role="status">
                  <span>
                    <Check size={17} strokeWidth={2.6} />
                  </span>
                  You’re in! Keep an eye on your inbox for something wag-worthy.
                </div>
              ) : (
                <form className="newsletter" onSubmit={handleJoin}>
                  <label className="sr-only" htmlFor="newsletter-email">
                    Email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={newsletterEmail}
                    onChange={(event) => setNewsletterEmail(event.target.value)}
                  />
                  <button type="submit" aria-label="Join the good-letter club">
                    <ArrowRight size={19} />
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="footer-grid">
            <div className="footer-brand">
              <a href="#top" className="brand brand--footer" aria-label="Cedar and Collar — back to top">
                <span className="brand-mark">
                  <PawPrint size={20} strokeWidth={2.4} />
                </span>
                <span className="brand-name">
                  Cedar <em>&amp;</em> Collar
                </span>
              </a>
              <p>Good goods and gentle care for the animals who make life better.</p>
              <address>
                <a href="mailto:hello@cedarandcollar.com">
                  <Mail size={16} /> hello@cedarandcollar.com
                </a>
                <a href="tel:+15035550148">
                  <Phone size={16} /> (503) 555-0148
                </a>
                <span>
                  <MapPin size={16} /> 214 Alder Street, Portland, OR
                </span>
              </address>
            </div>

            <div className="footer-col">
              <h3>Shop</h3>
              <a href="#shop">Walkwear</a>
              <a href="#shop">Sleep</a>
              <a href="#shop">Mealtime</a>
              <a href="#shop">Grooming</a>
            </div>

            <div className="footer-col">
              <h3>Services</h3>
              {SERVICES.map((service) => (
                <button key={service.id} type="button" onClick={() => openBooking(service.id)}>
                  {service.name}
                </button>
              ))}
            </div>

            <div className="footer-col footer-col--studio">
              <h3>Studio</h3>
              <p>
                Mon–Fri: 7am–7pm
                <br />
                Sat–Sun: 8am–6pm
              </p>
              <button type="button" className="text-link text-link--light" onClick={() => openBooking('grooming')}>
                Book a visit <ArrowUpRight size={16} />
              </button>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 Cedar &amp; Collar. All rights reserved.</span>
            <span>Made in Portland with mud, love, and a little drool.</span>
          </div>

          <div className="footer-wordmark" aria-hidden="true">
            cedar &amp; collar
          </div>
        </div>
      </footer>

      <div className={`toast${toast ? ' is-visible' : ''}`} role="status" aria-live="polite">
        {toast && (
          <>
            <span className="toast__icon">
              <Check size={15} strokeWidth={2.8} />
            </span>
            <span>{toast.message}</span>
          </>
        )}
      </div>

      <ScrollCompanion playing={playing} onStop={stopPlaying} onFinish={stopPlaying} />

      {booking !== null && <BookingModal key={booking} initialService={booking} onClose={() => setBooking(null)} />}
      {bagOpen && (
        <BagDrawer
          items={bag}
          onUpdateQty={updateQty}
          onRemove={removeFromBag}
          onClose={() => setBagOpen(false)}
        />
      )}
    </div>
  );
}
