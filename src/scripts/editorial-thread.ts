import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { threadArt, type ThreadArt } from "../data/editorial-thread";

type Stop = { scroll: number; distance: number; name: string };

/** One open path and one scroll clock. Local artwork is placed in document
 * coordinates without distortion. No vector-effect/pathLength: dash and
 * geometry both use CSS pixel units. Geometry is measured only on refresh. */
export function mountEditorialThread() {
  const root = document.querySelector<HTMLElement>(".portfolio");
  const svg = document.querySelector<SVGSVGElement>("[data-narrative-thread]");
  const path = svg?.querySelector<SVGPathElement>("[data-thread-path]");
  if (!root || !svg || !path) return () => {};
  gsap.registerPlugin(ScrollTrigger);
  let disposed = false;
  let frame = 0;
  let trigger: ScrollTrigger | undefined;
  let stops: Stop[] = [];
  let length = 0;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");

  function render() {
    if (!path || !stops.length) return;
    let distance = length;
    if (!reduce.matches) {
      const y = window.scrollY;
      const i = stops.findIndex((stop, index) => index > 0 && stop.scroll >= y);
      if (y <= stops[0]!.scroll) distance = stops[0]!.distance;
      else if (i > 0) {
        const a = stops[i - 1]!,
          b = stops[i]!;
        distance =
          a.distance +
          (b.distance - a.distance) *
            Math.max(0, Math.min(1, (y - a.scroll) / (b.scroll - a.scroll)));
      }
    }
    // A full-path gap prevents the detached suffix found in Round 6.
    path.style.visibility = distance <= 0 ? "hidden" : "visible";
    path.style.strokeDasharray =
      distance >= length ? "none" : `${distance} ${length}`;
    path.style.strokeDashoffset = "0";
    path.dataset.drawnDistance = String(distance);
    path.dataset.totalLength = String(length);
  }

  function build() {
    if (disposed || !root || !svg || !path) return;
    const rootBox = root.getBoundingClientRect();
    const width = root.clientWidth;
    const height = root.scrollHeight;
    const offset = rootBox.top + window.scrollY;
    const placements = Array.from(
      root.querySelectorAll<HTMLElement>("[data-thread-art]"),
    ).map((slot) => {
      const rect = slot.getBoundingClientRect();
      return {
        name: slot.dataset.threadArt as ThreadArt,
        x: rect.left - rootBox.left,
        y: rect.top - rootBox.top,
        scale: rect.width / 200,
      };
    });
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(height));
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    let d = "";
    let previous: { x: number; y: number } | undefined;
    const milestones: Stop[] = [];
    const measure = () => {
      probe.setAttribute("d", d);
      return probe.getTotalLength();
    };
    placements.forEach((p, index) => {
      const art = threadArt[p.name];
      const point = (x: number, y: number): [number, number] => [
        p.x + x * p.scale,
        p.y + y * p.scale,
      ];
      const [sx, sy] = point(...art.start);
      if (!previous) d = `M${sx} ${sy}`;
      else {
        // Right-hand corridor is reserved by the layout. Vertical entry
        // and exit are joined through authored cubic gutter turns.
        const rail = Math.max(previous.x, sx) + Math.min(20, width * 0.025);
        const turn = Math.min(45, (sy - previous.y) / 4);
        const settle = previous.y + turn * 2;
        d += ` C${previous.x} ${previous.y + turn} ${rail} ${previous.y + turn} ${rail} ${settle}`;
        d += ` C${rail} ${settle + turn} ${rail} ${sy - turn * 3} ${rail} ${sy - turn * 2}`;
        d += ` C${rail} ${sy - turn} ${sx} ${sy - turn} ${sx} ${sy}`;
      }
      const startDistance = measure();
      // On a short mobile hero, the next heading can already be inside
      // the reading line. Reserve a real connector interval instead of
      // collapsing hundreds of path pixels into a one-scroll-pixel jump.
      const startScroll =
        index === 0
          ? 0
          : Math.max(
              offset + sy - innerHeight * 0.65,
              milestones.at(-1)!.scroll + 120,
            );
      milestones.push({
        scroll: startScroll,
        distance: index === 0 ? 0 : startDistance,
        name: `${p.name}-entry`,
      });
      art.curves.forEach((c) => {
        const coords: number[] = [];
        for (let k = 0; k < 6; k += 2) coords.push(...point(c[k]!, c[k + 1]!));
        d += ` C${coords.join(" ")}`;
      });
      const last = art.curves[art.curves.length - 1]!;
      const [x, y] = point(last[4], last[5]);
      previous = { x, y };
      const endDistance = measure();
      const endScroll =
        index === 0
          ? Math.max(160, offset + y - innerHeight * 0.42)
          : Math.max(offset + y - innerHeight * 0.45, startScroll + 140);
      if (index === 0) milestones[0]!.distance = endDistance * 0.4;
      milestones.push({
        scroll: endScroll,
        distance: endDistance,
        name: `${p.name}-complete`,
      });
    });
    path.setAttribute("d", d);
    length = path.getTotalLength();
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    stops = [];
    milestones.forEach((s, i) => {
      const previousScroll = stops.at(-1)?.scroll ?? -1;
      stops.push({
        ...s,
        scroll: Math.min(
          maxScroll - (milestones.length - i - 1),
          Math.max(previousScroll + 1, s.scroll),
        ),
      });
    });
    svg.dataset.threadStops = JSON.stringify(stops);
    svg.dataset.threadMode = reduce.matches ? "static" : "scroll";
    root.classList.add("thread-ready");
    render();
  }
  function scheduleBuild() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(build);
  }
  function setup() {
    if (disposed) return;
    build();
    trigger = ScrollTrigger.create({
      id: "editorial-thread",
      start: 0,
      end: "max",
      onUpdate: render,
      onRefresh: build,
    });
  }
  document.fonts.ready
    .then(setup)
    .catch(() => root.classList.remove("thread-ready"));
  window.addEventListener("resize", scheduleBuild);
  reduce.addEventListener("change", scheduleBuild);
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    trigger?.kill();
    window.removeEventListener("resize", scheduleBuild);
    reduce.removeEventListener("change", scheduleBuild);
    root.classList.remove("thread-ready");
    path.removeAttribute("style");
    path.setAttribute("d", "");
  };
}
