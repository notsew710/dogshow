import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, PawPrint, ShoppingBag, X } from 'lucide-react';

const LINKS = [
  { label: 'Shop', href: '#shop' },
  { label: 'Services', href: '#services' },
  { label: 'Our story', href: '#story' },
  { label: 'Reviews', href: '#reviews' },
];

export default function Header({ bagCount, onOpenBag, onBook }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const closeOnResize = () => {
      if (window.innerWidth > 960) setMenuOpen(false);
    };
    window.addEventListener('resize', closeOnResize);
    return () => window.removeEventListener('resize', closeOnResize);
  }, []);

  return (
    <>
      <div className="announce">
        <div className="container announce__inner">
          <span>Free shipping on orders over $60</span>
          <span className="announce__divider" aria-hidden="true" />
          <button type="button" className="announce__link" onClick={() => onBook('grooming')}>
            Grooming spots open this week <ArrowUpRight size={14} />
          </button>
        </div>
      </div>

      <header className="site-header">
        <div className="container nav-wrap">
          <a href="#top" className="brand" aria-label="Cedar and Collar — back to top" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark">
              <PawPrint size={20} strokeWidth={2.4} />
            </span>
            <span className="brand-name">
              Cedar <em>&amp;</em> Collar
            </span>
          </a>

          <nav className={`nav-links${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
            {LINKS.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
                {link.label}
              </a>
            ))}
            <button type="button" className="nav-links__book" onClick={() => { setMenuOpen(false); onBook('grooming'); }}>
              Book a visit <ArrowUpRight size={17} />
            </button>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={onOpenBag}
              aria-label={`Open shopping bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}
            >
              <ShoppingBag size={19} />
              <span className="bag-count" aria-hidden="true">
                {bagCount}
              </span>
            </button>

            <button type="button" className="btn btn-primary btn-small nav-cta" onClick={() => onBook('grooming')}>
              <span>Book a visit</span>
              <span className="btn-icon btn-icon--small">
                <ArrowUpRight size={15} strokeWidth={2.4} />
              </span>
            </button>

            <button
              type="button"
              className="icon-btn menu-btn"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
