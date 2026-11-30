import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SWADISHTAM } from '../data/swadishtam';
import {
  formatMinutes,
  getHoursForDay,
  getNowIST,
  mapsDirectionsUrl,
  toMinutes,
  whatsappUrl,
} from '../utils/swadishtam';
import { SocialIcon } from './Icons';

gsap.registerPlugin(ScrollTrigger);

function buildToranDefs() {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <radialGradient id="tg-o" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffc25a"/><stop offset=".55" stop-color="#f6871c"/><stop offset="1" stop-color="#c9560c"/></radialGradient>
    <radialGradient id="tg-o-d" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f59a2c"/><stop offset="1" stop-color="#b44a08"/></radialGradient>
    <radialGradient id="tg-y" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff0a0"/><stop offset=".55" stop-color="#f7c22a"/><stop offset="1" stop-color="#d1900c"/></radialGradient>
    <radialGradient id="tg-y-d" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f3b623"/><stop offset="1" stop-color="#b57709"/></radialGradient>
    <linearGradient id="tg-leaf" x1="0" x2="1"><stop offset="0" stop-color="#6fa53f"/><stop offset=".5" stop-color="#4b8a2a"/><stop offset="1" stop-color="#2f6619"/></linearGradient>
  </defs></svg>`;
}

function buildFlowerSvg(cy: number, tone: 'o' | 'y') {
  let petals = '';
  for (let a = 0; a < 10; a++) {
    const r = (a / 10) * Math.PI * 2;
    petals += `<circle cx="${(13 + Math.cos(r) * 7.6).toFixed(1)}" cy="${(
      cy +
      Math.sin(r) * 7.6
    ).toFixed(1)}" r="4.3" fill="url(#tg-${tone}-d)"/>`;
  }
  let inner = '';
  for (let a = 0; a < 7; a++) {
    const r = (a / 7) * Math.PI * 2 + 0.4;
    inner += `<circle cx="${(13 + Math.cos(r) * 4).toFixed(1)}" cy="${(
      cy +
      Math.sin(r) * 4
    ).toFixed(1)}" r="3.4" fill="url(#tg-${tone})"/>`;
  }
  return `<circle cx="13" cy="${cy}" r="10.6" fill="url(#tg-${tone})"/>${petals}${inner}<circle cx="13" cy="${cy}" r="2.6" fill="url(#tg-${tone}-d)"/>`;
}

function buildLeafSvg(y: number) {
  return `<path d="M13 ${y} C21 ${y + 9} 20 ${y + 26} 13 ${y + 40} C6 ${y + 26} 5 ${y + 9} 13 ${y}Z" fill="url(#tg-leaf)"/><path d="M13 ${y + 2} V${y + 37}" stroke="#2f5a1c" stroke-width=".8" opacity=".6"/>`;
}

function buildStrandSvg(n: number, k: number) {
  let s = '';
  let y = 12;
  for (let i = 0; i < n; i++) {
    s += buildFlowerSvg(y, (i + k) % 3 === 1 ? 'y' : 'o');
    y += 20.5;
  }
  const end =
    k % 2 && n > 2
      ? buildLeafSvg(y - 4)
      : `<circle cx="13" cy="${y + 2}" r="6" fill="url(#tg-y)"/><path d="M9 ${y + 6} L13 ${y + 22} L17 ${y + 6}Z" fill="#b1271a"/>`;
  return `<svg viewBox="0 0 26 ${y + 44}" width="26" height="${y + 44}" aria-hidden="true"><path d="M13 0 V${y}" stroke="#7a5230" stroke-width="1.2"/>${s}${end}</svg>`;
}

export function FooterSection({
  ready,
  reduced,
  isOpen,
  clockText,
  onScrollToSection,
}: {
  ready: boolean;
  reduced: boolean;
  isOpen: boolean;
  clockText: string;
  onScrollToSection: (id: string) => void;
}) {
  const L = SWADISHTAM.location;
  const H = SWADISHTAM.hours;
  const phones = SWADISHTAM.contact.phones;
  const todayHours = getHoursForDay(H, getNowIST().day);
  const openMin = toMinutes(todayHours.open);
  const closeMin = toMinutes(todayHours.close);

  const footerRef = useRef<HTMLElement>(null);
  const awningRef = useRef<HTMLDivElement>(null);
  const toranRef = useRef<HTMLDivElement>(null);
  const signRef = useRef<HTMLDivElement>(null);
  const [signSeen, setSignSeen] = useState(reduced);
  const [isStuck, setIsStuck] = useState(false);

  // Sign lit observer + entrance GSAP
  useEffect(() => {
    const sign = signRef.current;
    const footer = footerRef.current;
    if (!sign || !footer) return;

    const obs = new IntersectionObserver(
      (entries, ob) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          ob.disconnect();
          setSignSeen(true);
        });
      },
      { threshold: 0.4 }
    );
    obs.observe(sign);

    if (!ready || reduced) return () => obs.disconnect();

    const ctx = gsap.context(() => {
      gsap.from('.sign__placards li, .sign__ph', {
        x: -16,
        opacity: 0,
        stagger: 0.06,
        duration: 0.9,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: sign, start: 'top 85%' },
      });
      gsap.from('.footer__cloth', {
        scaleY: 0.08,
        duration: 1.4,
        ease: 'elastic.out(1, .55)',
        scrollTrigger: { trigger: footer, start: 'top 92%' },
      });
    }, footerRef);

    return () => {
      obs.disconnect();
      ctx.revert();
    };
  }, [ready, reduced]);

  // Marigold toran generation + damped-spring scroll swing physics
  useEffect(() => {
    const box = toranRef.current;
    const foot = footerRef.current;
    const aw = awningRef.current;
    const sign = signRef.current;
    if (!box || !foot || !aw || !sign) return;

    let strands: Array<{ el: HTMLElement; a: number; v: number; ph: number }> = [];
    let sig = '';

    const build = () => {
      const w = box.clientWidth;
      const gap = window.innerWidth < 700 ? 62 : 84;
      const n = Math.max(5, Math.floor(w / gap));
      const sr = sign.getBoundingClientRect();
      const br = box.getBoundingClientRect();
      const key = `${n}|${Math.round(sr.left)}|${Math.round(sr.right)}`;
      if (key === sig) return;
      sig = key;

      box.innerHTML =
        buildToranDefs() +
        Array.from({ length: n }, (_, k) => {
          const x = br.left + ((k + 0.5) / n) * w;
          const over = x > sr.left - 18 && x < sr.right + 18;
          const small = window.innerWidth < 700;
          const len = over
            ? small
              ? 1 + (k % 2)
              : 2 + (k % 2)
            : small
            ? 4
            : [6, 7, 5][k % 3];
          return `<div class="toran__s" style="left:${(((k + 0.5) / n) * 100).toFixed(3)}%">${buildStrandSvg(len, k)}</div>`;
        }).join('');

      strands = Array.from(box.querySelectorAll<HTMLElement>('.toran__s')).map((el, k) => ({
        el,
        a: 0,
        v: 0,
        ph: k * 0.9,
      }));
    };

    build();

    const checkStuck = () => {
      setIsStuck(
        foot.getBoundingClientRect().top < -2 && getComputedStyle(aw).position === 'sticky'
      );
    };

    window.addEventListener('resize', build);
    window.addEventListener('scroll', checkStuck, { passive: true });
    window.addEventListener('resize', checkStuck);
    checkStuck();

    if (reduced) {
      return () => {
        window.removeEventListener('resize', build);
        window.removeEventListener('scroll', checkStuck);
        window.removeEventListener('resize', checkStuck);
      };
    }

    let vel = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let raf = 0;
    let live = false;

    const onScrollVel = () => {
      const t = performance.now();
      const dt = Math.max(16, t - lastT);
      vel = vel * 0.6 + ((window.scrollY - lastY) / dt) * 0.4;
      lastY = window.scrollY;
      lastT = t;
    };
    window.addEventListener('scroll', onScrollVel, { passive: true });

    const step = (t: number) => {
      raf = 0;
      if (!live) return;
      vel *= 0.92;
      strands.forEach((s) => {
        const target = Math.max(-16, Math.min(16, -vel * 9)) + Math.sin(t / 900 + s.ph) * 1.8;
        s.v += (target - s.a) * 0.06;
        s.v *= 0.86;
        s.a += s.v;
        s.el.style.transform = `rotate(${s.a.toFixed(2)}deg)`;
      });
      raf = requestAnimationFrame(step);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          live = e.isIntersecting;
          if (live && !raf) raf = requestAnimationFrame(step);
        });
      },
      { rootMargin: '100px' }
    );
    obs.observe(foot);

    return () => {
      window.removeEventListener('resize', build);
      window.removeEventListener('scroll', checkStuck);
      window.removeEventListener('resize', checkStuck);
      window.removeEventListener('scroll', onScrollVel);
      obs.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  const signLit = isOpen && signSeen;

  return (
    <footer className={`footer${isStuck ? ' is-stuck' : ''}`} data-footer ref={footerRef}>
      <div className="footer__awning" aria-hidden="true" ref={awningRef}>
        <span className="footer__rod" />
        <span className="footer__cloth" />
        <div className="toran" data-toran ref={toranRef} />
      </div>

      <div className="footer__board">
        <div className={`sign${signLit ? ' is-lit' : ''}`} data-sign ref={signRef}>
          <div className="sign__panel">
            <i className="screw screw--tl" aria-hidden="true" />
            <i className="screw screw--tr" aria-hidden="true" />
            <i className="screw screw--bl" aria-hidden="true" />
            <i className="screw screw--br" aria-hidden="true" />
            <ul className="sign__placards" aria-label="Specialities">
              <li>Mithai</li>
              <li>Bhaji Boxes</li>
              <li>Prasadam</li>
              <li>Namkeen</li>
              <li>Hampers</li>
            </ul>
            <div className="sign__mark">
              <img
                className="sign__badge"
                src="/assets/manohar/logo.png"
                width={120}
                height={67}
                alt=""
                loading="lazy"
              />
              <p className="sign__name">Manohar Bikkaneri</p>
              <p className="sign__since">
                <span />
                Since 1983
                <span />
              </p>
            </div>
            <div className="sign__ph" data-f-ph>
              <small>Ph.</small>
              {phones.map((p) => (
                <a key={p.tel} href={`tel:${p.tel}`}>
                  {p.display}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer__lamp">
          <p>
            <span
              className={`footer__dot${isOpen ? ' is-open' : ''}`}
              data-f-pulse
              aria-hidden="true"
            />
            <span data-clock-status>
              {isOpen
                ? `Open now, closes ${formatMinutes(closeMin)}`
                : `Closed now, opens ${formatMinutes(openMin)}`}
            </span>
            <span className="footer__clock">
              · <span data-clock>{clockText || '--:--'}</span> in Old Delhi
            </span>
          </p>
        </div>

        <div className="footer__cols">
          <div>
            <h3>Visit</h3>
            <address data-f-address>
              {L.line1}
              <br />
              {L.line2}
              <br />
              {L.city}
            </address>
            <a
              className="ulink"
              data-directions
              href={mapsDirectionsUrl()}
              target="_blank"
              rel="noopener"
            >
              Get directions ↗
            </a>
          </div>

          <div>
            <h3>Order</h3>
            <a
              className="ulink"
              href="#menu"
              onClick={(e) => {
                e.preventDefault();
                onScrollToSection('#menu');
              }}
            >
              Browse the catalog
            </a>
            <div data-f-phones>
              {phones.map((p) => (
                <a key={p.tel} className="ulink" href={`tel:${p.tel}`}>
                  {p.display}
                </a>
              ))}
              <a className="ulink" href={`mailto:${SWADISHTAM.business.emails[0]}`}>
                {SWADISHTAM.business.emails[0]}
              </a>
              <a
                className="ulink"
                href={whatsappUrl('Namaste Manohar Bikkaneri!')}
                target="_blank"
                rel="noopener"
              >
                WhatsApp
              </a>
            </div>
          </div>

          <div>
            <h3>Follow</h3>
            <div data-f-social>
              {SWADISHTAM.social.map((s) => (
                <a
                  key={s.id}
                  className="social-pill"
                  href={s.url}
                  target="_blank"
                  rel="noopener"
                >
                  <SocialIcon id={s.id} />
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3>On this page</h3>
            {[
              ['#plates', 'Collections'],
              ['#mithai', 'Bhaji'],
              ['#menu', 'Catalog'],
              ['#reviews', 'Reviews'],
              ['#visit', 'Visit'],
            ].map(([href, label]) => (
              <a
                key={href}
                className="ulink"
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onScrollToSection(href);
                }}
              >
                {label}
              </a>
            ))}
          </div>
        </div>

        <div className="footer__base">
          <p>
            © <span data-year>{new Date().getFullYear()}</span> Manohar Bikkaneri ·{' '}
            {SWADISHTAM.business.legalName}
          </p>
          <p data-fssai>FSSAI Licence No.: {SWADISHTAM.business.fssai}</p>
          <button
            type="button"
            className="footer__up"
            data-top
            onClick={() => {
              onScrollToSection('#top');
              document.querySelector<HTMLElement>('.nav__brand')?.focus({ preventScroll: true });
            }}
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
