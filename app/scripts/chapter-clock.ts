import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import type { createParticleStage } from '~/lib/particles/stage';
import { IDS } from '~/data/chapters';
import { mountRollHover } from './roll-hover';
import { createPreloader } from './preloader';

declare global {
  interface Window {
    cinematicAudit?: {
      seek: (index: number, p: number) => void;
      state: () => unknown;
      lose: () => void;
      milestones: () => number[];
      scene: (index: number, phase: number) => void;
    };
  }
}

const LABELS = ['Introduction', 'Experience', 'Sky Sheet Store', 'FB-Messenger-E2EE', 'Sky Auto Piano', 'SkyCheckScam', 'Messaging', 'Sky tooling', 'Contact'];
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/*
 * One film clock. Each chapter is a tall scroll track with a sticky frame.
 * Local chapter progress t maps deterministically to every actor:
 *   0.00-0.14 incoming settle (heading lines, copy) - pre-revealed to 55%
 *             during the previous chapter release so boundary is continuous
 *   0.14-0.42 reading beat (evidence clip expansion, widgets, work panel)
 *   0.42-0.52 hold (scene procedural motion only)
 *   0.52-0.68 outgoing (heading lines, copy, evidence contract and exit)
 *   0.56-1.00 particle morph to next scene (stage frame contracts mid-bridge)
 *   0.66-1.00 next chapter incoming pre-reveal to 75% while its frame enters
 * Reverse and fast seek evaluate the same function of scroll position.
 */
export const MORPH_START = 0.56;

export function mountChapterClock(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  update: (index: number, morph: number, local: number, global: number) => void,
) {
  gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);
  mountRollHover();
  // Auto scroll: slow cinematic scroll to the end; any mouse move,
  // wheel, touch, or key press stops it.
  const autoBtn = root.querySelector<HTMLButtonElement>('.auto-scroll');
  if (autoBtn && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    let autoRaf = 0, autoLast = 0, startX = 0, startY = 0;
    const stopAuto = () => {
      if (!autoRaf) return;
      cancelAnimationFrame(autoRaf); autoRaf = 0;
      autoBtn.classList.remove('is-playing');
      removeEventListener('pointermove', onMove);
      removeEventListener('wheel', stopAuto);
      removeEventListener('touchstart', stopAuto);
      removeEventListener('keydown', stopAuto);
    };
    const onMove = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) stopAuto();
    };
    const stepAuto = (now: number) => {
      const dt = Math.min(64, now - autoLast); autoLast = now;
      const max = document.documentElement.scrollHeight - innerHeight;
      const next = Math.min(max, scrollY + innerHeight * 0.42 * dt / 1000);
      scrollTo(0, next);
      if (next >= max - 1) { stopAuto(); return; }
      autoRaf = requestAnimationFrame(stepAuto);
    };
    const heroActions = root.querySelector('.hero-bottom .actions');
    const hud = root.querySelector('.chapter-hud');
    const hudExplore = root.querySelector('.hud-explore');
    const placeAuto = () => {
      if (scrollY > innerHeight * 0.35) {
        if (hud && !hud.contains(autoBtn)) (hudExplore?.parentElement ?? hud).insertBefore(autoBtn, hudExplore);
      } else if (heroActions && autoBtn.parentElement !== heroActions) {
        heroActions.append(autoBtn);
      }
    };
    addEventListener('scroll', placeAuto, { passive: true });
    placeAuto();
    autoBtn.addEventListener('click', e => {
      if (autoRaf) { stopAuto(); return; }
      startX = (e as MouseEvent).clientX; startY = (e as MouseEvent).clientY;
      autoBtn.classList.add('is-playing');
      autoLast = performance.now();
      addEventListener('pointermove', onMove, { passive: true });
      addEventListener('wheel', stopAuto, { passive: true });
      addEventListener('touchstart', stopAuto, { passive: true });
      addEventListener('keydown', stopAuto);
      autoRaf = requestAnimationFrame(stepAuto);
    });
  }
  // Cursor repulsion on the Contact chapter only: characters fling
  // away from the pointer in a small circle.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let repelActive = false;
    addEventListener('pointermove', e => {
      if (currentIndex === 8) {
        repelActive = true;
        stage?.pointer(e.clientX / innerWidth, e.clientY / innerHeight);
      } else if (repelActive) {
        repelActive = false;
        stage?.pointer(-10, -10);
      }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => stage?.pointer(-10, -10));
  }
  // Career progression opens on hover (pointer devices); click still
  // toggles it for touch and keyboard users.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    root.querySelectorAll<HTMLDetailsElement>('.career-details').forEach(d => {
      d.addEventListener('pointerenter', () => { d.open = true; });
      d.addEventListener('pointerleave', () => { d.open = false; });
    });
  }
  const abort = new AbortController();
  const media = matchMedia('(prefers-reduced-motion: no-preference)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let stage: Awaited<ReturnType<typeof createParticleStage>> | undefined;
  let trigger: ScrollTrigger | undefined;
  let disposed = false, raf = 0, generation = 0, stops: number[] = [], last = -1;
  let replaying = false;
  let replayTween: gsap.core.Tween | undefined;
  let cleanupReturn: (() => void) | undefined;
  let scrollTween: gsap.core.Tween | undefined;
  let decode: gsap.core.Tween | undefined;
  let hudScramble: gsap.core.Tween | undefined;
  let stageReady = false;
  let currentIndex = 0, currentLocal = 0;
  let idleRaf = 0, idlePhase = 0, lastIdle = 0, fastSpin = 0;

  const chapters = [...root.querySelectorAll<HTMLElement>('[data-chapter]')];
  const workPanel = root.querySelector<HTMLElement>('#work');
  const ctx = gsap.context(() => {}, root);
  const readingTimelines: gsap.core.Timeline[] = [];
  const outgoingTimelines: gsap.core.Timeline[] = [];
  const incomingTimelines: gsap.core.Timeline[] = [];

  ctx.add(() => {
    chapters.forEach((chapter, i) => {
      const readTl = gsap.timeline({ paused: true, defaults: { ease: 'none' } }).addLabel(`${IDS[i]}_read`, 0);
      const outTl = gsap.timeline({ paused: true, defaults: { ease: 'none' } }).addLabel(`${IDS[i]}_out`, 0);
      const inTl = gsap.timeline({ paused: true, defaults: { ease: 'none' } }).addLabel(`${IDS[i]}_in`, 0);
      const copy = chapter.querySelector<HTMLElement>('.chapter-copy');
      const heading = chapter.querySelector<HTMLElement>('[data-heading]');
      const lines = chapter.querySelectorAll<HTMLElement>('.h-line-inner');
      const copyKids = copy ? [...copy.children].filter(el => el !== heading) : [];
      const evidence = chapter.querySelector<HTMLElement>('.identity-flow, .project-evidence, .chapter-wide');
      const dir = i % 2 === 0 ? 1 : -1;

      // Reading beat: evidence clip expansion (PRIOR mechanism, original code)
      if (evidence) {
        readTl.fromTo(evidence,
          { clipPath: 'inset(16% 12% 16% 12% round 18px)', y: 44, scale: 0.96, opacity: 0 },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)', y: 0, scale: 1, opacity: 1, duration: 0.85 }, 0);
        const img = evidence.querySelector('img');
        if (img) readTl.fromTo(img, { scale: 1.14 }, { scale: 1, duration: 0.9 }, 0);
      }
      if (i === 0) {
        const heroType = chapter.querySelectorAll('.hero-type');
        const heroParts = chapter.querySelectorAll('.hero-identity, .hero-bottom');
        readTl.fromTo(heroType, { y: 0, scale: 1, opacity: 1 }, { y: -90, scale: 0.94, opacity: 0, duration: 0.55 }, 0.05);
        readTl.fromTo(heroParts, { y: 0, opacity: 1 }, { y: -36, opacity: 0, duration: 0.4 }, 0.05);
        if (workPanel) {
          // Hold hidden from t=0: a tween starting at 0.38 does not
          // re-render its from-state when the timeline seeks back to 0.
          readTl.fromTo(workPanel,
            { clipPath: 'inset(100% 0% 0% 0%)', y: 70, opacity: 0 },
            { clipPath: 'inset(100% 0% 0% 0%)', y: 70, opacity: 0, duration: 0.38 }, 0);
          readTl.fromTo(workPanel,
            { clipPath: 'inset(100% 0% 0% 0%)', y: 70, opacity: 0 },
            { clipPath: 'inset(0% 0% 0% 0%)', y: 0, opacity: 1, duration: 0.6 }, 0.38);
          const rows = workPanel.querySelectorAll('.index-link, .section-head');
          if (rows.length) readTl.fromTo(rows, { x: -34, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.07, duration: 0.4 }, 0.55);
        }
      } else if (i === 1) {
        const trace = chapter.querySelector<SVGPathElement>('[data-identity-trace]');
        const nodes = chapter.querySelectorAll<HTMLElement>('.identity-flow li');
        if (trace) {
          const length = trace.getTotalLength();
          readTl.fromTo(trace, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 0.8 }, 0.1);
        }
        if (nodes.length) readTl.fromTo(nodes, { borderLeftColor: '#333', y: 14, opacity: 0.5 }, { borderLeftColor: '#ffffff', y: 0, opacity: 1, stagger: 0.16, duration: 0.4 }, 0.15);
      } else if (i === 3) {
        const protoNodes = chapter.querySelectorAll('.protocol-node, .protocol-pair > div');
        if (protoNodes.length) readTl.fromTo(protoNodes, { borderColor: '#444', y: 10 }, { borderColor: '#dddddd', y: 0, stagger: 0.16, duration: 0.4 }, 0.1);
      } else if (i === 4) {
        const keys = chapter.querySelectorAll('.piano-keys button');
        if (keys.length) readTl.fromTo(keys, { y: 12 }, { y: 0, stagger: 0.05, duration: 0.4 }, 0.1);
      } else if (i === 6) {
        const repos = chapter.querySelectorAll('.repo-list a');
        if (repos.length) readTl.fromTo(repos, { x: -16 }, { x: 0, stagger: 0.14, duration: 0.45 }, 0);
      } else if (i === 7) {
        const skillCols = chapter.querySelectorAll('.skills-panel dl > div');
        if (skillCols.length) readTl.fromTo(skillCols, { y: 16, opacity: 0.6 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.45 }, 0.1);
      }

      // Outgoing: masked heading exit, copy retreat, evidence contraction
      if (i === 0) {
        if (workPanel) outTl.fromTo(workPanel,
          { y: 0, clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 },
          { y: -64, clipPath: 'inset(0% 0% 100% 0%)', opacity: 0, duration: 0.9 }, 0);
      } else if (i < 8) {
        if (lines.length) outTl.fromTo(lines, { yPercent: 0 }, { yPercent: -118, stagger: 0.08, duration: 0.6 }, 0);
        if (copyKids.length) outTl.fromTo(copyKids, { y: 0, opacity: 1 }, { y: -26, opacity: 0, stagger: 0.04, duration: 0.6 }, 0.08);
        if (evidence) outTl.fromTo(evidence,
          { x: 0, y: 0, clipPath: 'inset(0% 0% 0% 0% round 0px)', opacity: 1 },
          { x: 42 * dir, y: -30, clipPath: 'inset(12% 10% 12% 10% round 16px)', opacity: 0, duration: 0.85 }, 0.1);
      }

      // Incoming: kinetic masked heading lines + staggered copy
      if (i >= 1) {
        if (lines.length) inTl.fromTo(lines, { yPercent: 118 }, { yPercent: 0, stagger: 0.1, duration: 0.62 }, 0);
        if (copyKids.length) inTl.fromTo(copyKids, { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.55 }, 0.18);
      }

      readingTimelines.push(readTl);
      outgoingTimelines.push(outTl);
      incomingTimelines.push(inTl);
    });
  });

  function resetTitle() {
    decode?.kill();
    const title = root.querySelector<HTMLElement>('[data-e2ee-title]');
    if (title) { title.textContent = 'FB-Messenger-E2EE'; title.style.removeProperty('height'); }
    return title;
  }

  function scrambleHudLabel(index: number) {
    hudScramble?.kill();
    const hudLabel = root.querySelector<HTMLElement>('[data-hud-label]');
    if (!hudLabel) return;
    const target = `${String(index + 1).padStart(2, '0')} / 09 - ${LABELS[index]}`;
    if (!media.matches || index === 0) { hudLabel.textContent = target; return; }
    ctx.add(() => {
      hudScramble = gsap.to(hudLabel, {
        duration: 0.34,
        scrambleText: { text: target, chars: '0123456789/-ABCDEF', revealDelay: 0.08 },
        onComplete: () => { hudLabel.textContent = target; },
      });
    });
  }

  function headerHeight() {
    return document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 88;
  }

  function measure() {
    const hh = headerHeight();
    stops = chapters.map((e, i) => i === 0 ? 0 : Math.max(0, e.getBoundingClientRect().top + scrollY - hh));
  }

  function spanOf(index: number) {
    const next = stops[index + 1];
    if (next !== undefined) return Math.max(next - stops[index]!, 1);
    return Math.max(chapters[index]?.offsetHeight ?? innerHeight, 1);
  }

  // progress(0) is a no-op when the playhead already sits at 0, which left
  // the outgoing from-state (work panel opacity 1) painted over the hero.
  // seek() forces a render at the exact timeline time.
  const seekTl = (tl: gsap.core.Timeline, p: number) => tl.render(tl.duration() * p, false, true);

  function syncDomTimelines(index: number, t: number) {
    if (!media.matches) {
      outgoingTimelines.forEach(tl => seekTl(tl, 0));
      incomingTimelines.forEach(tl => seekTl(tl, 1));
      readingTimelines.forEach(tl => seekTl(tl, 1));
      return;
    }
    for (let k = 0; k < chapters.length; k++) {
      // Reading and outgoing timelines target the same properties (work
      // panel, evidence). Whichever phase is active must render last, or
      // the outgoing from-state (opacity 1) resurrects the empty work
      // panel over the hero at t=0.
      const reading = () => seekTl(readingTimelines[k]!, k === index ? clamp01((t - 0.14) / 0.28) : k < index ? 1 : 0);
      const outgoing = () => seekTl(outgoingTimelines[k]!, k === index ? clamp01((t - 0.52) / 0.16) : k < index ? 1 : 0);
      if (k < index || (k === index && t >= 0.52)) { reading(); outgoing(); }
      else { outgoing(); reading(); }

      if (k >= 1) {
        if (k < index) seekTl(incomingTimelines[k]!, 1);
        else if (k === index) seekTl(incomingTimelines[k]!, 0.75 + 0.25 * clamp01(t / 0.14));
        else if (k === index + 1) seekTl(incomingTimelines[k]!, 0.75 * clamp01((t - 0.66) / 0.34));
        else seekTl(incomingTimelines[k]!, 0);
      }
    }
  }

  function syncStageFrame(index: number, morphP: number, t: number) {
    // PRIOR-style frame contraction + camera push during the particle bridge,
    // continuous at chapter boundaries because it is a function of morphP.
    const bridge = Math.sin(Math.PI * clamp01(morphP));
    const settle = 1 - clamp01(t / 0.3);
    const insetY = (bridge * 9).toFixed(2);
    const insetX = (bridge * 6).toFixed(2);
    const scale = 1 + bridge * 0.1 + settle * 0.04;
    const dir = index % 2 === 0 ? 1 : -1;
    const stageEl = canvas.parentElement;
    if (!stageEl) return;
    stageEl.style.setProperty('--stage-clip', `inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round ${Math.round(bridge * 18)}px)`);
    stageEl.style.setProperty('--stage-scale', scale.toFixed(4));
    stageEl.style.setProperty('--stage-x', `${(bridge * 26 * dir).toFixed(1)}px`);
    stageEl.style.setProperty('--bridge', bridge.toFixed(4));
  }

  function seek(index: number, p: number, local?: number) {
    index = Math.max(0, Math.min(8, index));
    p = clamp01(p);
    const t = local === undefined ? (index === 8 ? 0.46 : MORPH_START + p * (1 - MORPH_START)) : clamp01(local);
    if (local === undefined) stage?.renderAt(index, p);
    else stage?.renderChapter(index, t);
    syncDomTimelines(index, t);
    syncStageFrame(index, index === 8 ? 0 : p, t);
    currentIndex = index; currentLocal = t;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    update(index, p, t, Math.max(0, Math.min(1, scrollY / maxScroll)));
    root.dataset.chapter = String(index);
    root.dataset.chapterProgress = p.toFixed(5);
    root.dataset.chapterLocal = t.toFixed(5);
    root.dataset.filmPhase = t < 0.14 ? 'incoming' : t < 0.52 ? 'reading' : t < 0.68 ? 'outgoing' : 'bridge';
    if (index !== last) {
      const title = resetTitle();
      if (title && index === 3 && media.matches) {
        title.style.height = `${title.getBoundingClientRect().height}px`;
        ctx.add(() => {
          decode = gsap.to(title, {
            duration: 0.55,
            scrambleText: { text: 'FB-Messenger-E2EE', chars: '§¶•†‡ÆØÅ' },
            onComplete: () => { title.textContent = 'FB-Messenger-E2EE'; title.style.removeProperty('height'); },
          });
        });
      }
      scrambleHudLabel(index);
      last = index;
    }
  }

  function sync() {
    raf = 0;
    if (disposed || replaying) return;
    let i = 0;
    while (i < 8 && scrollY >= stops[i + 1]! - 1) i++;
    const local = clamp01((scrollY - stops[i]!) / spanOf(i));
    seek(i, i === 8 ? 0 : clamp01((local - MORPH_START) / (1 - MORPH_START)), local);
  }

  const queue = () => { if (!raf) raf = requestAnimationFrame(sync); };
  const cancelReplay = () => {
    if (replaying) { replaying = false; replayTween?.kill(); cleanupReturn?.(); cleanupReturn = undefined; queue(); }
    if (scrollTween) { scrollTween.kill(); scrollTween = undefined; }
  };

  function scrollToTarget(targetY: number, focusEl?: HTMLElement | null) {
    cancelReplay();
    const clamped = Math.max(0, Math.min(targetY, document.documentElement.scrollHeight - innerHeight));
    if (reduced.matches || !media.matches) {
      window.scrollTo({ top: clamped, behavior: 'instant' });
      sync();
      focusEl?.focus({ preventScroll: true });
      return;
    }
    const scroller = { y: scrollY };
    const distance = Math.abs(clamped - scrollY);
    ctx.add(() => {
      scrollTween = gsap.to(scroller, {
        y: clamped,
        duration: Math.min(2.8, 0.7 + distance / 9000),
        ease: 'power2.inOut',
        // Scroll event queues the clock sync on rAF; syncing here too
        // double-renders particles + DOM timelines and makes long jumps stutter.
        onUpdate: () => { window.scrollTo({ top: scroller.y, behavior: 'instant' }); },
        onComplete: () => { scrollTween = undefined; sync(); focusEl?.focus({ preventScroll: true }); },
      });
    });
  }

  // Cinematic jump for non-adjacent chapters: current text rises and
  // fades, particles dissolve and reform as the target model, then the
  // target text drops in from above. Scroll teleports mid-morph while
  // the fixed stage frame is identical, so the swap is invisible.
  function morphJump(target: number, local: number, hash: string, focusEl?: HTMLElement | null) {
    measure();
    const targetY = target === 0 ? spanOf(0) * local : stops[target]! + spanOf(target) * local;
    if (!stage || !media.matches || reduced.matches) {
      window.scrollTo({ top: targetY, behavior: 'instant' });
      sync();
      history.replaceState(null, '', hash);
      focusEl?.focus({ preventScroll: true });
      return;
    }
    cancelReplay();
    const from = currentIndex;
    const fromLocal = currentLocal;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const globalStart = Math.max(0, Math.min(1, scrollY / maxScroll));
    const globalTarget = Math.max(0, Math.min(1, targetY / maxScroll));
    const currentFrame = chapters[from]?.querySelector<HTMLElement>('.chapter-frame');
    const targetFrame = chapters[target]?.querySelector<HTMLElement>('.chapter-frame');
    replaying = true;
    stage.beginReplay();
    let switched = false;
    cleanupReturn = () => {
      if (currentFrame) gsap.set(currentFrame, { clearProps: 'transform,opacity' });
      if (targetFrame) gsap.set(targetFrame, { clearProps: 'transform,opacity' });
    };
    const clock = { p: 0 };
    ctx.add(() => {
      if (currentFrame) gsap.to(currentFrame, { y: -110, opacity: 0, duration: 0.75, ease: 'power2.in' });
      replayTween = gsap.to(clock, {
        p: 1,
        duration: 2.3,
        ease: 'power2.inOut',
        onUpdate: () => {
          stage?.replay(clock.p, from, target, local);
          syncStageFrame(switched ? target : from, clock.p, switched ? local : fromLocal);
          if (!switched && clock.p >= 0.55) {
            switched = true;
            window.scrollTo({ top: targetY, behavior: 'instant' });
            currentIndex = target; currentLocal = local;
            root.dataset.chapter = String(target);
            root.dataset.chapterLocal = local.toFixed(5);
            root.dataset.filmPhase = local < 0.14 ? 'incoming' : 'reading';
            syncDomTimelines(target, local);
            if (targetFrame) {
              gsap.set(targetFrame, { y: -90, opacity: 0 });
              gsap.to(targetFrame, { y: 0, opacity: 1, duration: 1.05, ease: 'power3.out' });
            }
          }
          update(switched ? target : from, clock.p, switched ? local : fromLocal,
            globalStart + (globalTarget - globalStart) * clock.p);
        },
        onComplete: () => {
          replaying = false;
          cleanupReturn?.();
          cleanupReturn = undefined;
          history.replaceState(null, '', hash);
          if (!switched) window.scrollTo({ top: targetY, behavior: 'instant' });
          if (target === 0 && local === 0) idlePhase = 0;
          sync();
          focusEl?.focus({ preventScroll: true });
        },
      });
    });
  }

  function jumpToChapter(idx: number) {
    measure();
    const safe = Math.max(0, Math.min(8, idx));
    const ch = chapters[safe];
    const local = safe === 0 ? 0 : 0.46;
    const hash = safe === 0 ? '#top' : `#${ch?.id || 'top'}`;
    const focusEl = ch?.querySelector<HTMLElement>('h1, h2') ?? null;
    if (Math.abs(safe - currentIndex) > 1) { morphJump(safe, local, hash, focusEl); return; }
    const target = safe === 0 ? 0 : stops[safe]! + spanOf(safe) * 0.46;
    history.replaceState(null, '', hash);
    scrollToTarget(target, focusEl);
  }

  function jumpToWork() {
    measure();
    const focusEl = workPanel?.querySelector<HTMLElement>('h2') ?? null;
    if (currentIndex > 1) { morphJump(0, 0.46, '#work', focusEl); return; }
    history.replaceState(null, '', '#work');
    scrollToTarget(spanOf(0) * 0.46, focusEl);
  }

  function returnToHero() {
    if (currentIndex === 0 && currentLocal < 0.14) { scrollToTarget(0, document.getElementById('hero-name')); return; }
    morphJump(0, 0, '#top', document.getElementById('hero-name'));
  }

  // Mobile demo reveal: tap the chapter frame to toggle the demo panel.
  document.addEventListener('click', e => {
    if (innerWidth > 700) return;
    const target = e.target as Element;
    if (target.closest('a,button,input,summary,.demo-reveal')) return;
    target.closest('.chapter-frame')?.classList.toggle('demo-open');
  }, { signal: abort.signal });

  root.querySelector('[data-replay]')?.addEventListener('click', e => {
    e.preventDefault();
    returnToHero();
  }, { signal: abort.signal });

  // View-projects / explore anchors go to the work beat, not a raw anchor jump.
  document.querySelectorAll<HTMLAnchorElement>('a[href="#top"]').forEach(a => {
    a.addEventListener('click', e => { e.preventDefault(); returnToHero(); }, { signal: abort.signal });
  });
  document.querySelectorAll<HTMLAnchorElement>('a[href="#work"]').forEach(a => {
    a.addEventListener('click', e => { e.preventDefault(); jumpToWork(); }, { signal: abort.signal });
  });
  document.querySelectorAll<HTMLAnchorElement>('a[href="#experience"]').forEach(a => {
    a.addEventListener('click', e => { e.preventDefault(); jumpToChapter(1); }, { signal: abort.signal });
  });
  document.querySelectorAll<HTMLAnchorElement>('a[href="#contact"]').forEach(a => {
    a.addEventListener('click', e => { e.preventDefault(); jumpToChapter(8); }, { signal: abort.signal });
  });

  window.addEventListener('wheel', cancelReplay, { passive: true, signal: abort.signal });
  window.addEventListener('touchstart', cancelReplay, { passive: true, signal: abort.signal });
  window.addEventListener('keydown', e => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) cancelReplay();
  }, { signal: abort.signal });

  const runPreloader = createPreloader({
    root, media, signal: abort.signal,
    isStageReady: () => stageReady,
    isDisposed: () => disposed,
    ctx,
  });

  // Hero idle: evalHero is an exact 360-degree loop over tNorm 0..1, so
  // advancing phase continuously rotates the ribbons forever until scroll
  // takes over (local >= 0.14 hands control back to the film clock).
  function idleTick(now: number) {
    idleRaf = requestAnimationFrame(idleTick);
    if (!stage || !media.matches || document.hidden || replaying) { lastIdle = now; return; }
    const dt = Math.min(50, now - (lastIdle || now));
    lastIdle = now;
    if (currentIndex === 0 && currentLocal < 0.14) {
      if (fastSpin < 1) {
        const step = dt / 1300;
        fastSpin += step;
        idlePhase = (idlePhase + step) % 1;
      } else {
        idlePhase = (idlePhase + dt / 10000) % 1;
      }
      stage.renderScene(0, idlePhase);
    }
  }

  async function setup() {
    const run = ++generation;
    cancelReplay();
    resetTitle();
    stage?.dispose();
    stage = undefined;
    stageReady = false;
    trigger?.kill();
    trigger = undefined;
    root.dataset.webgl = 'poster';
    root.dataset.motionMode = media.matches ? 'film' : 'static';
    measure();
    queue();
    runPreloader();
    if (!media.matches) return;
    try {
      const { createParticleStage } = await import('~/lib/particles/stage');
      if (disposed || run !== generation || !media.matches) return;
      const loaded = await createParticleStage(canvas, abort.signal, () => {
        root.dataset.webgl = 'lost';
        stage?.dispose();
        stage = undefined;
        stageReady = false;
      });
      if (disposed || run !== generation || !media.matches) { loaded.dispose(); return; }
      stage = loaded;
      stageReady = true;
      root.dataset.webgl = 'ready';
      trigger = ScrollTrigger.create({
        id: 'cinematic-chapter-clock',
        trigger: root,
        start: 0,
        end: () => ScrollTrigger.maxScroll(window),
        onUpdate: queue,
        onRefresh: () => { measure(); queue(); },
      });
      measure();
      sync();
      cancelAnimationFrame(idleRaf);
      idleRaf = requestAnimationFrame(idleTick);
    } catch (e) {
      if (!abort.signal.aborted) {
        root.dataset.webgl = 'fallback';
        console.warn('ASCII stage uses posters:', e);
      }
    }
  }

  window.addEventListener('cinematic-retry', setup, { signal: abort.signal });
  window.addEventListener('scroll', queue, { passive: true, signal: abort.signal });
  window.addEventListener('resize', () => { resetTitle(); measure(); queue(); }, { signal: abort.signal });
  media.addEventListener('change', setup, { signal: abort.signal });
  const resize = new ResizeObserver(() => { measure(); queue(); });
  resize.observe(root);
  document.fonts.ready.then(() => { if (!disposed) { resetTitle(); measure(); ScrollTrigger.refresh(); queue(); } });

  window.cinematicAudit = {
    seek,
    scene: (i, t) => stage?.renderScene(i, t),
    state: () => stage?.audit() ?? { fallback: true },
    lose: () => stage?.lose(),
    milestones: () => stops,
  };
  root.dataset.motion = 'ready';
  setup();

  return {
    jumpToChapter,
    jumpToWork,
    returnToTop: returnToHero,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(idleRaf);
      replayTween?.kill();
      scrollTween?.kill();
      hudScramble?.kill();
      abort.abort();
      cancelAnimationFrame(raf);
      resize.disconnect();
      decode?.kill();
      trigger?.kill();
      stage?.dispose();
      ctx.revert();
      delete window.cinematicAudit;
      delete root.dataset.webgl;
      delete root.dataset.motionMode;
    },
  };
}
