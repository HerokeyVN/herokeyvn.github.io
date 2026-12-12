<script setup lang="ts">
let dispose = () => {};
onMounted(() => {
  const query = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  const node = document.createElement('div');
  const ring = document.createElement('i');
  const label = document.createElement('span');
  node.className = 'precision-cursor';
  node.setAttribute('aria-hidden', 'true');
  node.hidden = true;
  ring.className = 'cursor-ring';
  node.append(ring, label);
  document.body.append(node);
  let frame = 0, x = 0, y = 0, ringX = 0, ringY = 0, active = false, action = '';
  const hide = () => {
    active = false;
    node.hidden = true;
    document.documentElement.classList.remove('cursor-live');
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const draw = () => {
    frame = 0;
    if (!active) return;
    ringX += (x - ringX) * 0.22;
    ringY += (y - ringY) * 0.22;
    node.style.transform = `translate3d(${x}px,${y}px,0)`;
    ring.style.transform = `translate3d(${ringX - x}px,${ringY - y}px,0)`;
    node.style.setProperty('--label-x', x > innerWidth - (action.length > 12 ? 330 : 135) ? (action.length > 12 ? '-318px' : '-122px') : '18px');
    node.style.setProperty('--label-y', y > innerHeight - 35 ? '-23px' : '14px');
    label.textContent = action || `X ${String(Math.floor(x + scrollX)).padStart(4, '0')} Y ${String(Math.floor(y + scrollY)).padStart(4, '0')}`;
    if (Math.abs(x - ringX) > 0.4 || Math.abs(y - ringY) > 0.4) queue();
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(draw); };
  document.addEventListener('pointermove', e => {
    const target = e.target instanceof Element ? e.target : null;
    if (!query.matches || e.pointerType !== 'mouse' || target?.closest('textarea,select,[contenteditable=true]')) { hide(); return; }
    x = e.clientX; y = e.clientY;
    if (!active) { ringX = x; ringY = y; }
    active = true;
    node.hidden = false;
    document.documentElement.classList.add('cursor-live');
    const interactive = target?.closest('a,button,summary,[role="button"],input[type="range"],.compare-board');
    const demo = !interactive && target?.closest('.demo-reveal');
    node.classList.toggle('is-interactive', !!interactive);
    node.classList.toggle('is-demo', !!demo);
    const tip = !!target?.closest('.auto-scroll');
    node.classList.toggle('is-tip', tip);
    action = tip ? 'MOVE YOUR MOUSE TO STOP AUTO SCROLL' : interactive
      ? (target?.closest('input[type="range"],.compare-board') ? 'DRAG' : target?.closest('a') ? 'OPEN ↗' : 'PRESS')
      : demo ? 'PREVIEW' : '';
    queue();
  }, options);
  document.addEventListener('pointerdown', () => node.classList.add('is-down'), options);
  document.addEventListener('pointerup', () => node.classList.remove('is-down'), options);
  document.documentElement.addEventListener('pointerleave', hide, options);
  window.addEventListener('blur', hide, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); }, options);
  document.addEventListener('keydown', e => { if (e.key === 'Tab' || e.key === 'Escape') hide(); }, { signal: controller.signal });
  window.addEventListener('scroll', queue, options);
  query.addEventListener('change', hide, { signal: controller.signal });
  dispose = () => { hide(); controller.abort(); node.remove(); };
});
onBeforeUnmount(() => dispose());
</script>
<template><span hidden /></template>
