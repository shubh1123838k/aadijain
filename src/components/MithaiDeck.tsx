import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SWADISHTAM } from '../data/swadishtam';
import { whatsappUrl } from '../utils/swadishtam';

gsap.registerPlugin(ScrollTrigger);

const ROT = [-3, 6, -8];
const pose = (d: number) => ({
  x: d * 34,
  y: d * -24,
  rotate: ROT[d % 3],
  scale: 1 - d * 0.05,
  opacity: 1,
});

export function MithaiDeck({ ready, reduced }: { ready: boolean; reduced: boolean }) {
  const boxes = SWADISHTAM.mithaiBoxes;
  const [order, setOrder] = useState<number[]>(() => boxes.map((_, i) => i));
  const [isDragging, setIsDragging] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const orderRef = useRef(order);
  orderRef.current = order;
  const busyRef = useRef(false);

  const layoutCards = useCallback(
    (anim: boolean, targetOrder: number[], skipEl?: HTMLElement | null) => {
      targetOrder.forEach((ci, d) => {
        const card = cardRefs.current[ci];
        if (!card || card === skipEl) return;
        card.style.zIndex = String(10 - d);
        card.setAttribute('aria-hidden', d ? 'true' : 'false');
        const p = pose(d);
        if (!reduced && anim) {
          gsap.to(card, {
            ...p,
            rotateX: 0,
            rotateY: 0,
            duration: 0.9,
            ease: 'expo.out',
            overwrite: true,
          });
        } else {
          gsap.set(card, p);
        }
      });
    },
    [reduced]
  );

  // Initial pose + scroll animations
  useEffect(() => {
    layoutCards(false, orderRef.current);
    if (!ready || reduced) return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const ctx = gsap.context(() => {
      gsap.from('.mithai__en, .mithai__hi', {
        yPercent: 60,
        opacity: 0,
        stagger: 0.12,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: section, start: 'top 70%' },
      });
      gsap.to('.mithai__ghost', {
        xPercent: -18,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
      });
      const cards = cardRefs.current.filter((c): c is HTMLElement => c !== null);
      if (cards.length) {
        gsap.from(cards, {
          y: 120,
          rotate: (i: number) => (i - 1) * 14,
          opacity: 0,
          duration: 1.3,
          stagger: 0.12,
          ease: 'expo.out',
          clearProps: 'opacity',
          scrollTrigger: { trigger: stage, start: 'top 80%' },
          onComplete: () => layoutCards(true, orderRef.current),
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [ready, reduced, layoutCards]);

  const next = useCallback(
    (dir = 1) => {
      if (busyRef.current) return;
      const curOrder = [...orderRef.current];
      const topIdx = curOrder[0];
      const top = cardRefs.current[topIdx];
      const nextOrder = [...curOrder.slice(1), topIdx];
      setOrder(nextOrder);
      orderRef.current = nextOrder;

      if (reduced || !top || !stageRef.current) {
        layoutCards(false, nextOrder);
        return;
      }

      busyRef.current = true;
      layoutCards(true, nextOrder, top);
      gsap.to(top, {
        x: dir * stageRef.current.offsetWidth * 0.7,
        y: -30,
        rotate: dir * 24,
        duration: 0.38,
        ease: 'power2.in',
        overwrite: true,
        onComplete: () => {
          top.style.zIndex = '0';
          top.setAttribute('aria-hidden', 'true');
          gsap.to(top, {
            ...pose(nextOrder.length - 1),
            duration: 0.8,
            ease: 'expo.out',
          });
          setTimeout(() => {
            busyRef.current = false;
          }, 250);
        },
      });
    },
    [layoutCards, reduced]
  );

  const prev = useCallback(() => {
    if (busyRef.current) return;
    const curOrder = [...orderRef.current];
    const lastIdx = curOrder[curOrder.length - 1];
    const nextOrder = [lastIdx, ...curOrder.slice(0, -1)];
    const top = cardRefs.current[lastIdx];
    setOrder(nextOrder);
    orderRef.current = nextOrder;

    if (reduced || !top || !stageRef.current) {
      layoutCards(false, nextOrder);
      return;
    }

    busyRef.current = true;
    layoutCards(true, nextOrder, top);
    top.style.zIndex = '20';
    top.setAttribute('aria-hidden', 'false');
    gsap.fromTo(
      top,
      { x: -stageRef.current.offsetWidth * 0.7, y: -30, rotate: -24 },
      {
        ...pose(0),
        duration: 0.8,
        ease: 'expo.out',
        overwrite: true,
        onComplete: () => {
          top.style.zIndex = '10';
          busyRef.current = false;
        },
      }
    );
  }, [layoutCards, reduced]);

  // Drag / swipe top box
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let sx = 0;
    let dx = 0;
    let down = false;
    let pointerId: number | null = null;

    const onDown = (e: PointerEvent) => {
      if (busyRef.current || (e.pointerType === 'mouse' && e.button !== 0)) return;
      down = true;
      sx = e.clientX;
      dx = 0;
      pointerId = e.pointerId;
      setIsDragging(true);
      if (e.pointerType === 'mouse') stage.setPointerCapture(pointerId);
    };

    const onMove = (e: PointerEvent) => {
      if (!down || e.pointerId !== pointerId) return;
      dx = e.clientX - sx;
      const top = cardRefs.current[orderRef.current[0]];
      if (top) {
        gsap.set(top, { x: dx, y: -Math.abs(dx) * 0.08, rotate: dx * 0.06 });
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!down || e.pointerId !== pointerId) return;
      down = false;
      setIsDragging(false);
      if (Math.abs(dx) > 90) {
        next(Math.sign(dx));
      } else {
        layoutCards(true, orderRef.current);
      }
    };

    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);

    return () => {
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
    };
  }, [layoutCards, next]);

  const activeIndex = order[0];
  const activeBox = boxes[activeIndex];

  return (
    <section className="mithai" id="mithai" aria-labelledby="mithai-title" ref={sectionRef}>
      <div className="mithai__copy">
        <p className="eyebrow">Over 50 wedding box designs</p>
        <h2 id="mithai-title" className="mithai__title">
          <span className="mithai__en">Bhaji &amp; Mithai</span>
          <span className="mithai__hi" lang="hi">
            भाजी · मिठाई
          </span>
        </h2>
        <p className="mithai__lede">
          From heritage Baraat Bhaji boxes and silver-leaf kaju katli to Meetha luxury platters,
          every box can be custom-printed for weddings, sagai and festivals — shipped across India
          and worldwide.
        </p>
        <div className="mithai__ctas">
          <a
            className="btn btn--dark"
            data-mithai-ask
            href={whatsappUrl(
              'Namaste Manohar Bikkaneri! What mithai and Bhaji boxes are available today? Please share prices and customisation options.'
            )}
            target="_blank"
            rel="noopener"
          >
            Ask about custom boxes
          </a>
          <a
            className="btn btn--line"
            data-bulk
            href={whatsappUrl(
              "Namaste Manohar Bikkaneri! I'd like to ask about a wedding / function / festival order.\n\nOccasion:\nDate:\nWhat I need:"
            )}
            target="_blank"
            rel="noopener"
          >
            Bulk &amp; wedding orders
          </a>
        </div>
      </div>

      <div className="deck" data-deck>
        <p className="deck__hint" aria-hidden="true">
          Drag the box to see the next one
        </p>
        <div
          ref={stageRef}
          className={`deck__stage${isDragging ? ' is-drag' : ''}`}
          data-deck-stage
          tabIndex={0}
          role="group"
          aria-roledescription="carousel"
          aria-label="Signature gift boxes and platters from Manohar Bikkaneri. Use the arrow keys to flick through."
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              next(1);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              prev();
            }
          }}
        >
          {boxes.map((b, idx) => (
            <figure
              key={b.name}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className="deck__card"
            >
              <img
                src={b.src}
                width={b.w}
                height={b.h}
                loading="lazy"
                decoding="async"
                draggable={false}
                alt={`${b.name} by Manohar Bikkaneri`}
              />
            </figure>
          ))}
        </div>
        <div className="deck__bar">
          <p className="deck__cap" aria-live="polite">
            <span className="deck__no" data-deck-no>
              {String(activeIndex + 1).padStart(2, '0')} / {String(boxes.length).padStart(2, '0')}
            </span>
            <span className="deck__text">
              <span className="deck__name" data-deck-name>
                {activeBox.name}
              </span>
              <span className="deck__note" data-deck-note>
                {activeBox.note}
              </span>
            </span>
          </p>
          <div className="deck__nav">
            <button
              className="deck__btn"
              type="button"
              data-deck-prev
              aria-label="Previous box"
              onClick={prev}
            >
              ←
            </button>
            <button
              className="deck__btn"
              type="button"
              data-deck-next
              aria-label="Next box"
              onClick={() => next(1)}
            >
              →
            </button>
          </div>
        </div>
      </div>

      <p className="mithai__ghost" aria-hidden="true">
        मिठाई
      </p>
    </section>
  );
}
