import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { SWADISHTAM, type MenuItem } from '../data/swadishtam';
import {
  formatWhatsAppOrderMessage,
  getCartCount,
  getCartTotals,
  rupee,
  uniqueMenuItems,
  validateCheckoutForm,
  whatsappUrl,
  type CartLine,
  type CheckoutFieldKey,
  type CheckoutFormFields,
} from '../utils/swadishtam';
import { LadduPyramidIcon, TrashIcon } from './Icons';

const ADDR_STORAGE_KEY = 'mb-addr';

export function OrderDrawer({
  isOpen,
  reduced,
  cartLines,
  onClose,
  onChangeLineQty,
  onRemoveLine,
  onClearCart,
  onBrowseMenu,
  onToast,
  onCopyText,
}: {
  isOpen: boolean;
  reduced: boolean;
  cartLines: CartLine[];
  onClose: () => void;
  onChangeLineQty: (key: string, delta: number) => void;
  onRemoveLine: (key: string) => void;
  onClearCart: () => void;
  onBrowseMenu: () => void;
  onToast: (msg: string) => void;
  onCopyText: (text: string, msg: string) => void;
}) {
  const [rendered, setRendered] = useState(isOpen);
  const [animatedOpen, setAnimatedOpen] = useState(false);
  const [step, setStep] = useState<'cart' | 'details'>('cart');
  const [clearArmed, setClearArmed] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<CheckoutFieldKey, string>>>({});
  const [fields, setFields] = useState<CheckoutFormFields>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(ADDR_STORAGE_KEY) || '{}');
      return {
        name: saved.name || '',
        phone: saved.phone || '',
        house: saved.house || '',
        area: saved.area || '',
        landmark: saved.landmark || '',
        pin: saved.pin || '',
        note: '',
      };
    } catch {
      return { name: '', phone: '', house: '', area: '', landmark: '', pin: '', note: '' };
    }
  });

  const panelRef = useRef<HTMLElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const houseInputRef = useRef<HTMLInputElement>(null);
  const areaInputRef = useRef<HTMLInputElement>(null);
  const pinInputRef = useRef<HTMLInputElement>(null);
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  const items = useMemo(() => uniqueMenuItems(SWADISHTAM.menu), []);
  const byId = useMemo<Record<string, MenuItem>>(
    () => Object.fromEntries(items.map((m) => [m.id, m])),
    [items]
  );

  const count = getCartCount(cartLines);
  const totals = getCartTotals(cartLines, byId, SWADISHTAM.delivery.fee);
  const minOrder = SWADISHTAM.delivery.minOrder;
  const isShort = typeof minOrder === 'number' && totals.sub < minOrder;

  useEffect(() => {
    if (isOpen) {
      lastFocusRef.current = document.activeElement as HTMLElement | null;
      setRendered(true);
      setStep('cart');
      setFormError('');
      setFieldErrors({});
      document.documentElement.classList.add('is-locked');
      const raf = requestAnimationFrame(() => setAnimatedOpen(true));
      return () => cancelAnimationFrame(raf);
    } else {
      setAnimatedOpen(false);
      document.documentElement.classList.remove('is-locked');
      const t = setTimeout(() => {
        setRendered(false);
        lastFocusRef.current?.focus({ preventScroll: true });
      }, reduced ? 0 : 500);
      return () => clearTimeout(t);
    }
  }, [isOpen, reduced]);

  useEffect(() => {
    if (step === 'details' && isOpen) {
      const t = setTimeout(() => nameInputRef.current?.focus(), 50);
      return () => clearTimeout(t);
    } else if (step === 'cart' && isOpen) {
      panelRef.current?.focus();
    }
  }, [step, isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      onClose();
      return;
    }
    if (e.key !== 'Tab' || !panelRef.current) return;
    const focusables = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
    if (!focusables.length) return;
    if (e.shiftKey && document.activeElement === focusables[0]) {
      e.preventDefault();
      focusables[focusables.length - 1].focus();
    } else if (!e.shiftKey && document.activeElement === focusables[focusables.length - 1]) {
      e.preventDefault();
      focusables[0].focus();
    }
  };

  const handleClearAll = () => {
    if (!clearArmed) {
      setClearArmed(true);
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      clearTimerRef.current = setTimeout(() => setClearArmed(false), 3200);
      return;
    }
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    setClearArmed(false);
    onClearCart();
    onToast('Order cleared. Start afresh whenever you like.');
    panelRef.current?.focus();
  };

  const focusField = (field: CheckoutFieldKey) => {
    const map: Record<CheckoutFieldKey, HTMLInputElement | null> = {
      name: nameInputRef.current,
      phone: phoneInputRef.current,
      house: houseInputRef.current,
      area: areaInputRef.current,
      pin: pinInputRef.current,
    };
    map[field]?.focus();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!cartLines.length) {
      setFormError('Your order is empty.');
      return;
    }
    const { errors, firstError } = validateCheckoutForm(fields);
    setFieldErrors(errors);
    if (firstError) {
      setFormError(firstError.msg);
      focusField(firstError.field);
      return;
    }
    setFormError('');
    try {
      const keep = {
        name: fields.name.trim(),
        phone: fields.phone.trim(),
        house: fields.house.trim(),
        area: fields.area.trim(),
        landmark: (fields.landmark || '').trim(),
        pin: fields.pin.trim(),
      };
      localStorage.setItem(ADDR_STORAGE_KEY, JSON.stringify(keep));
    } catch {
      /* private mode */
    }
    const msg = formatWhatsAppOrderMessage(cartLines, byId, fields, SWADISHTAM.delivery.fee);
    const url = whatsappUrl(msg);
    const w = window.open(url, '_blank', 'noopener');
    if (!w) window.location.href = url;
    onToast(
      'WhatsApp is open. Press send. Your order is confirmed once Manohar Bikkaneri replies.'
    );
  };

  const handleCopyOrder = () => {
    const { errors, firstError } = validateCheckoutForm(fields);
    setFieldErrors(errors);
    if (firstError) {
      setFormError(firstError.msg);
      focusField(firstError.field);
      return;
    }
    setFormError('');
    const msg = formatWhatsAppOrderMessage(cartLines, byId, fields, SWADISHTAM.delivery.fee);
    onCopyText(msg, 'Order copied');
  };

  if (!rendered) return null;

  return (
    <div
      className={`drawer${animatedOpen ? ' is-open' : ''}`}
      data-drawer
      onKeyDown={handleKeyDown}
    >
      <div className="drawer__scrim" data-close-cart onClick={onClose} />
      <aside
        ref={panelRef}
        className="drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        tabIndex={-1}
        data-step={step}
      >
        <header className="drawer__head">
          <button
            className="round drawer__back"
            type="button"
            data-back
            aria-label="Back to your order"
            onClick={() => setStep('cart')}
          >
            ←
          </button>
          <div>
            <h2 id="drawer-title" data-drawer-title>
              {step === 'cart' ? 'Your order' : 'Delivery details'}
            </h2>
            <ol className="steps" aria-label="Checkout steps">
              <li data-s="cart">
                <b>1</b>Order
              </li>
              <li data-s="details">
                <b>2</b>Delivery details
              </li>
            </ol>
          </div>
          <button
            className="round"
            type="button"
            data-close-cart
            aria-label="Close"
            onClick={onClose}
          >
            ✕
          </button>
        </header>

        <div className="drawer__body" data-pane="cart">
          <div className="drawer__tools" data-cart-tools hidden={!cartLines.length}>
            <span data-cart-sum>
              {count} item{count === 1 ? '' : 's'} in your order
            </span>
            <button
              type="button"
              className={`clearall${clearArmed ? ' is-armed' : ''}`}
              data-clear-all
              onClick={handleClearAll}
            >
              <TrashIcon />
              <span data-clear-label>{clearArmed ? 'Tap again to clear' : 'Clear all'}</span>
            </button>
          </div>
          <div data-cart-body>
            {!cartLines.length ? (
              <div className="empty">
                <LadduPyramidIcon />
                <h3>Your order is empty</h3>
                <p>Add sweets, platters or gift boxes from the catalog and they’ll appear here.</p>
                <a
                  className="btn btn--dark"
                  href="#menu"
                  onClick={(e) => {
                    e.preventDefault();
                    onBrowseMenu();
                  }}
                >
                  Browse the catalog
                </a>
              </div>
            ) : (
              <ul className="items">
                {cartLines.map((l) => {
                  const it = byId[l.id];
                  if (!it) return null;
                  return (
                    <li className="item" key={l.k} data-k={l.k}>
                      <div>
                        <h3>{it.name}</h3>
                        {l.opt && <p className="item__opt">{l.opt}</p>}
                        <p className="item__price">
                          <span data-line-sum>{rupee(it.price * l.qty)}</span> · {rupee(it.price)}{' '}
                          each
                        </p>
                      </div>
                      <div className="item__right">
                        <div className="stepper" role="group" aria-label={`Quantity of ${it.name}`}>
                          <button
                            type="button"
                            data-line-dec
                            aria-label={`One less ${it.name}`}
                            onClick={() => {
                              onChangeLineQty(l.k, -1);
                              if (l.qty <= 1) panelRef.current?.focus();
                            }}
                          >
                            −
                          </button>
                          <output data-line-qty>{l.qty}</output>
                          <button
                            type="button"
                            data-line-inc
                            aria-label={`One more ${it.name}`}
                            onClick={() => onChangeLineQty(l.k, 1)}
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          className="textbtn"
                          data-line-remove
                          onClick={() => {
                            onRemoveLine(l.k);
                            panelRef.current?.focus();
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <footer className="drawer__foot" data-pane="cart" data-cart-foot hidden={!cartLines.length}>
          <dl className="totals" data-totals>
            <dt>Items</dt>
            <dd>{count}</dd>
            <dt>Subtotal</dt>
            <dd>{rupee(totals.sub)}</dd>
            <dt>Delivery</dt>
            <dd>{totals.feeKnown ? rupee(totals.fee!) : 'Confirmed by shop'}</dd>
            <dt className="grand">Total</dt>
            <dd className="grand">
              {rupee(totals.total)}
              {totals.feeKnown ? '' : ' +'}
            </dd>
          </dl>
          <button
            className="btn btn--red btn--block"
            type="button"
            data-to-details
            disabled={isShort}
            onClick={() => setStep('details')}
          >
            {isShort ? (
              `Add ${rupee((minOrder || 0) - totals.sub)} more to order`
            ) : (
              <>
                Continue to delivery details <span aria-hidden="true">→</span>
              </>
            )}
          </button>
        </footer>

        <form className="drawer__body checkout" data-pane="details" data-checkout noValidate onSubmit={handleSubmit}>
          <p className="checkout__intro">
            Where should we deliver? Manohar Bikkaneri confirms availability, customisation,
            delivery charge and timing on WhatsApp.
          </p>
          <div className="grid2">
            <div className="field">
              <label htmlFor="co-name">Full name</label>
              <input
                ref={nameInputRef}
                id="co-name"
                name="name"
                autoComplete="name"
                required
                aria-invalid={fieldErrors.name ? 'true' : undefined}
                value={fields.name}
                onChange={(e) => setFields((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="field">
              <label htmlFor="co-phone">Mobile number</label>
              <input
                ref={phoneInputRef}
                id="co-phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                required
                placeholder="10-digit mobile"
                aria-invalid={fieldErrors.phone ? 'true' : undefined}
                value={fields.phone}
                onChange={(e) => setFields((f) => ({ ...f, phone: e.target.value }))}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="co-house">House / flat no. &amp; building</label>
            <input
              ref={houseInputRef}
              id="co-house"
              name="house"
              autoComplete="address-line1"
              required
              aria-invalid={fieldErrors.house ? 'true' : undefined}
              value={fields.house}
              onChange={(e) => setFields((f) => ({ ...f, house: e.target.value }))}
            />
          </div>
          <div className="field">
            <label htmlFor="co-area">Area / locality</label>
            <input
              ref={areaInputRef}
              id="co-area"
              name="area"
              autoComplete="address-line2"
              required
              placeholder="e.g. Ashok Vihar / Sabzi Mandi, Delhi"
              aria-invalid={fieldErrors.area ? 'true' : undefined}
              value={fields.area}
              onChange={(e) => setFields((f) => ({ ...f, area: e.target.value }))}
            />
          </div>
          <div className="grid2">
            <div className="field">
              <label htmlFor="co-landmark">
                Landmark <span>(optional)</span>
              </label>
              <input
                id="co-landmark"
                name="landmark"
                value={fields.landmark || ''}
                onChange={(e) => setFields((f) => ({ ...f, landmark: e.target.value }))}
              />
            </div>
            <div className="field">
              <label htmlFor="co-pin">PIN code</label>
              <input
                ref={pinInputRef}
                id="co-pin"
                name="pin"
                inputMode="numeric"
                autoComplete="postal-code"
                required
                maxLength={6}
                placeholder="110007"
                aria-invalid={fieldErrors.pin ? 'true' : undefined}
                value={fields.pin}
                onChange={(e) =>
                  setFields((f) => ({
                    ...f,
                    pin: e.target.value.replace(/\D/g, '').slice(0, 6),
                  }))
                }
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="co-note">
              Delivery instructions <span>(optional)</span>
            </label>
            <textarea
              id="co-note"
              name="note"
              rows={2}
              placeholder="e.g. custom box print, call on arrival"
              value={fields.note || ''}
              onChange={(e) => setFields((f) => ({ ...f, note: e.target.value }))}
            />
          </div>
          <div className="summary" data-summary>
            <div>
              <span>
                {count} item{count === 1 ? '' : 's'}
              </span>
              <span>{rupee(totals.sub)}</span>
            </div>
            <div>
              <span>Delivery</span>
              <span>{totals.feeKnown ? rupee(totals.fee!) : 'Confirmed by shop'}</span>
            </div>
            <div className="tot">
              <span>Total</span>
              <span>
                {rupee(totals.total)}
                {totals.feeKnown ? '' : ' + delivery'}
              </span>
            </div>
          </div>
          <p className="form-error" data-co-error role="alert">
            {formError}
          </p>
          <button className="btn btn--red btn--block" type="submit">
            Send order on WhatsApp
          </button>
          <p className="fine">
            Your order is <strong>confirmed only after Manohar Bikkaneri replies</strong> on
            WhatsApp. Nothing is paid on this website.
          </p>
          <button type="button" className="textbtn" data-copy-order onClick={handleCopyOrder}>
            Copy order text instead
          </button>
        </form>
      </aside>
    </div>
  );
}
