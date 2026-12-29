import { useEffect, useRef } from 'react';
import { ArrowRight, Mail, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { PRODUCTS } from '../data/content.js';
import { ProductArt } from './ProductArt.jsx';

const FREE_SHIPPING_AT = 60;

export default function BagDrawer({ items, onUpdateQty, onRemove, onClose }) {
  const closeRef = useRef(null);
  const subtotal = items.reduce((sum, item) => {
    const product = PRODUCTS.find((entry) => entry.id === item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
  const remaining = Math.max(0, FREE_SHIPPING_AT - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_AT) * 100));
  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const mailto = `mailto:hello@cedarandcollar.com?subject=${encodeURIComponent(
    'Reserve my Cedar & Collar bag',
  )}&body=${encodeURIComponent(
    `Hi Cedar & Collar,\n\nI'd like to reserve these items:\n${items
      .map((item) => {
        const product = PRODUCTS.find((entry) => entry.id === item.id);
        return product ? `- ${product.name} × ${item.qty} ($${product.price * item.qty})` : '';
      })
      .filter(Boolean)
      .join('\n')}\n\nSubtotal: $${subtotal}\n\nName:\nShipping address:\n`,
  )}`;

  return (
    <div
      className="drawer-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside className="bag-drawer" role="dialog" aria-modal="true" aria-labelledby="bag-title">
        <div className="bag-head">
          <div>
            <div className="eyebrow eyebrow--tight">Your picks</div>
            <h2 id="bag-title">Shopping bag <span>({itemCount})</span></h2>
          </div>
          <button ref={closeRef} type="button" className="icon-btn" onClick={onClose} aria-label="Close shopping bag">
            <X size={20} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="bag-empty">
            <span className="bag-empty__icon">
              <ShoppingBag size={30} />
            </span>
            <h3>Your bag is feeling a little empty.</h3>
            <p>Let’s fix that. The good stuff is just a scroll away.</p>
            <a href="#shop" className="btn btn-primary" onClick={onClose}>
              <span>Browse the goods</span>
              <span className="btn-icon">
                <ArrowRight size={16} />
              </span>
            </a>
          </div>
        ) : (
          <>
            <div className="bag-shipping">
              <div className="bag-shipping__row">
                <Truck size={17} />
                <span>
                  {remaining > 0 ? (
                    <>
                      You’re <strong>${remaining}</strong> away from free shipping.
                    </>
                  ) : (
                    <>Free shipping unlocked. Very good.</>
                  )}
                </span>
              </div>
              <div className="bag-progress" aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>

            <ul className="bag-list">
              {items.map((item) => {
                const product = PRODUCTS.find((entry) => entry.id === item.id);
                if (!product) return null;
                return (
                  <li key={item.id} className="bag-item">
                    <div className="bag-item__art" style={{ backgroundColor: product.bg }}>
                      <ProductArt id={product.id} />
                    </div>
                    <div className="bag-item__main">
                      <div className="bag-item__top">
                        <div>
                          <h3>{product.name}</h3>
                          <span>{product.category}</span>
                        </div>
                        <strong>${product.price * item.qty}</strong>
                      </div>
                      <div className="bag-item__bottom">
                        <div className="qty-control" aria-label={`Quantity for ${product.name}`}>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.qty - 1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                          >
                            <Minus size={14} />
                          </button>
                          <span>{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.qty + 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <button type="button" className="bag-remove" onClick={() => onRemove(item.id)}>
                          <Trash2 size={15} />
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="bag-foot">
              <div className="bag-subtotal">
                <span>Subtotal</span>
                <strong>${subtotal}</strong>
              </div>
              <p className="bag-foot__note">
                Online checkout opens soon. Want these held for you? Send us your bag and we’ll reply with a payment link.
              </p>
              <a className="btn btn-primary btn-full" href={mailto}>
                <Mail size={17} />
                <span>Reserve by email</span>
              </a>
              <button type="button" className="text-link bag-continue" onClick={onClose}>
                Keep browsing
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
