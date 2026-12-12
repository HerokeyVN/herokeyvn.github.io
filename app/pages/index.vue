<script setup lang="ts">
import { profile, experience, projects, projectNotes, otherWork, skills } from '~/data/portfolio';
import { IDS } from '~/data/chapters';
const root = ref<HTMLElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const chapter = ref(0);
const morph = ref(0);
const local = ref(0);
const global = ref(0);
const copied = ref('');
const selected = ref(false);
let cleanup = () => {};
let jumpHandler: ((idx: number) => void) | undefined;
let workHandler: (() => void) | undefined;
let topHandler: (() => void) | undefined;
let copyTimer: ReturnType<typeof setTimeout> | undefined;
const labels = ['Introduction', 'Experience', 'Sky Sheet Store', 'FB-Messenger-E2EE', 'Sky Auto Piano', 'SkyCheckScam', 'Messaging', 'Sky tooling', 'Contact'];
const ordered = ['sky-sheet-store', 'fb-messenger-e2ee', 'sky-auto-piano'].map(slug => projects.find(p => p.slug === slug)!);
const globalPercent = computed(() => Math.min(100, Math.round(global.value * 100)));
// The contact track is shorter, so its local progress never reaches 1;
// normalize the last tick so it fills completely at the page end.
const tickLocal = computed(() => chapter.value === 8 ? Math.min(1, local.value / 0.58) : local.value);
function retryArtwork() { window.dispatchEvent(new Event('cinematic-retry')); }
function jumpToChapter(idx: number) { jumpHandler?.(idx); }
function jumpToWork() { workHandler?.(); }
function returnToTop() { topHandler?.(); }
async function copyEmail() {
  try { await navigator.clipboard.writeText(profile.email); copied.value = 'Email copied'; }
  catch { copied.value = 'Copy unavailable - use the email link'; }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => copied.value = '', 4000);
}
onMounted(async () => {
  if (!root.value || !canvas.value) return;
  const { mountChapterClock } = await import('~/scripts/chapter-clock');
  if (!root.value || !canvas.value) return;
  const api = mountChapterClock(root.value, canvas.value, (i, p, t, g) => { chapter.value = i; morph.value = p; local.value = t; global.value = g; });
  cleanup = api.dispose;
  jumpHandler = api.jumpToChapter;
  workHandler = api.jumpToWork;
  topHandler = api.returnToTop;
});
onBeforeUnmount(() => { cleanup(); clearTimeout(copyTimer); });
</script>
<template>
  <main ref="root" id="main-content" tabindex="-1" data-page="home" class="cinematic-home">
    <noscript><style>.film-preloader{display:none!important}</style></noscript>
    <div class="film-preloader is-active" data-preloader aria-hidden="true">
      <div class="preloader-inner">
        <p class="preloader-brand">HerokeyVN</p>
        <p class="preloader-count"><span data-preloader-pct>00</span><small>%</small></p>
        <div class="preloader-bar"><i data-preloader-bar /></div>
        <p class="preloader-hint">Backend Developer - click or press Esc to skip</p>
      </div>
    </div>
    <div class="particle-stage" aria-hidden="true">
      <img :src="`/media/cinematic/posters/${IDS[chapter]}.png`" alt="" width="1920" height="1080">
      <canvas ref="canvas" />
      <div class="stage-frame">
        <span class="stage-corner tl" /><span class="stage-corner tr" />
        <span class="stage-corner bl" /><span class="stage-corner br" />
      </div>
    </div>
    <section id="top" class="coupled-hero cinematic-chapter" data-chapter="01_hero" aria-labelledby="hero-name">
      <div class="chapter-pin">
        <div class="chapter-frame hero-frame">
          <p class="hero-identity eyebrow">HerokeyVN</p>
          <h1 id="hero-name" tabindex="-1" aria-label="HerokeyVN - Backend Developer" class="hero-type type-back"><span>Backend</span><span>Developer.</span></h1>
          <div class="hero-type type-front" aria-hidden="true"><span>Backend</span><span>Developer.</span></div>
          <div class="hero-bottom">
            <p class="lede">I build identity systems, messaging tools, and community products.</p>
            <div class="actions">
              <InspectorLink href="#work">View projects</InspectorLink>
              <a class="quiet-link" href="mailto:herokey2018@gmail.com">Get in touch ↗</a>
              <button class="auto-scroll" type="button" aria-label="Auto scroll. Move your mouse to stop."><span class="auto-tri" aria-hidden="true"></span><span class="auto-label">Auto scroll</span></button>
            </div>
          </div>
          <div id="work" class="work-panel stage-layer" aria-labelledby="work-index-title">
            <div class="section-head">
              <h2 id="work-index-title">Selected work.</h2>
              <p class="meta">Independent products<br>and engineering</p>
            </div>
            <a v-for="(project, i) in ordered" :key="project.slug" :href="`#${project.slug}`" class="index-link" @click.prevent="jumpToChapter(i + 2)">
              <span class="index-name">{{ project.name }}</span>
              <span class="index-cat">{{ project.category }}</span>
              <span aria-hidden="true">↘</span>
            </a>
            <a href="#experience" class="index-link index-link--alt" @click.prevent="jumpToChapter(1)">
              <span class="index-name">FIDT - Identity &amp; Admin APIs</span>
              <span class="index-cat">Professional experience</span>
              <span aria-hidden="true">↘</span>
            </a>
          </div>
        </div>
      </div>
    </section>
    <section id="experience" data-chapter="02_fidt_auth" class="cinematic-chapter" aria-labelledby="experience-title">
      <div class="chapter-pin"><div class="chapter-frame">
        <div class="chapter-copy">
          <p class="eyebrow">Experience</p>
          <h2 id="experience-title" data-heading><span class="h-line"><span class="h-line-inner">Identity.</span></span><span class="h-line"><span class="h-line-inner">Integration.</span></span></h2>
          <h3>FIDT</h3>
          <p>{{ experience.role }}</p>
          <p class="meta">{{ experience.duration }}</p>
          <ul><li v-for="item in experience.responsibilities" :key="item">{{ item }}</li></ul>
          <details class="career-details"><summary>Career progression</summary><div class="timeline-panel"><p v-for="item in experience.progression" :key="item">{{ item }}</p></div></details>
        </div>
        <div class="chapter-window" aria-hidden="true"><img src="/media/cinematic/posters/02_fidt_auth.png" alt="" width="1920" height="1080"></div>
        <div class="identity-flow stage-layer demo-reveal">
          <p class="eyebrow">Identity integration · conceptual boundaries</p>
          <svg viewBox="0 0 1000 50" preserveAspectRatio="none" aria-hidden="true"><path d="M20 25 H980" stroke="#333" fill="none" /><path data-identity-trace d="M20 25 H980" stroke="white" fill="none" /></svg>
          <ol>
            <li><b>Application backend</b><p>Checks end-user permissions.</p></li>
            <li><b>JWT</b><p>Application credentials obtain a JWT.</p><code>{ admin_access: true }</code></li>
            <li><b>Admin API</b><p>Checks application / service permissions.</p></li>
          </ol>
        </div>
      </div></div>
    </section>
    <section v-for="(project, i) in ordered" :id="project.slug" :key="project.slug" :data-chapter="IDS[i + 2]" class="cinematic-chapter project-chapter" :aria-labelledby="`title-${project.slug}`">
      <div class="chapter-pin"><div class="chapter-frame">
        <div class="chapter-copy project-copy">
          <p class="eyebrow">Selected work</p>
          <h2 :id="`title-${project.slug}`" :aria-label="project.name" data-heading><span class="h-line"><span class="h-line-inner"><span v-if="i === 1" data-e2ee-title>FB-Messenger-E2EE</span><template v-else>{{ project.name }}</template></span></span></h2>
          <p>{{ projectNotes[project.slug as keyof typeof projectNotes].summary }}</p>
          <p class="meta">{{ project.technologies.join(' / ') }}</p>
          <div class="actions">
            <InspectorLink :href="`/work/${project.slug}`" internal :data-case-link="project.slug">Explore project</InspectorLink>
            <a class="quiet-link" :href="project.href">{{ project.linkLabel }} ↗</a>
          </div>
        </div>
        <div class="chapter-window" aria-hidden="true"><img :src="`/media/cinematic/posters/${IDS[i + 2]}.png`" alt="" width="1920" height="1080"></div>
        <div class="project-evidence stage-layer demo-reveal">
          <ProjectVisual :slug="project.slug" />
          <ProjectWidgets v-if="i > 0" :kind="i === 1 ? 'e2ee' : 'piano'" />
          <div v-else class="media-controls">
            <button type="button" :aria-pressed="selected" @click="selected = !selected">{{ selected ? 'Fit full screenshot' : 'Inspect screenshot' }}</button>
            <p class="small">Actual website / browse view</p>
          </div>
          <div v-if="i === 0 && selected" class="screenshot-inspect"><img src="/media/sky-sheet-store.jpg" alt="Expanded Sky Sheet Store browse view" width="1440" height="1000"></div>
        </div>
      </div></div>
    </section>
    <section id="skycheckscam" data-chapter="06_skycheckscam" class="cinematic-chapter" aria-labelledby="scam-title">
      <div class="chapter-pin"><div class="chapter-frame">
        <div class="chapter-copy">
          <p class="eyebrow">Other work</p>
          <h2 id="scam-title" data-heading><span class="h-line"><span class="h-line-inner">Compare.</span></span><span class="h-line"><span class="h-line-inner">With context.</span></span></h2>
          <h3>SkyCheckScam</h3>
          <p>A community project for checking reports.</p>
          <a class="quiet-link" href="https://skycheckscam.com/">Visit SkyCheckScam ↗</a>
        </div>
        <div class="chapter-window" aria-hidden="true"><img src="/media/cinematic/posters/06_skycheckscam.png" alt="" width="1920" height="1080"></div>
        <div class="stage-layer chapter-wide demo-reveal"><ProjectWidgets kind="compare" /></div>
      </div></div>
    </section>
    <section id="messaging" data-chapter="07_bots" class="cinematic-chapter" aria-labelledby="bots-title">
      <div class="chapter-pin"><div class="chapter-frame">
        <div class="chapter-copy">
          <p class="eyebrow">Messaging</p>
          <h2 id="bots-title" data-heading><span class="h-line"><span class="h-line-inner">Messages</span></span><span class="h-line"><span class="h-line-inner">into actions.</span></span></h2>
          <p>Exploring messaging tools and bot applications.</p>
          <div class="repo-list"><a v-for="item in otherWork[0]!.items" :key="item.name" :href="item.href">{{ item.name }} ↗<small>{{ item.note }}</small></a></div>
        </div>
        <div class="chapter-window" aria-hidden="true"><img src="/media/cinematic/posters/07_bots.png" alt="" width="1920" height="1080"></div>
        <div class="stage-layer chapter-wide demo-reveal"><ProjectWidgets kind="bots" /></div>
      </div></div>
    </section>
    <section id="tools" data-chapter="08_tools" class="cinematic-chapter" aria-labelledby="tools-title">
      <div class="chapter-pin"><div class="chapter-frame">
        <div class="chapter-copy">
          <p class="eyebrow">Sky tooling</p>
          <h2 id="tools-title" data-heading><span class="h-line"><span class="h-line-inner">Tools for</span></span><span class="h-line"><span class="h-line-inner">the community.</span></span></h2>
          <div class="repo-list"><a v-for="item in otherWork[1]!.items" :key="item.name" :href="item.href">{{ item.name }} ↗<small>{{ item.note }}</small></a></div>
          <p class="meta">TypeScript / JavaScript / Node.js / Nuxt / PostgreSQL</p>
        </div>
        <div class="chapter-window" aria-hidden="true"><img src="/media/cinematic/posters/08_tools.png" alt="" width="1920" height="1080"></div>
        <div class="skills-panel stage-layer chapter-wide demo-reveal">
          <p class="eyebrow">About / Working toolkit</p>
          <p>{{ profile.description }}</p>
          <dl><div v-for="group in skills" :key="group.label"><dt>{{ group.label }}</dt><dd>{{ group.items.join(' / ') }}</dd></div></dl>
        </div>
      </div></div>
    </section>
    <section id="contact" data-chapter="09_outro_shield" class="cinematic-chapter contact-chapter" aria-labelledby="contact-title">
      <div class="chapter-pin"><div class="chapter-frame">
        <div class="chapter-copy">
          <p class="eyebrow">Contact</p>
          <h2 id="contact-title" data-heading><span class="h-line"><span class="h-line-inner">Let’s build</span></span><span class="h-line"><span class="h-line-inner">something useful.</span></span></h2>
          <p>{{ profile.location }}</p>
          <InspectorLink :href="`mailto:${profile.email}`" kicker="MAIL">{{ profile.email }}</InspectorLink>
          <div class="actions">
            <button type="button" class="quiet-link" @click="copyEmail">Copy email</button>
            <a class="quiet-link" :href="profile.github">GitHub ↗</a>
            <a class="quiet-link" href="#top" data-replay>Replay / back to top ↑</a>
          </div>
          <p role="status" class="small copy-status">{{ copied }}</p>
        </div>
      </div></div>
    </section>
    <button type="button" class="artwork-retry" @click="retryArtwork">Retry artwork</button>
    <nav class="chapter-hud" aria-label="Chapter progress navigation">
      <span class="hud-label" data-hud-label>{{ String(chapter + 1).padStart(2, '0') }} / 09 - {{ labels[chapter] }}</span>
      <span class="hud-ticks">
        <button v-for="(label, idx) in labels" :key="`hud-${IDS[idx]}`" type="button" class="hud-tick" :class="{ active: chapter === idx, passed: chapter > idx }" :aria-label="`Jump to ${label}`" :aria-current="chapter === idx ? 'step' : undefined" @click="jumpToChapter(idx)"><i :style="chapter === idx ? { transform: `scaleX(${Math.max(.06, tickLocal)})` } : undefined" /></button>
      </span>
      <span class="hud-right">
        <span class="hud-count" aria-hidden="true">{{ String(globalPercent).padStart(2, '0') }}<small>%</small></span>
        <span class="hud-track" aria-hidden="true"><i :style="{ transform: `scaleX(${global})` }" /></span>
        <button type="button" class="hud-explore" @click="jumpToWork">Explore the work</button>
        <button type="button" class="hud-top" @click="returnToTop">Top ↑</button>
      </span>
    </nav>
  </main>
</template>
