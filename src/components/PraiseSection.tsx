import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SWADISHTAM, type ReviewItem } from '../data/swadishtam';
import { PlatformIcon } from './Icons';

gsap.registerPlugin(ScrollTrigger);

function OdometerScore({
  score,
  animate,
}: {
  score: number;
  animate: boolean;
}) {
  const formatted = score.toFixed(1);
  return (
    <span className="odo" aria-hidden="true">
      {formatted.split('').map((ch, idx) =>
        ch === '.' ? (
          <span key={`dot-${idx}`} className="odo__dot">
            .
          </span>
        ) : (
          <span key={`d-${idx}`} className="odo__d">
            <span
              className="odo__s"
              style={
                {
                  '--p': animate ? 0 : 10 + Number(ch),
                  transform: 'translateY(calc(var(--p, 0) * -1em))',
                } as CSSProperties
              }
            >
              {Array.from({ length: 20 }, (_, k) => (
                <span key={k}>{k % 10}</span>
              ))}
            </span>
          </span>
        )
      )}
    </span>
  );
}

function ReceiptPaper({
  review,
  index,
  totalReviews,
  torn,
}: {
  review: ReviewItem;
  index: number;
  totalReviews: number;
  torn?: boolean;
}) {
  const phone = SWADISHTAM.contact.phones[0].display;
  const filledStars = '★'.repeat(review.stars);
  const emptyStars = '★'.repeat(5 - review.stars);

  return (
    <article
      className={`receipt${torn ? ' is-torn' : ''}`}
      aria-label={
        torn
          ? undefined
          : `Review ${index + 1} of ${totalReviews}: ${review.stars} out of 5 stars from ${review.name}, ${review.source}, ${review.when}`
      }
      aria-hidden={torn ? 'true' : undefined}
    >
      <div className="receipt__paper">
        <img className="r-logo" src="/assets/manohar/logo.png" width={74} height={42} alt="" />
        <p className="r-c r-shop">MANOHAR BIKKANERI</p>
        <p className="r-c r-sm">MITHAI · BHAJI BOXES · HAMPERS</p>
        <p className="r-c r-sm">
          1512 GHANTA GHAR, SABZI MANDI
          <br />
          CLOCK TOWER, DELHI 110007
          <br />
          PH: {phone}
        </p>
        <hr className="r-hr r-hr--d" />
        <p className="r-c r-title">GUEST REVIEW</p>
        <hr className="r-hr" />
        <p className="r-row">
          <span>BILL NO.</span>
          <i />
          <span>REV-{String(index + 1).padStart(3, '0')}</span>
        </p>
        <p className="r-row">
          <span>GUEST</span>
          <i />
          <span>{review.name}</span>
        </p>
        <p className="r-row">
          <span>DATE</span>
          <i />
          <span>{review.when}</span>
        </p>
        <p className="r-row">
          <span>SOURCE</span>
          <i />
          <span>{review.source}</span>
        </p>
        <p className="r-row">
          <span>RATING</span>
          <i />
          <span className="r-stars">
            {filledStars}
            {emptyStars ? <s>{emptyStars}</s> : null}
          </span>
        </p>
        <hr className="r-hr" />
        <p className="r-quote">“{review.quote}”</p>
        <hr className="r-hr" />
        <p className="r-th">
          <span>ITEM</span>
          <span>NOTE</span>
        </p>
        {review.items.map(([a, b]) => (
          <p className="r-row" key={a}>
            <span>{a}</span>
            <i />
            <span>{b}</span>
          </p>
        ))}
        <hr className="r-hr" />
        <p className="r-row r-total">
          <span>TOTAL RATING</span>
          <i />
          <span>{review.stars}.0/5</span>
        </p>
        <hr className="r-hr r-hr--d" />
        <div className="r-bar" aria-hidden="true" />
        <p className="r-c r-sm">
          THANK YOU · <span lang="hi">धन्यवाद</span>
          <br />
          VISIT AGAIN!
        </p>
      </div>
    </article>
  );
}

export function PraiseSection({ ready, reduced }: { ready: boolean; reduced: boolean }) {
  const ratings = SWADISHTAM.ratings;
  const reviews = SWADISHTAM.reviews;
  const totalCount = ratings.list.reduce((s, r) => s + r.count, 0);
  const maxMentions = Math.max(...ratings.mentions.map((m) => m[1]));

  const sectionRef = useRef<HTMLElement>(null);
  const scoresRef = useRef<HTMLDivElement>(null);
  const mentionsRef = useRef<HTMLDivElement>(null);
  const printerRef = useRef<HTMLDivElement>(null);
  const printerOutRef = useRef<HTMLDivElement>(null);
  const pileRef = useRef<HTMLDivElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);

  const [mentionsIn, setMentionsIn] = useState(reduced);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [printing, setPrinting] = useState(false);
  const [tornPile, setTornPile] = useState<Array<{ key: number; revIdx: number }>>([]);
  const busyRef = useRef(false);
  const pileKeyRef = useRef(0);
  const pendingPrintRef = useRef(false);

  // Section entrance + odometer & count-up
  useEffect(() => {
    if (!ready || reduced) return;
    const section = sectionRef.current;
    const scores = scoresRef.current;
    const mentions = mentionsRef.current;
    if (!section || !scores || !mentions) return;

    const ctx = gsap.context(() => {
      gsap.from('.praise h2, .praise__lede', {
        y: 40,
        opacity: 0,
        duration: 1.2,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: section, start: 'top 75%' },
      });
      gsap.from('.score', {
        y: 50,
        opacity: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: scores, start: 'top 85%' },
      });
    }, sectionRef);

    const mentionObs = new IntersectionObserver(
      (entries, ob) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            ob.disconnect();
            setMentionsIn(true);
          }
        });
      },
      { threshold: 0.3 }
    );
    mentionObs.observe(mentions);

    const scoreObs = new IntersectionObserver(
      (entries, ob) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          ob.disconnect();
          const cards = scores.querySelectorAll('.score');
          cards.forEach((card, k) => {
            const r = ratings.list[k];
            const delay = k * 0.18;
            const digits = r.score.toFixed(1).replace('.', '');
            card.querySelectorAll<HTMLElement>('.odo__s').forEach((s, j) => {
              const d = Number(digits[j]);
              gsap.to(s, {
                '--p': 10 + d,
                duration: 2.2 + j * 0.5,
                delay,
                ease: 'power3.out',
              });
            });
            const starsEl = card.querySelector('.score__stars');
            if (starsEl) {
              gsap.to(starsEl, {
                '--fill': r.score / 5,
                duration: 2,
                delay: delay + 0.3,
                ease: 'power2.out',
              });
            }
            const cntEl = card.querySelector('[data-cnt]');
            const obj = { v: 0 };
            gsap.to(obj, {
              v: r.count,
              duration: 2.4,
              delay,
              ease: 'power2.out',
              onUpdate: () => {
                if (cntEl) cntEl.textContent = String(Math.round(obj.v));
              },
            });
          });
          if (totalRef.current) {
            const totObj = { v: 0 };
            gsap.to(totObj, {
              v: totalCount,
              duration: 2.8,
              ease: 'power2.out',
              onUpdate: () => {
                if (totalRef.current) totalRef.current.textContent = String(Math.round(totObj.v));
              },
            });
          }
        });
      },
      { threshold: 0.35 }
    );
    scoreObs.observe(scores);

    return () => {
      ctx.revert();
      mentionObs.disconnect();
      scoreObs.disconnect();
    };
  }, [ready, reduced, ratings.list, totalCount]);

  // Thermal printer initial scroll-in print
  useEffect(() => {
    const out = printerOutRef.current;
    const printer = printerRef.current;
    if (!out || !printer || reduced) return;

    const initialReceipt = out.querySelector('.receipt');
    if (initialReceipt) gsap.set(initialReceipt, { yPercent: 101 });

    const obs = new IntersectionObserver(
      (entries, ob) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          ob.disconnect();
          const receipt = out.querySelector('.receipt');
          if (!receipt) return;
          busyRef.current = true;
          setPrinting(true);
          gsap.fromTo(
            receipt,
            { yPercent: 101 },
            {
              yPercent: 0,
              duration: 2.4,
              ease: 'steps(48)',
              onComplete: () => {
                setPrinting(false);
                busyRef.current = false;
              },
            }
          );
        });
      },
      { threshold: 0.3 }
    );
    obs.observe(printer);
    return () => obs.disconnect();
  }, [reduced]);

  // Animate newly added torn receipt in pile
  useEffect(() => {
    const pile = pileRef.current;
    if (!pile || reduced || !tornPile.length) return;
    const latest = pile.lastElementChild;
    if (!latest) return;
    const rot = gsap.utils.random(-12, 10);
    gsap.fromTo(
      latest,
      { opacity: 0, x: -170, y: -90, rotate: rot + 22, scale: 0.72 },
      {
        opacity: 1,
        x: gsap.utils.random(-14, 16),
        y: gsap.utils.random(-8, 30),
        rotate: rot,
        scale: 0.62,
        duration: 0.9,
        delay: 0.25,
        ease: 'expo.out',
      }
    );
  }, [tornPile, reduced]);

  useLayoutEffect(() => {
    if (!pendingPrintRef.current) return;
    pendingPrintRef.current = false;
    const out = printerOutRef.current;
    const fresh = out?.querySelector('.receipt');
    if (!fresh) {
      busyRef.current = false;
      return;
    }
    setPrinting(true);
    gsap.fromTo(
      fresh,
      { yPercent: 101, rotate: 0, x: 0, y: 0, opacity: 1 },
      {
        yPercent: 0,
        duration: 2.4,
        ease: 'steps(48)',
        onComplete: () => {
          setPrinting(false);
          busyRef.current = false;
        },
      }
    );
  }, [reviewIdx]);

  const handlePrintNext = () => {
    if (busyRef.current) return;
    const nextIdx = (reviewIdx + 1) % reviews.length;
    const out = printerOutRef.current;
    const curReceipt = out?.querySelector('.receipt');

    if (reduced || !curReceipt || !out) {
      setReviewIdx(nextIdx);
      return;
    }

    busyRef.current = true;
    if (pileRef.current && getComputedStyle(pileRef.current).display !== 'none') {
      pileKeyRef.current += 1;
      const newKey = pileKeyRef.current;
      const oldIdx = reviewIdx;
      setTornPile((prev) => [...prev.slice(-2), { key: newKey, revIdx: oldIdx }]);
    }

    curReceipt.classList.add('is-torn');
    gsap.to(curReceipt, {
      rotate: 9,
      x: 80,
      y: -120,
      opacity: 0,
      duration: 0.5,
      ease: 'power2.in',
      onComplete: () => {
        pendingPrintRef.current = true;
        setReviewIdx(nextIdx);
      },
    });
  };

  return (
    <section className="praise" id="reviews" aria-labelledby="praise-title" ref={sectionRef}>
      <div className="praise__head">
        <p className="eyebrow">
          Word of mouth · <span lang="hi">लोगों की ज़ुबानी</span>
        </p>
        <h2 id="praise-title">
          <span className="praise__big" data-count-up="0" data-total ref={totalRef}>
            {reduced ? totalCount : 0}
          </span>{' '}
          ratings,
          <br />
          <em>and counting.</em>
        </h2>
        <p className="praise__lede">
          What customers have said across Google Maps, Justdial, Zomato and manoharbikkaneri.com.
        </p>
      </div>

      <div className="scores" data-scores ref={scoresRef}>
        {ratings.list.map((r) => (
          <article className="score" key={r.id}>
            <p className="score__src">
              <PlatformIcon id={r.id} />
              {r.name}
            </p>
            <p className="score__num" aria-label={`${r.score.toFixed(1)} out of 5`}>
              <OdometerScore score={r.score} animate={!reduced} />
              <span className="score__of" aria-hidden="true">
                / 5
              </span>
            </p>
            <span
              className="score__stars"
              style={{ '--fill': reduced ? r.score / 5 : 0 } as CSSProperties}
              aria-hidden="true"
            >
              ★★★★★
            </span>
            <p className="score__count">
              <b data-cnt={r.count}>{reduced ? r.count : 0}</b> {r.unit}
            </p>
            <a className="score__link" href={r.url} target="_blank" rel="noopener">
              See on {r.name} ↗
            </a>
          </article>
        ))}
      </div>

      <p className="praise__asof" data-asof>
        Ratings as shown on each platform on {ratings.checked}. Tap a platform to read every review.
      </p>

      <div className="counter">
        <div className="counter__copy">
          <h3 className="counter__title">
            Fresh from <em>the billing counter.</em>
          </h3>
          <p className="counter__lede">
            Verified customer praise from Clock Tower visitors and online buyers, printed the way
            the counter prints bills. Tear one off to print the next.
          </p>
          <div
            ref={mentionsRef}
            className={`mentions${mentionsIn ? ' is-in' : ''}`}
            aria-labelledby="mentions-title"
          >
            <p className="mentions__title" id="mentions-title">
              Most praised across reviews
            </p>
            <ol className="mentions__list" data-mentions>
              {ratings.mentions.map(([name, cnt], k) => (
                <li
                  key={name}
                  style={{ '--v': (cnt / maxMentions).toFixed(3), '--k': k } as CSSProperties}
                >
                  <span>{name}</span>
                  <span className="m-bar" aria-hidden="true">
                    <i />
                  </span>
                  <b aria-label={`mentioned in ${cnt} reviews`}>{cnt}</b>
                </li>
              ))}
            </ol>
            <p className="mentions__note">Mentions across customer testimonials and listings.</p>
          </div>
        </div>

        <div className="printer" data-printer ref={printerRef}>
          <div className="printer__pile" data-pile ref={pileRef} aria-hidden="true">
            {tornPile.map((item) => (
              <ReceiptPaper
                key={item.key}
                review={reviews[item.revIdx]}
                index={item.revIdx}
                totalReviews={reviews.length}
                torn
              />
            ))}
          </div>
          <div className="printer__stage">
            <div className="printer__out" data-out ref={printerOutRef} aria-live="polite">
              <ReceiptPaper
                key={reviewIdx}
                review={reviews[reviewIdx]}
                index={reviewIdx}
                totalReviews={reviews.length}
              />
            </div>
            <div className="pm" aria-hidden="true">
              <div className="pm__top">
                <span className="pm__slot" />
                <span className="pm__cutter" />
              </div>
              <div className="pm__front">
                <span className="pm__seam" />
                <span className="pm__brand">
                  MANOHAR BIKKANERI <em>COUNTER 1</em>
                </span>
                <span className="pm__leds">
                  <span>
                    <i className={`pm__led pm__led--pwr${printing ? ' is-on' : ''}`} data-led />
                    POWER
                  </span>
                  <span>
                    <i className="pm__led pm__led--err" />
                    ERROR
                  </span>
                </span>
                <span className="pm__feed">FEED</span>
                <span className="pm__vent" />
              </div>
              <span className="pm__feet" />
            </div>
          </div>
          <div className="printer__ctrl">
            <button
              className="btn btn--dark"
              type="button"
              data-print-next
              onClick={handlePrintNext}
            >
              Tear &amp; print next <span aria-hidden="true">✂</span>
            </button>
            <span className="printer__no" data-print-no>
              {reviewIdx + 1} / {reviews.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
