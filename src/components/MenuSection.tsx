import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SWADISHTAM, type MenuItem } from '../data/swadishtam';
import { filterMenuByQuery, getItemQty, rupee, uniqueMenuItems, type CartLine } from '../utils/swadishtam';
import { SearchIcon } from './Icons';

gsap.registerPlugin(ScrollTrigger);

export function MenuSection({
  ready,
  reduced,
  cartLines,
  cartCount,
  cartSubtotal,
  activeCat,
  onSetActiveCat,
  onAddToCart,
  onChangeItemQty,
  onOpenCart,
  onJumpToCategory,
}: {
  ready: boolean;
  reduced: boolean;
  cartLines: CartLine[];
  cartCount: number;
  cartSubtotal: number;
  activeCat: string;
  onSetActiveCat: (cat: string) => void;
  onAddToCart: (id: string, opt?: string) => void;
  onChangeItemQty: (id: string, delta: number) => void;
  onOpenCart: () => void;
  onJumpToCategory: (catId: string) => void;
}) {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedOpts, setSelectedOpts] = useState<Record<string, string>>({});
  const [tickedIds, setTickedIds] = useState<Record<string, number>>({});

  const sectionRef = useRef<HTMLElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const mplaceRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLElement>(null);
  const inkRef = useRef<HTMLSpanElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const prevQtyRef = useRef<Record<string, number>>({});

  const items = useMemo(() => uniqueMenuItems(SWADISHTAM.menu), []);
  const categories = SWADISHTAM.categories;

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(searchInput);
    }, 140);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { matchedIds, categoryCounts, totalMatches } = useMemo(
    () => filterMenuByQuery(items, categories, debouncedQuery),
    [items, categories, debouncedQuery]
  );

  // Refresh ScrollTrigger when search changes
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [debouncedQuery]);

  // Tabletop clip-path expand + Menu card 3D lift-and-settle scrub
  useEffect(() => {
    if (!ready || reduced) return;
    const section = sectionRef.current;
    const table = tableRef.current;
    const mp = mplaceRef.current;
    if (!section || !table || !mp) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        table,
        { '--tin': () => (window.innerWidth < 700 ? '3%' : '6%'), '--trad': '44px' },
        {
          '--tin': '0%',
          '--trad': '0px',
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'top 20%',
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );

      mp.classList.add('is-moving');
      mp.style.setProperty('--lift', '1');
      gsap.to(mp, {
        '--lift': 0,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: mp,
          start: 'top 98%',
          end: 'top 28%',
          scrub: 0.9,
        },
        onUpdate() {
          mp.classList.toggle('is-moving', this.progress() < 1);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [ready, reduced]);

  // Move index red ink indicator
  const moveInk = useCallback(() => {
    const idx = indexRef.current;
    const ink = inkRef.current;
    if (!idx || !ink) return;
    const a = idx.querySelector<HTMLAnchorElement>(`[data-cat="${activeCat}"]`);
    if (!a) return;
    const horizontal = getComputedStyle(idx).flexDirection === 'row';
    ink.style.transform = horizontal
      ? `translate3d(${a.offsetLeft}px,0,0)`
      : `translate3d(0,${a.offsetTop}px,0)`;
    ink.style.width = horizontal ? `${a.offsetWidth}px` : '';
    ink.style.height = horizontal ? '' : `${a.offsetHeight}px`;
  }, [activeCat]);

  useEffect(() => {
    requestAnimationFrame(moveInk);
    window.addEventListener('resize', moveInk);
    return () => window.removeEventListener('resize', moveInk);
  }, [moveInk, debouncedQuery]);

  // Center horizontal mobile rail when activeCat changes
  useEffect(() => {
    const idx = indexRef.current;
    if (!idx) return;
    const a = idx.querySelector<HTMLAnchorElement>(`[data-cat="${activeCat}"]`);
    if (a && idx.scrollWidth > idx.clientWidth) {
      idx.scrollTo({
        left: a.offsetLeft - idx.clientWidth / 2 + a.offsetWidth / 2,
        behavior: reduced ? 'auto' : 'smooth',
      });
    }
  }, [activeCat, reduced]);

  // IntersectionObserver for menu sections -> highlight active category
  useEffect(() => {
    const secs = sectionRef.current?.querySelectorAll('.msec');
    if (!secs?.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) onSetActiveCat(e.target.id.slice(2));
        });
      },
      { rootMargin: '-30% 0px -65% 0px' }
    );
    secs.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [onSetActiveCat]);

  // Pop ring animation on first add
  const spawnPop = (btn: HTMLElement) => {
    if (reduced) return;
    const r = btn.getBoundingClientRect();
    const d = document.createElement('span');
    d.className = 'pop';
    d.style.left = `${r.left + r.width / 2}px`;
    d.style.top = `${r.top + r.height / 2}px`;
    document.body.append(d);
    d.addEventListener('animationend', () => d.remove());
  };

  // Detect qty changes to trigger .tick animation
  useEffect(() => {
    const nextTicked: Record<string, number> = {};
    let changed = false;
    items.forEach((it) => {
      const q = getItemQty(cartLines, it.id);
      const prev = prevQtyRef.current[it.id] ?? 0;
      if (q > 0 && prev !== q && !reduced) {
        nextTicked[it.id] = Date.now() + Math.random();
        changed = true;
      }
      prevQtyRef.current[it.id] = q;
    });
    if (changed) {
      setTickedIds((cur) => ({ ...cur, ...nextTicked }));
    }
  }, [cartLines, items, reduced]);

  const resetSearch = () => {
    setSearchInput('');
    setDebouncedQuery('');
    searchInputRef.current?.focus();
  };

  const renderDishRow = (it: MenuItem) => {
    const qty = getItemQty(cartLines, it.id);
    const hit = matchedIds.has(it.id);
    const activeOpt =
      selectedOpts[it.id] || (it.options ? it.options.choices[0] : undefined);

    return (
      <li key={it.id} className={`dish${qty > 0 ? ' is-in' : ''}`} data-id={it.id} hidden={!hit}>
        <div className="dish__main">
          <div className="dish__line">
            <h4 className="dish__name">{it.name}</h4>
            <span className="dish__dots" aria-hidden="true" />
            <span className="dish__price">{rupee(it.price)}</span>
          </div>
          {it.desc && <p className="dish__desc">{it.desc}</p>}
          {it.options && (
            <div
              className="opts"
              role="radiogroup"
              aria-label={`${it.options.label} for ${it.name}`}
            >
              {it.options.choices.map((c) => {
                const isSelected = activeOpt === c;
                return (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    className="opt"
                    aria-checked={isSelected}
                    data-opt={c}
                    onClick={() => setSelectedOpts((prev) => ({ ...prev, [it.id]: c }))}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="qty" data-qty={qty}>
          <button
            type="button"
            className="qty__add"
            data-inc={it.id}
            tabIndex={qty ? -1 : 0}
            aria-label={`Add ${it.name}, ${rupee(it.price)}`}
            onClick={(e) => {
              const first = qty === 0;
              onAddToCart(it.id, activeOpt);
              if (first) {
                spawnPop(e.currentTarget);
                const row = e.currentTarget.closest('.dish');
                const stepInc = row?.querySelector<HTMLButtonElement>('.qty__step [data-inc]');
                stepInc?.focus({ preventScroll: true });
              }
            }}
          >
            <span aria-hidden="true">+</span>
            <span className="qty__add-txt">Add</span>
          </button>
          <div className="qty__step" role="group" aria-label={`Quantity of ${it.name}`}>
            <button
              type="button"
              data-dec={it.id}
              aria-label={`One less ${it.name}`}
              tabIndex={qty ? 0 : -1}
              onClick={(e) => {
                onChangeItemQty(it.id, -1);
                if (qty <= 1) {
                  const row = e.currentTarget.closest('.dish');
                  row?.querySelector<HTMLButtonElement>('.qty__add')?.focus({ preventScroll: true });
                }
              }}
            >
              −
            </button>
            <output
              key={tickedIds[it.id] || 'static'}
              className={tickedIds[it.id] ? 'tick' : undefined}
              aria-live="polite"
            >
              {qty}
            </output>
            <button
              type="button"
              data-inc={it.id}
              aria-label={`One more ${it.name}`}
              tabIndex={qty ? 0 : -1}
              onClick={() => onAddToCart(it.id, activeOpt)}
            >
              +
            </button>
          </div>
        </div>
      </li>
    );
  };

  const trimmedQuery = debouncedQuery.trim();

  return (
    <section className="menu" id="menu" aria-labelledby="menu-title" ref={sectionRef}>
      <div className="menu__table" data-table ref={tableRef} aria-hidden="true">
        <div className="menu__surface" />
      </div>

      <div className="mplace" data-mplace ref={mplaceRef}>
        <div className="mplace__shadow" aria-hidden="true" />
        <div className="mcover">
          <div className="mcard">
            <i className="mcard__corner mcard__corner--tl" aria-hidden="true" />
            <i className="mcard__corner mcard__corner--tr" aria-hidden="true" />
            <i className="mcard__corner mcard__corner--bl" aria-hidden="true" />
            <i className="mcard__corner mcard__corner--br" aria-hidden="true" />
            <div className="mcard__crest" aria-hidden="true">
              <span />
              <img src="/assets/manohar/logo.png" width={104} height={58} alt="" />
              <span />
            </div>

            <header className="menu__head">
              <div>
                <p className="eyebrow">
                  The catalog · <span lang="hi">सूची</span>
                </p>
                <h2 id="menu-title">
                  Order for <em>gifting &amp; delivery.</em>
                </h2>
                <p className="menu__lede">
                  Add Bhaji boxes, festive mithai, Meetha platters or prasadam, enter your address
                  and send on WhatsApp. Manohar Bikkaneri confirms availability, customisation and
                  delivery.
                </p>
              </div>
              <div className="search">
                <SearchIcon />
                <label className="sr-only" htmlFor="menu-search">
                  Search the catalog
                </label>
                <input
                  ref={searchInputRef}
                  id="menu-search"
                  type="search"
                  placeholder="Search bhaji, sagai, laddu, prasadam…"
                  autoComplete="off"
                  data-search
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
                <button
                  type="button"
                  className="search__clear"
                  data-search-clear
                  aria-label="Clear search"
                  hidden={!searchInput}
                  onClick={resetSearch}
                >
                  ✕
                </button>
              </div>
            </header>

            <div className="menu__grid">
              <nav className="index" aria-label="Menu sections" data-index ref={indexRef}>
                <span className="index__ink" aria-hidden="true" data-ink ref={inkRef} />
                {categories.map((c) => {
                  const isActive = activeCat === c.id;
                  const isDim = categoryCounts[c.id] === 0;
                  return (
                    <a
                      key={c.id}
                      href={`#m-${c.id}`}
                      data-cat={c.id}
                      className={`${isActive ? 'is-active' : ''}${isDim ? ' is-dim' : ''}`.trim() || undefined}
                      aria-current={isActive ? 'true' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        onJumpToCategory(c.id);
                      }}
                    >
                      <span>{c.label}</span>
                      <small lang="hi">{c.hi}</small>
                    </a>
                  );
                })}
              </nav>

              <div className="menu__body">
                <p className="menu__status" data-menu-status role="status" aria-live="polite">
                  {trimmedQuery
                    ? `${totalMatches} item${totalMatches === 1 ? '' : 's'} match “${trimmedQuery}”`
                    : ''}
                </p>
                <div data-menu>
                  {categories.map((c, k) => {
                    const list = items.filter((it) => it.cat === c.id);
                    if (!list.length) return null;
                    const visibleCount = categoryCounts[c.id] || 0;
                    return (
                      <section
                        key={c.id}
                        className="msec"
                        id={`m-${c.id}`}
                        aria-labelledby={`mh-${c.id}`}
                        hidden={visibleCount === 0}
                      >
                        <header className="msec__head">
                          <span className="msec__no">{String(k + 1).padStart(2, '0')}</span>
                          <div className="msec__titles">
                            {c.brand && <p className="msec__brand">{c.brand}</p>}
                            <h3 id={`mh-${c.id}`}>{c.label}</h3>
                            <p className="msec__hi" lang="hi">
                              {c.hi}
                            </p>
                          </div>
                          <span className="msec__count">
                            {list.length} {list.length === 1 ? 'item' : 'items'}
                          </span>
                        </header>
                        <ul className="dishes">{list.map(renderDishRow)}</ul>
                      </section>
                    );
                  })}

                  <div className="menu__empty" data-empty hidden={totalMatches > 0}>
                    <strong>No items match.</strong>
                    Try “bhaji”, “sagai” or “laddu”, or{' '}
                    <button
                      type="button"
                      className="textbtn"
                      data-search-reset
                      onClick={resetSearch}
                    >
                      clear the search
                    </button>
                    .
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="menu__light" aria-hidden="true">
        <div />
      </div>

      <div
        className={`orderbar${cartCount > 0 ? ' is-on' : ''}`}
        data-orderbar
        aria-hidden={cartCount === 0}
      >
        <span className="orderbar__count">
          <b data-ob-count>{cartCount}</b> {cartCount === 1 ? 'item' : 'items'}
        </span>
        <span className="orderbar__total" data-ob-total>
          {rupee(cartSubtotal)}
        </span>
        <button
          className="btn btn--red"
          type="button"
          data-open-cart
          tabIndex={cartCount > 0 ? 0 : -1}
          aria-label={`Your order, ${cartCount} item${cartCount === 1 ? '' : 's'}, ${rupee(cartSubtotal)}`}
          onClick={onOpenCart}
        >
          View order <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
