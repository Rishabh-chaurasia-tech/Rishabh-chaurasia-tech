// Shared animation system. Every animated element is `class="p dN"` (or `pop dN`):
//  - `p` fades in with chunky steps, holds, clears, repeats (opacity)
//  - `pop` additionally scales from the centre (used for tiles)
//  - `dN` is a delay bucket: N * bucketStep seconds (creates the build/clear wave)
// All elements share one period, so the loop stays in sync forever.
export function animCss(cfg) {
  const T = cfg.animation.cycleSeconds;
  const step = cfg.animation.bucketStepSeconds;
  let delays = '';
  for (let i = 0; i <= 40; i++) delays += `.d${i}{animation-delay:${r(i * step)}s}`;
  return `
@keyframes cyc{0%{opacity:0}4%{opacity:1}84%{opacity:1}92%,100%{opacity:0}}
@keyframes pop{0%{opacity:0;transform:scale(.4)}4%,84%{opacity:1;transform:scale(1)}92%,100%{opacity:0;transform:scale(.4)}}
@keyframes grow{0%{transform:scaleY(0)}8%,84%{transform:scaleY(1)}92%,100%{transform:scaleY(0)}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
.p,.pop,.grow{animation-duration:${T}s;animation-iteration-count:infinite;animation-fill-mode:backwards;animation-timing-function:steps(3,end)}
.p{animation-name:cyc}
.pop{animation-name:pop;transform-box:fill-box;transform-origin:center}
.grow{animation-name:grow;transform-box:fill-box;transform-origin:top;animation-timing-function:steps(8,end)}
.cur{animation:blink 1.1s steps(1,end) infinite}
${delays}
@media (prefers-reduced-motion:reduce){.p,.pop,.grow,.cur{animation:none!important;opacity:1!important;transform:none!important}}`.trim();
}
const r = (n) => Math.round(n * 1000) / 1000;
