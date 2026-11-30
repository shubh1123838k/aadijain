import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SWADISHTAM } from '../data/swadishtam';
import {
  formatDistance,
  formatMinutes,
  haversineKm,
  mapsDirectionsUrl,
  toMinutes,
  whatsappUrl,
} from '../utils/swadishtam';
import { CompassIcon, CopyIcon, PinIcon, SocialIcon } from './Icons';

gsap.registerPlugin(ScrollTrigger);

export function VisitSection({
  ready,
  reduced,
  onCopyText,
}: {
  ready: boolean;
  reduced: boolean;
  onCopyText: (text: string, msg: string) => void;
}) {
  const L = SWADISHTAM.location;
  const H = SWADISHTAM.hours;
  const phone = SWADISHTAM.contact.phones[0];
  const openMin = toMinutes(H.open);
  const closeMin = toMinutes(H.close);
  const sunOpenMin = toMinutes(H.sundayOpen || H.open);
  const sunCloseMin = toMinutes(H.sundayClose || H.close);

  const [distBusy, setDistBusy] = useState(false);
  const [distBtnLabel, setDistBtnLabel] = useState('Measure distance');
  const [distResult, setDistResult] = useState<{
    bold?: string;
    text: string;
  }>({ text: 'How far is the shop from you?' });

  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ready || reduced) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from('.visit h2', {
        y: 40,
        opacity: 0,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: section, start: 'top 75%' },
      });
      gsap.fromTo(
        '.visit__frame',
        { clipPath: 'inset(14% 10% 14% 10% round 28px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 28px)',
          ease: 'none',
          scrollTrigger: {
            trigger: '.visit__photo',
            start: 'top 90%',
            end: 'center 55%',
            scrub: true,
          },
        }
      );
      gsap.fromTo(
        '.visit__frame img',
        { scale: 1.3, yPercent: -6 },
        {
          scale: 1.05,
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: '.visit__photo',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
      gsap.from('.visit__photo .photo-pin', {
        y: 24,
        opacity: 0,
        duration: 1,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.visit__photo', start: 'top 60%' },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [ready, reduced]);

  const measureDistance = () => {
    if (!navigator.geolocation) {
      setDistResult({
        text: 'This browser can’t share your location. Use Get directions instead.',
      });
      return;
    }
    setDistBusy(true);
    setDistResult({ text: 'Finding you…' });
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setDistBusy(false);
        setDistBtnLabel('Measure again');
        const km = haversineKm(p.coords.latitude, p.coords.longitude, L.lat, L.lng);
        const txt = formatDistance(km);
        setDistResult({
          bold: `${txt} away`,
          text: 'In a straight line from you. The road route is a little longer.',
        });
      },
      (err) => {
        setDistBusy(false);
        setDistResult({
          text:
            err.code === 1
              ? 'Location access was declined. Use Get directions instead.'
              : 'Couldn’t find your location just now. Try again, or use Get directions.',
        });
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  return (
    <section className="visit" id="visit" aria-labelledby="visit-title" ref={sectionRef}>
      <div className="visit__text">
        <p className="eyebrow">
          Visit the shop · <span lang="hi">दुकान पर आइए</span>
        </p>
        <h2 id="visit-title">
          Opposite Old Delhi’s
          <br />
          <em>Clock Tower.</em>
        </h2>
        <address data-address>
          {L.line1}
          <br />
          {L.line2}
          <br />
          {L.city}
        </address>
        <p className="visit__inside">
          Our flagship head office at Ghanta Ghar Chowk anchors 11 stores across Delhi, Faridabad and
          Ghaziabad — serving fresh mithai, namkeen, bakery and custom wedding Bhaji boxes since{' '}
          {SWADISHTAM.business.since}.
        </p>
        <p className="visit__hours" data-hours>
          Open Mon–Sat {formatMinutes(openMin)} – {formatMinutes(closeMin)} · Sun{' '}
          {formatMinutes(sunOpenMin)} – {formatMinutes(sunCloseMin)}.
        </p>
        <div className={`visit__far${distBusy ? ' is-busy' : ''}`}>
          <span className="visit__far-icon" aria-hidden="true">
            <CompassIcon />
          </span>
          <p className="visit__dist" data-dist aria-live="polite">
            {distResult.bold ? (
              <>
                <b>{distResult.bold}</b>
                {distResult.text}
              </>
            ) : (
              <span>{distResult.text}</span>
            )}
          </p>
          <button
            className="btn btn--line visit__far-btn"
            type="button"
            data-locate
            disabled={distBusy}
            onClick={measureDistance}
          >
            {distBtnLabel}
          </button>
        </div>
        <div className="visit__ctas">
          <a
            className="btn btn--dark"
            data-directions
            href={mapsDirectionsUrl()}
            target="_blank"
            rel="noopener"
          >
            Get directions
          </a>
          <a className="btn btn--line" data-tel="0" href={`tel:${phone.tel}`}>
            Call <span data-tel-label="0">{phone.display}</span>
          </a>
          <button
            className="btn btn--line"
            type="button"
            data-copy-address
            onClick={() =>
              onCopyText(
                `Manohar Bikkaneri, ${L.line1}, ${L.line2}, ${L.city}`,
                'Address copied'
              )
            }
          >
            Copy address
          </button>
        </div>
        <div className="visit__social" data-visit-social>
          {SWADISHTAM.social.map((s) => (
            <a key={s.id} href={s.url} target="_blank" rel="noopener">
              <SocialIcon id={s.id} />
              {s.label}
            </a>
          ))}
        </div>
        <a
          className="visit__bulk"
          data-bulk
          href={whatsappUrl(
            "Namaste Manohar Bikkaneri! I'd like to ask about a bulk wedding Bhaji or corporate gifting order.\n\nOccasion:\nDate:\nWhat I need:"
          )}
          target="_blank"
          rel="noopener"
        >
          Planning a wedding, Sagai or Sawamani? Message us →
        </a>
      </div>
      <figure className="visit__photo">
        <div className="visit__frame">
          <img
            src="/assets/manohar/sweets-platter.jpg"
            width={1200}
            height={900}
            loading="lazy"
            alt="Assorted handcrafted Bikaneri mithai and dry-fruit platters at Manohar Bikkaneri"
          />
        </div>
        <a
          className="photo-pin"
          data-directions
          href={mapsDirectionsUrl()}
          target="_blank"
          rel="noopener"
        >
          <PinIcon />
          Get directions
        </a>
      </figure>
    </section>
  );
}

export function LicenceSection({
  ready,
  reduced,
  fine,
  onCopyText,
}: {
  ready: boolean;
  reduced: boolean;
  fine: boolean;
  onCopyText: (text: string, msg: string) => void;
}) {
  const fssai = SWADISHTAM.business.fssai;
  const groups = SWADISHTAM.fssaiParts;
  const CYCLE = 4200;

  const parts = useMemo(() => {
    let at = 0;
    return groups.map((g, k) => {
      const part = fssai.slice(at, at + g.len);
      at += g.len;
      return { ...g, idx: k, part };
    });
  }, [fssai, groups]);

  const [cur, setCur] = useState(0);
  const [isAuto, setIsAuto] = useState(false);
  const [copiedDone, setCopiedDone] = useState(false);
  const autoEnabledRef = useRef(!reduced);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  const scheduleNext = useCallback(
    (currentIdx: number) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (!autoEnabledRef.current) return;
      timerRef.current = setTimeout(() => {
        const nextIdx = (currentIdx + 1) % groups.length;
        setCur(nextIdx);
        setIsAuto(true);
        scheduleNext(nextIdx);
      }, CYCLE);
    },
    [groups.length]
  );

  useEffect(() => {
    if (!ready || reduced) return;
    const section = sectionRef.current;
    if (!section) return;
    const ctx = gsap.context(() => {
      gsap.from('.licence h2, .licence__lede', {
        y: 36,
        opacity: 0,
        duration: 1.1,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: section, start: 'top 80%' },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [ready, reduced]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const intervals: ReturnType<typeof setInterval>[] = [];
    let startTimeout: ReturnType<typeof setTimeout> | null = null;

    const obs = new IntersectionObserver(
      (entries, ob) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          ob.disconnect();
          if (reduced) return;
          const digitEls = box.querySelectorAll<HTMLElement>('[data-d]');
          digitEls.forEach((s, k) => {
            let n = 0;
            const max = 6 + k;
            const it = setInterval(() => {
              s.textContent =
                n >= max ? s.dataset.d || '' : String(Math.floor(Math.random() * 10));
              if (++n > max) clearInterval(it);
            }, 55);
            intervals.push(it);
          });
          startTimeout = setTimeout(() => {
            if (autoEnabledRef.current) {
              setCur(0);
              setIsAuto(true);
              scheduleNext(0);
            }
          }, 1200);
        });
      },
      { threshold: 0.5 }
    );
    obs.observe(box);

    return () => {
      obs.disconnect();
      intervals.forEach(clearInterval);
      if (startTimeout) clearTimeout(startTimeout);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [reduced, scheduleNext]);

  const handleSelect = (k: number) => {
    autoEnabledRef.current = false;
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsAuto(false);
    setCur(k);
  };

  const handleCopy = () => {
    onCopyText(fssai, 'FSSAI number copied');
    setCopiedDone(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedDone(false), 1800);
  };

  const activePart = parts[cur];

  return (
    <section className="licence" aria-labelledby="licence-title" ref={sectionRef}>
      <div className="licence__top">
        <div>
          <p className="eyebrow">Food safety</p>
          <h2 id="licence-title">
            Licensed under <em>FSSAI.</em>
          </h2>
        </div>
        <p className="licence__lede">
          Every food business in India needs an FSSAI registration or licence. This is Manohar
          Bikkaneri’s Sabzi Mandi 14-digit number, decoded. Tap any part to see what it means.
        </p>
      </div>
      <div className="decode" data-decode>
        <div
          ref={boxRef}
          className="decode__num"
          data-decode-num
          role="group"
          aria-label={`FSSAI number ${fssai} in five parts`}
          style={{ '--cycle': `${CYCLE}ms` } as CSSProperties}
        >
          {parts.map((g) => {
            const on = g.idx === cur;
            return (
              <button
                key={g.idx}
                type="button"
                className={`dg${on ? ' is-on' : ''}${on && isAuto ? ' is-auto' : ''}`}
                data-g={g.idx}
                aria-pressed={on}
                aria-label={`${g.k}, ${g.v}: ${g.part.split('').join(' ')}`}
                onClick={() => handleSelect(g.idx)}
                onMouseEnter={() => {
                  if (fine) handleSelect(g.idx);
                }}
              >
                <span className="dg__digits" aria-hidden="true">
                  {g.part.split('').map((d, di) => (
                    <span key={di} data-d={d}>
                      {d}
                    </span>
                  ))}
                </span>
                <span className="dg__rule" aria-hidden="true">
                  <i />
                </span>
                <span className="dg__tag" aria-hidden="true">
                  <b>0{g.idx + 1}</b>
                  <span>{g.tag}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="decode__foot">
          <div className="decode__read" aria-live="polite">
            <p className="decode__k" data-read-k>
              {activePart.k}
            </p>
            <p className="decode__v" data-read-v>
              {activePart.v}
            </p>
            <p className="decode__d" data-read-d>
              {activePart.d}
            </p>
          </div>
          <div className="decode__act">
            <button
              className={`ticket__btn${copiedDone ? ' is-done' : ''}`}
              type="button"
              data-copy-fssai
              onClick={handleCopy}
            >
              <span data-copy-label>{copiedDone ? 'Copied' : 'Copy number'}</span>
              <CopyIcon />
            </button>
            <a
              className="ticket__btn ticket__btn--dark"
              href="https://foscos.fssai.gov.in/"
              target="_blank"
              rel="noopener"
            >
              <span>Verify on FoSCoS</span>
              <span aria-hidden="true">↗</span>
            </a>
            <p className="decode__how">
              On FoSCoS, open <b>FBO Search</b>, paste the number and fill in the captcha.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
