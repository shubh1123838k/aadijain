import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SWADISHTAM, type MenuItem } from './data/swadishtam';
import {
  addCartLine,
  changeCartItemQty,
  changeCartLineQty,
  getCartCount,
  getCartTotals,
  getNowIST,
  isShopOpen,
  mapsDirectionsUrl,
  removeCartLine,
  rupee,
  uniqueMenuItems,
  type CartLine,
} from './utils/swadishtam';
import { Loader, TrailingCursor } from './components/LoaderAndCursor';
import { Hero, Navbar, StatementSection } from './components/NavbarAndHero';
import { CategoryPlates } from './components/CategoryPlates';
import { MithaiDeck } from './components/MithaiDeck';
import { MenuSection } from './components/MenuSection';
import { PraiseSection } from './components/PraiseSection';
import { LicenceSection, VisitSection } from './components/VisitAndLicence';
import { FooterSection } from './components/FooterSection';
import { OrderDrawer } from './components/OrderDrawer';

gsap.registerPlugin(ScrollTrigger);

const CART_STORAGE_KEY = 'mb-cart-v1';

export default function App() {
  const items = useMemo(() => uniqueMenuItems(SWADISHTAM.menu), []);
  const byId = useMemo<Record<string, MenuItem>>(
    () => Object.fromEntries(items.map((m) => [m.id, m])),
    [items]
  );

  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [fine, setFine] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
      : false
  );
  const [ready, setReady] = useState(false);

  const [cartLines, setCartLines] = useState<CartLine[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
      if (!Array.isArray(saved)) return [];
      return saved.filter((l) => l && byId[l.id] && l.qty > 0);
    } catch {
      return [];
    }
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeCat, setActiveCat] = useState(SWADISHTAM.categories[0].id);
  const [actionbarOn, setActionbarOn] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [{ isOpen, clockText }, setTimeState] = useState(() => {
    const now = getNowIST();
    return {
      isOpen: isShopOpen(SWADISHTAM.hours, now.min, now.day),
      clockText: now.clockText,
    };
  });

  // Media queries
  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fp = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onRm = () => setReduced(rm.matches);
    const onFp = () => setFine(fp.matches);
    rm.addEventListener('change', onRm);
    fp.addEventListener('change', onFp);
    return () => {
      rm.removeEventListener('change', onRm);
      fp.removeEventListener('change', onFp);
    };
  }, []);

  // Persist cart
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartLines));
    } catch {
      /* private mode */
    }
  }, [cartLines]);

  // Live IST hours + clock tick
  useEffect(() => {
    const tick = () => {
      const now = getNowIST();
      setTimeState({
        isOpen: isShopOpen(SWADISHTAM.hours, now.min, now.day),
        clockText: now.clockText,
      });
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  // Scroll nav hide/show + mobile actionbar visibility
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const hide = y > lastY + 4 && y > 300;
      const show = y < lastY - 4 || y < 300;
      if (hide) document.body.classList.add('nav-hidden');
      else if (show) document.body.classList.remove('nav-hidden');
      setActionbarOn(y > window.innerHeight * 0.7);
      lastY = y;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Refresh ScrollTrigger on window load
  useEffect(() => {
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad, { once: true });
    return () => window.removeEventListener('load', onLoad);
  }, []);

  // Prevent text selection & dragging except inside form controls
  useEffect(() => {
    const isField = (t: EventTarget | null) =>
      t instanceof Element &&
      Boolean(t.closest('input, textarea, select, [contenteditable="true"]'));

    const onSelect = (e: Event) => {
      if (!isField(e.target)) e.preventDefault();
    };
    const onDrag = (e: DragEvent) => {
      if (!isField(e.target)) e.preventDefault();
    };
    document.addEventListener('selectstart', onSelect);
    document.addEventListener('dragstart', onDrag);
    return () => {
      document.removeEventListener('selectstart', onSelect);
      document.removeEventListener('dragstart', onDrag);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastOn(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastOn(false), 2400);
  }, []);

  const copyText = useCallback(
    async (text: string, okMsg: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(okMsg);
      } catch {
        const t = document.createElement('textarea');
        t.value = text;
        t.style.position = 'fixed';
        t.style.opacity = '0';
        document.body.append(t);
        t.select();
        try {
          document.execCommand('copy');
          showToast(okMsg);
        } catch {
          showToast('Couldn’t copy. Please select the text instead.');
        }
        t.remove();
      }
    },
    [showToast]
  );

  const scrollToEl = useCallback(
    (el: HTMLElement | null, extra = 0) => {
      const top =
        !el || el === document.body
          ? 0
          : el.getBoundingClientRect().top + window.scrollY - extra;
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
      if (el && el !== document.body) {
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      }
    },
    [reduced]
  );

  const handleScrollToSection = useCallback(
    (href: string) => {
      setDrawerOpen(false);
      if (href === '#top') {
        scrollToEl(document.body);
        return;
      }
      const target = document.querySelector<HTMLElement>(href);
      if (target) scrollToEl(target);
    },
    [scrollToEl]
  );

  const handleJumpToCategory = useCallback(
    (catId: string) => {
      const sec = document.getElementById(`m-${catId}`);
      if (!sec) return;
      setActiveCat(catId);
      const navH =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 80;
      const offset = navH + (window.matchMedia('(max-width: 900px)').matches ? 64 : 12);
      scrollToEl(sec, offset);
    },
    [scrollToEl]
  );

  const handleAddToCart = useCallback(
    (id: string, opt?: string) => {
      setCartLines((prev) => {
        const res = addCartLine(prev, id, byId, opt);
        if (res.addedNew) {
          const it = byId[id];
          if (it) showToast(`Added ${it.name}${res.resolvedOpt ? ` · ${res.resolvedOpt}` : ''}`);
        }
        return res.lines;
      });
    },
    [byId, showToast]
  );

  const handleChangeItemQty = useCallback((id: string, delta: number) => {
    setCartLines((prev) => changeCartItemQty(prev, id, delta));
  }, []);

  const handleChangeLineQty = useCallback((key: string, delta: number) => {
    setCartLines((prev) => changeCartLineQty(prev, key, delta));
  }, []);

  const handleRemoveLine = useCallback((key: string) => {
    setCartLines((prev) => removeCartLine(prev, key));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartLines([]);
  }, []);

  const cartCount = getCartCount(cartLines);
  const cartTotals = getCartTotals(cartLines, byId, SWADISHTAM.delivery.fee);
  const phone0 = SWADISHTAM.contact.phones[0];

  const ldJson = useMemo(() => {
    const L = SWADISHTAM.location;
    return JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FoodEstablishment',
      name: SWADISHTAM.business.name,
      foundingDate: String(SWADISHTAM.business.since),
      telephone: phone0.tel,
      servesCuisine: ['Indian sweets', 'Wedding Bhaji', 'Bikaneri namkeen', 'Gifting platters'],
      sameAs: SWADISHTAM.social.map((s) => s.url),
      address: {
        '@type': 'PostalAddress',
        streetAddress: `${L.line1}, ${L.line2}`,
        addressLocality: 'Delhi',
        addressRegion: 'Delhi',
        postalCode: '110007',
        addressCountry: 'IN',
      },
    });
  }, [phone0.tel]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Loader reduced={reduced} onDone={() => setReady(true)} />
      <TrailingCursor reduced={reduced} />

      <Navbar
        cartCount={cartCount}
        cartSubtotal={cartTotals.sub}
        onOpenCart={() => setDrawerOpen(true)}
        onScrollToSection={handleScrollToSection}
      />

      <main id="main">
        <Hero
          isOpen={isOpen}
          ready={ready}
          reduced={reduced}
          fine={fine}
          onStartOrder={() => handleScrollToSection('#menu')}
        />

        <StatementSection ready={ready} reduced={reduced} />

        <CategoryPlates
          reduced={reduced}
          fine={fine}
          onJumpToCategory={handleJumpToCategory}
        />

        <MithaiDeck ready={ready} reduced={reduced} />

        <MenuSection
          ready={ready}
          reduced={reduced}
          cartLines={cartLines}
          cartCount={cartCount}
          cartSubtotal={cartTotals.sub}
          activeCat={activeCat}
          onSetActiveCat={setActiveCat}
          onAddToCart={handleAddToCart}
          onChangeItemQty={handleChangeItemQty}
          onOpenCart={() => setDrawerOpen(true)}
          onJumpToCategory={handleJumpToCategory}
        />

        <PraiseSection ready={ready} reduced={reduced} />

        <VisitSection ready={ready} reduced={reduced} onCopyText={copyText} />

        <LicenceSection ready={ready} reduced={reduced} fine={fine} onCopyText={copyText} />
      </main>

      <FooterSection
        ready={ready}
        reduced={reduced}
        isOpen={isOpen}
        clockText={clockText}
        onScrollToSection={handleScrollToSection}
      />

      <div className={`actionbar${actionbarOn ? ' is-on' : ''}`} data-actionbar>
        <a data-tel="0" href={`tel:${phone0.tel}`}>
          Call
        </a>
        <a data-directions href={mapsDirectionsUrl()} target="_blank" rel="noopener">
          Directions
        </a>
        <button
          type="button"
          data-open-cart
          aria-label={`Your order, ${cartCount} item${cartCount === 1 ? '' : 's'}, ${rupee(cartTotals.sub)}`}
          onClick={() => setDrawerOpen(true)}
        >
          Order{' '}
          <span className="count" data-cart-count>
            {cartCount}
          </span>
        </button>
      </div>

      <OrderDrawer
        isOpen={drawerOpen}
        reduced={reduced}
        cartLines={cartLines}
        onClose={() => setDrawerOpen(false)}
        onChangeLineQty={handleChangeLineQty}
        onRemoveLine={handleRemoveLine}
        onClearCart={handleClearCart}
        onBrowseMenu={() => handleScrollToSection('#menu')}
        onToast={showToast}
        onCopyText={copyText}
      />

      <div
        className={`toast${toastOn ? ' is-on' : ''}`}
        data-toast
        role="status"
        aria-live="polite"
      >
        {toastMsg}
      </div>

      <script
        type="application/ld+json"
        id="ld"
        dangerouslySetInnerHTML={{ __html: ldJson }}
      />
    </>
  );
}
