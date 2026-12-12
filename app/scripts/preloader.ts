import gsap from 'gsap';

// Resource-aware, skippable opening. Counts fonts, the hero poster and
// stage readiness; hard deadline so the opening never blocks the page.
export function createPreloader(opts: {
  root: HTMLElement;
  media: MediaQueryList;
  signal: AbortSignal;
  isStageReady: () => boolean;
  isDisposed: () => boolean;
  ctx: gsap.Context;
}) {
  const { root, media, signal, isStageReady, isDisposed, ctx } = opts;
  let done = false;
  return function runPreloader() {
    const el = root.querySelector<HTMLElement>('[data-preloader]');
    if (!el || done) return;
    if (!media.matches || scrollY > 10) { el.remove(); done = true; return; }
    const pctEl = el.querySelector<HTMLElement>('[data-preloader-pct]');
    const barEl = el.querySelector<HTMLElement>('[data-preloader-bar]');
    el.classList.add('is-active');
    let loaded = 0;
    const total = 3;
    let display = 0;
    const started = performance.now();
    const edge = /Edg\//.test(navigator.userAgent);
    let finished = false;
    const mark = () => { loaded = Math.min(total, loaded + 1); };
    document.fonts.ready.then(mark).catch(mark);
    const poster = root.querySelector<HTMLImageElement>('.particle-stage img');
    if (poster?.complete) mark();
    else { poster?.addEventListener('load', mark, { once: true }); poster?.addEventListener('error', mark, { once: true }); }
    const stagePoll = setInterval(() => { if (isStageReady()) { mark(); clearInterval(stagePoll); } }, 60);
    const reveal = () => {
      if (finished) return;
      finished = true;
      done = true;
      clearInterval(stagePoll);
      const heroSpans = root.querySelectorAll('.hero-type span');
      ctx.add(() => {
        const tl = gsap.timeline({ onComplete: () => el.remove() });
        tl.to(el.querySelector('.preloader-inner'), { y: -24, opacity: 0, duration: 0.32, ease: 'power2.in' }, 0)
          .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.72, ease: 'power3.inOut' }, 0.12)
          .fromTo(heroSpans, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, 0.3)
          .fromTo(root.querySelectorAll('.hero-identity, .hero-bottom'),
            { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out' }, 0.45);
      });
    };
    const tick = () => {
      if (finished || isDisposed()) return;
      const target = Math.round(Math.min(loaded / total, edge ? (performance.now() - started) / 10500 : 1) * 100);
      display += (target - display) * 0.16;
      const rounded = Math.round(display);
      if (pctEl) pctEl.textContent = String(rounded).padStart(2, '0');
      if (barEl) barEl.style.transform = `scaleX(${rounded / 100})`;
      if (rounded >= 100 && loaded >= total) { reveal(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(() => { loaded = total; }, edge ? 10000 : 1100);
    setTimeout(reveal, edge ? 11500 : 1700);
    el.addEventListener('click', reveal, { signal });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') reveal(); }, { signal });
    window.addEventListener('wheel', reveal, { passive: true, once: true, signal });
    window.addEventListener('touchstart', reveal, { passive: true, once: true, signal });
  };
}
