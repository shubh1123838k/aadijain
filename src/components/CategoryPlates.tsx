import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SWADISHTAM } from '../data/swadishtam';

gsap.registerPlugin(ScrollTrigger);

export function CategoryPlates({
  reduced,
  fine,
  onJumpToCategory,
}: {
  reduced: boolean;
  fine: boolean;
  onJumpToCategory: (catId: string) => void;
}) {
  const slides = SWADISHTAM.slides;
  const [index, setIndex] = useState(0);
  const [displayed, setDisplayed] = useState(0);
  const rootRef = useRef<HTMLElement>(null);
  const plateRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  // Preload all plate images
  useEffect(() => {
    slides.forEach((s) => {
      const img = new Image();
      img.src = s.img;
    });
  }, [slides]);

  // Entrance scrub + pointer tilt
  useEffect(() => {
    const root = rootRef.current;
    const plate = plateRef.current;
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!root || !plate || !stage || !img || reduced || !fine) return;

    const ctx = gsap.context(() => {
      gsap.from(plate, {
        scale: 0.7,
        rotate: -25,
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top 85%',
          end: 'top 30%',
          scrub: 0.8,
        },
      });
    }, rootRef);

    const rx = gsap.quickTo(img, 'x', { duration: 1, ease: 'power3' });
    const ry = gsap.quickTo(img, 'y', { duration: 1, ease: 'power3' });
    const rr = gsap.quickTo(img, 'rotation', { duration: 1.2, ease: 'power3' });

    const onMove = (e: PointerEvent) => {
      const r = plate.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      rx(nx * 22);
      ry(ny * 16);
      rr(nx * 6);
    };
    const onLeave = () => {
      rx(0);
      ry(0);
      rr(0);
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    return () => {
      ctx.revert();
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [reduced, fine]);

  const go = useCallback(
    (nextRaw: number, dir = 1) => {
      const nextIdx = (nextRaw + slides.length) % slides.length;
      if (nextIdx === index || busyRef.current) return;

      if (reduced || !plateRef.current || !rootRef.current) {
        setIndex(nextIdx);
        setDisplayed(nextIdx);
        return;
      }

      busyRef.current = true;
      setIndex(nextIdx);
      const root = rootRef.current;
      const plate = plateRef.current;
      const textEls = root.querySelectorAll('.plates__name > span, .plates__desc');
      const ghostEl = root.querySelector('[data-p-ghost]');

      gsap
        .timeline({
          onComplete: () => {
            busyRef.current = false;
          },
        })
        .to(plate, {
          rotate: -50 * dir,
          xPercent: -35 * dir,
          opacity: 0,
          scale: 0.85,
          duration: 0.45,
          ease: 'power3.in',
        })
        .to(
          textEls,
          { yPercent: -40, opacity: 0, stagger: 0.04, duration: 0.3, ease: 'power2.in' },
          0
        )
        .to(ghostEl, { opacity: 0, duration: 0.3 }, 0)
        .add(() => {
          setDisplayed(nextIdx);
        })
        .fromTo(
          plate,
          { rotate: 60 * dir, xPercent: 35 * dir, opacity: 0, scale: 0.85 },
          { rotate: 0, xPercent: 0, opacity: 1, scale: 1, duration: 1.1, ease: 'expo.out' }
        )
        .fromTo(
          textEls,
          { yPercent: 40, opacity: 0 },
          { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.8, ease: 'expo.out' },
          '<0.1'
        )
        .to(ghostEl, { opacity: 1, duration: 0.8 }, '<');
    },
    [index, reduced, slides.length]
  );

  const slide = slides[displayed];
  const barRatio = (index + 1) / slides.length;

  return (
    <section
      ref={rootRef}
      className="plates"
      id="plates"
      aria-roledescription="carousel"
      aria-label="Manohar Bikkaneri collections"
      data-plates
      style={{ '--tone': slides[index].tone } as CSSProperties}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button, a')) return;
        pointerStartRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        if (!pointerStartRef.current) return;
        const dx = e.clientX - pointerStartRef.current.x;
        const dy = e.clientY - pointerStartRef.current.y;
        pointerStartRef.current = null;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
          go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        }
      }}
    >
      <div className="plates__type">
        <p className="plates__count">
          <span data-p-no>{String(index + 1).padStart(2, '0')}</span>
          <span className="plates__bar">
            <i data-p-bar style={{ transform: `scaleX(${barRatio})` }} />
          </span>
          <span data-p-total>{String(slides.length).padStart(2, '0')}</span>
        </p>
        <h2 className="plates__name">
          <span className="plates__en" data-p-en>
            {slide.en}
          </span>
          <span className="plates__hi" lang="hi" data-p-hi>
            {slide.hi}
          </span>
        </h2>
        <p className="plates__desc" data-p-desc>
          {slide.desc}
        </p>
        <button
          className="btn btn--cream"
          type="button"
          data-p-cta
          onClick={() => onJumpToCategory(slides[index].jump)}
        >
          {slide.cta}
        </button>
      </div>

      <div className="plates__stage" data-p-stage ref={stageRef}>
        <p className="plates__ghost" aria-hidden="true" data-p-ghost>
          {slide.hi}
        </p>
        <figure className="plate" data-plate ref={plateRef}>
          <span className="plate__glow" aria-hidden="true" />
          <span className="plate__shadow" aria-hidden="true" />
          <img
            ref={imgRef}
            className="plate__food"
            data-p-img
            src={slide.img}
            alt={slide.alt}
            width={slide.w}
            height={slide.h}
            draggable={false}
          />
        </figure>
      </div>

      <div className="plates__nav">
        <button
          className="round"
          type="button"
          data-p-prev
          aria-label="Previous category"
          onClick={() => go(index - 1, -1)}
        >
          ←
        </button>
        <div
          ref={tabsRef}
          className="plates__tabs"
          role="tablist"
          aria-label="Choose a category"
          data-p-tabs
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              const targetIdx = (index + 1) % slides.length;
              go(targetIdx, 1);
              tabsRef.current?.querySelectorAll('button')[targetIdx]?.focus();
            } else if (e.key === 'ArrowLeft') {
              const targetIdx = (index - 1 + slides.length) % slides.length;
              go(targetIdx, -1);
              tabsRef.current?.querySelectorAll('button')[targetIdx]?.focus();
            }
          }}
        >
          {slides.map((s, n) => (
            <button
              key={s.en}
              type="button"
              role="tab"
              aria-selected={n === index}
              tabIndex={n === index ? 0 : -1}
              data-go={n}
              onClick={() => go(n, n > index ? 1 : -1)}
            >
              <span>{s.en}</span>
              <span lang="hi">{s.hi}</span>
            </button>
          ))}
        </div>
        <button
          className="round"
          type="button"
          data-p-next
          aria-label="Next category"
          onClick={() => go(index + 1, 1)}
        >
          →
        </button>
      </div>
      <p className="plates__note">Illustrative photography</p>
    </section>
  );
}
