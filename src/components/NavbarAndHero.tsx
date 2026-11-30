import { Fragment, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SWADISHTAM } from '../data/swadishtam';
import { formatMinutes, getHoursForDay, getNowIST, mapsDirectionsUrl, rupee, toMinutes } from '../utils/swadishtam';

gsap.registerPlugin(ScrollTrigger);

export function Navbar({
  cartCount,
  cartSubtotal,
  onOpenCart,
  onScrollToSection,
}: {
  cartCount: number;
  cartSubtotal: number;
  onOpenCart: () => void;
  onScrollToSection: (id: string) => void;
}) {
  const [activeId, setActiveId] = useState<string>('');
  const [bump, setBump] = useState(false);
  const prevCount = useRef(cartCount);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prevCount.current !== cartCount) {
      prevCount.current = cartCount;
      setBump(false);
      requestAnimationFrame(() => setBump(true));
    }
  }, [cartCount]);

  useEffect(() => {
    const ids = ['plates', 'mithai', 'menu', 'reviews', 'visit'];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) setActiveId(en.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const navItems = [
    { href: '#plates', id: 'plates', label: 'Collections' },
    { href: '#mithai', id: 'mithai', label: 'Bhaji' },
    { href: '#menu', id: 'menu', label: 'Catalog' },
    { href: '#reviews', id: 'reviews', label: 'Reviews' },
    { href: '#visit', id: 'visit', label: 'Visit' },
  ];

  return (
    <header
      className="nav"
      data-nav
      ref={navRef}
      onFocus={() => document.body.classList.remove('nav-hidden')}
    >
      <a
        className="nav__brand"
        href="#top"
        aria-label="Manohar Bikkaneri, back to top"
        onClick={(e) => {
          e.preventDefault();
          onScrollToSection('#top');
        }}
      >
        <img src="/assets/manohar/logo.png" width={120} height={67} alt="Manohar Bikkaneri logo" />
      </a>
      <nav className="nav__links" aria-label="Primary">
        {navItems.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              className={isActive ? 'is-active' : undefined}
              aria-current={isActive ? 'true' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onScrollToSection(item.href);
              }}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
      <button
        className="nav__order"
        type="button"
        data-open-cart
        aria-haspopup="dialog"
        aria-label={`Your order, ${cartCount} item${cartCount === 1 ? '' : 's'}, ${rupee(cartSubtotal)}`}
        onClick={onOpenCart}
      >
        <span className="nav__order-label">Your order</span>{' '}
        <span className={`count${bump ? ' bump' : ''}`} data-cart-count>
          {cartCount}
        </span>
      </button>
    </header>
  );
}

export function Hero({
  isOpen,
  ready,
  reduced,
  fine,
  onStartOrder,
}: {
  isOpen: boolean;
  ready: boolean;
  reduced: boolean;
  fine: boolean;
  onStartOrder: () => void;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const dishRef = useRef<HTMLDivElement>(null);
  const mainLayerRef = useRef<HTMLImageElement>(null);
  const [wasDragged, setWasDragged] = useState(false);

  const todayHours = getHoursForDay(SWADISHTAM.hours, getNowIST().day);
  const openMin = toMinutes(todayHours.open);
  const closeMin = toMinutes(todayHours.close);
  const statusText = isOpen
    ? `Open now · till ${formatMinutes(closeMin)}`
    : `Closed · opens ${formatMinutes(openMin)}`;

  useEffect(() => {
    if (!ready || reduced) return;
    const heroEl = heroRef.current;
    const dishEl = dishRef.current;
    const mainEl = mainLayerRef.current;
    if (!heroEl || !dishEl || !mainEl) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.6 } });
      tl.from('.hero__line > span', { yPercent: 105, stagger: 0.12 })
        .from(
          mainEl,
          { y: -window.innerHeight * 0.5, rotate: -40, scale: 0.7, duration: 1.8, ease: 'power4.out' },
          0.15
        )
        .fromTo(
          '.hero__kicker, .hero__foot > *, .hero__hint',
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.08, duration: 1, clearProps: 'opacity' },
          0.7
        );

      const st = { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.hero__line--top > span', { xPercent: -30, ease: 'none', scrollTrigger: st });
      gsap.to('.hero__line--bot > span', { xPercent: 30, ease: 'none', scrollTrigger: st });
      gsap.to(dishEl, { rotate: 22, scale: 1.15, yPercent: 30, ease: 'none', scrollTrigger: st });

      if (fine) {
        heroEl.querySelectorAll<HTMLElement>('.magnetic').forEach((b) => {
          const x = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' });
          const y = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
          const onMove = (e: PointerEvent) => {
            const r = b.getBoundingClientRect();
            x((e.clientX - r.left - r.width / 2) * 0.3);
            y((e.clientY - r.top - r.height / 2) * 0.4);
          };
          const onLeave = () => {
            x(0);
            y(0);
          };
          b.addEventListener('pointermove', onMove);
          b.addEventListener('pointerleave', onLeave);
        });
      }
    }, heroRef);

    // Drag and pointer tilt for platter
    let dragging = false;
    let sx = 0;
    let sy = 0;

    const onHeroPointerMove = (e: PointerEvent) => {
      if (!fine || dragging) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      gsap.to(mainEl, { rotateZ: nx * 6, duration: 1.2, ease: 'power3' });
    };

    const onDishPointerDown = (e: PointerEvent) => {
      dragging = true;
      sx = e.clientX;
      sy = e.clientY;
      if (e.pointerType === 'mouse') dishEl.setPointerCapture(e.pointerId);
      gsap.to(mainEl, { scale: 1.06, duration: 0.4, ease: 'power3' });
    };

    const onDishPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      gsap.to(mainEl, { x: dx, y: dy, rotateZ: dx * 0.05, duration: 0.3, ease: 'power3' });
    };

    const release = () => {
      if (!dragging) return;
      dragging = false;
      setWasDragged(true);
      gsap.to(mainEl, {
        x: 0,
        y: 0,
        rotateZ: 0,
        scale: 1,
        duration: 1.4,
        ease: 'elastic.out(1, 0.45)',
      });
    };

    heroEl.addEventListener('pointermove', onHeroPointerMove);
    dishEl.addEventListener('pointerdown', onDishPointerDown);
    dishEl.addEventListener('pointermove', onDishPointerMove);
    dishEl.addEventListener('pointerup', release);
    dishEl.addEventListener('pointercancel', release);
    dishEl.addEventListener('pointerleave', release);

    return () => {
      ctx.revert();
      heroEl.removeEventListener('pointermove', onHeroPointerMove);
      dishEl.removeEventListener('pointerdown', onDishPointerDown);
      dishEl.removeEventListener('pointermove', onDishPointerMove);
      dishEl.removeEventListener('pointerup', release);
      dishEl.removeEventListener('pointercancel', release);
      dishEl.removeEventListener('pointerleave', release);
    };
  }, [ready, reduced, fine]);

  return (
    <section className="hero" id="top" aria-labelledby="hero-title" ref={heroRef}>
      <p className="hero__kicker">
        <span data-status className={`status${isOpen ? ' is-open' : ''}`}>
          <i />
          <span>{statusText}</span>
        </span>
        <span className="dot" aria-hidden="true" />
        43+ Years · 11 Stores
      </p>

      <div className="hero__comp">
        <h1 className="hero__title" id="hero-title">
          <span className="hero__line hero__line--top">
            <span>Sweet</span>
          </span>
          <span className="sr-only"> and </span>
          <span className="hero__line hero__line--bot">
            <span>
              <em>&amp;</em> festive
            </span>
          </span>
        </h1>
        <div
          className={`hero__dish${wasDragged ? ' was-dragged' : ''}`}
          data-dish
          ref={dishRef}
          aria-hidden="true"
        >
          <img
            ref={mainLayerRef}
            className="dish-layer dish-layer--main"
            src="/assets/manohar/hero-laddu-platter.png"
            alt=""
            width={717}
            height={622}
            data-depth="1"
            draggable={false}
            fetchPriority="high"
          />
          <span className="hero__hint">Drag me</span>
        </div>
      </div>

      <div className="hero__foot">
        <p>
          A little <span lang="hi">मिठास</span>, a lot of warmth. Mithai, wedding Bhaji boxes,
          namkeen and Meetha luxury hampers from Bikaner to Sabzi Mandi since 1983.
        </p>
        <div className="hero__ctas">
          <a
            className="btn btn--dark magnetic"
            href="#menu"
            onClick={(e) => {
              e.preventDefault();
              onStartOrder();
            }}
          >
            Order sweets
          </a>
          <a
            className="btn btn--line"
            data-directions
            href={mapsDirectionsUrl()}
            target="_blank"
            rel="noopener"
          >
            Visit flagship
          </a>
        </div>
      </div>
    </section>
  );
}

const STATEMENT_BEFORE =
  'What started over 43 years ago in Bikaner and took root opposite Old Delhi’s Clock Tower now spans 11 stores across Delhi NCR. At the heart of Manohar Bikkaneri is ';
const STATEMENT_HI = 'मीठा';
const STATEMENT_AFTER = ' — sweetness crafted for every celebration.';

export function StatementSection({ ready, reduced }: { ready: boolean; reduced: boolean }) {
  const elRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!ready || reduced) return;
    const el = elRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.to(el.querySelectorAll('.w'), {
        opacity: 1,
        stagger: 0.08,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          end: 'bottom 45%',
          scrub: true,
        },
      });
    }, elRef);
    return () => ctx.revert();
  }, [ready, reduced]);

  const splitWords = (text: string, prefix: string) =>
    text.split(/(\s+)/).map((token, idx) => {
      if (!token) return null;
      if (/^\s+$/.test(token)) return <Fragment key={`${prefix}-s-${idx}`}>{token}</Fragment>;
      return (
        <span key={`${prefix}-w-${idx}`} className="w" style={reduced ? { opacity: 1 } : undefined}>
          {token}
        </span>
      );
    });

  return (
    <section className="statement" aria-label="About Manohar Bikkaneri">
      <p className="statement__text" data-fill ref={elRef}>
        {splitWords(STATEMENT_BEFORE, 'b')}
        <span className="w" lang="hi" style={reduced ? { opacity: 1 } : undefined}>
          {STATEMENT_HI}
        </span>
        {splitWords(STATEMENT_AFTER, 'a')}
      </p>
    </section>
  );
}
