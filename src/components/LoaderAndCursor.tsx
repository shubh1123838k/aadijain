import { useEffect, useRef, useState } from 'react';

export function Loader({
  reduced,
  onDone,
}: {
  reduced: boolean;
  onDone: () => void;
}) {
  const [phase, setPhase] = useState<'loading' | 'done' | 'removed'>('loading');
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const autostart = new URLSearchParams(window.location.search).get('autostart') === '1';
    let seen = false;
    try {
      seen = sessionStorage.getItem('mb-seen') === '1';
    } catch {
      /* ignore private mode */
    }

    if (reduced || seen || autostart) {
      document.body.classList.remove('is-loading');
      setPhase('removed');
      onDoneRef.current();
      return;
    }

    try {
      sessionStorage.setItem('mb-seen', '1');
    } catch {
      /* ignore */
    }

    let cancelled = false;
    const finish = () => {
      if (cancelled) return;
      setPhase('done');
      document.body.classList.remove('is-loading');
      onDoneRef.current();
      setTimeout(() => {
        if (!cancelled) setPhase('removed');
      }, 900);
    };

    const fontReady = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.race([
      Promise.all([fontReady, new Promise<void>((r) => setTimeout(r, 1000))]),
      new Promise<void>((r) => setTimeout(r, 2400)),
    ]).then(finish);

    const failsafe = setTimeout(finish, 4500);
    return () => {
      cancelled = true;
      clearTimeout(failsafe);
    };
  }, [reduced]);

  if (phase === 'removed') return null;

  return (
    <div className={`loader${phase === 'done' ? ' is-done' : ''}`} aria-hidden="true">
      <svg className="loader__stack" viewBox="0 0 120 112">
        <circle cx="30" cy="88" r="15" />
        <circle cx="60" cy="88" r="15" />
        <circle cx="90" cy="88" r="15" />
        <circle cx="45" cy="62" r="15" />
        <circle cx="75" cy="62" r="15" />
        <circle cx="60" cy="36" r="15" />
      </svg>
    </div>
  );
}

export function TrailingCursor({ reduced }: { reduced: boolean }) {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const ring = ringRef.current;
    if (!ring) return;

    let x = -100;
    let y = -100;
    let cx = x;
    let cy = y;
    let raf = 0;

    const step = () => {
      const k = reduced ? 1 : 0.14;
      cx += (x - cx) * k;
      cy += (y - cy) * k;
      ring.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.2 ? requestAnimationFrame(step) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      if (!ring.classList.contains('is-on')) {
        cx = x;
        cy = y;
        ring.classList.add('is-on');
      }
      if (!raf) raf = requestAnimationFrame(step);
    };

    const onLeave = () => ring.classList.remove('is-on');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return <div ref={ringRef} className="cursor" aria-hidden="true" />;
}
