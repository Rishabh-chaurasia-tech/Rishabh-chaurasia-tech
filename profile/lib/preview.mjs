import { esc } from './util.mjs';

/** Local preview page: GitHub-style profile layout with Auto / Dark / Light switching. Opens straight from disk. */
export function buildPreview(cfg, metas) {
  const u = cfg.user;
  const rows = {
    projects: cfg.projects.items.map((p) => p.repo ? `<a href="${esc(p.repo)}">${esc(p.name)}</a>` : `${esc(p.name)} (${esc(p.status || 'in development')})`),
    links: cfg.links.items.filter((l) => l.url).map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`),
  };
  const cards = metas.map((m) => `<img class="card" data-card="${m.id}" alt="${esc(m.title + '. ' + m.desc)}" width="846" height="${m.h}" src="cards/${m.id}-light.svg">` +
    (rows[m.id] && rows[m.id].length ? `<p class="rowlinks">${rows[m.id].join(' &nbsp;·&nbsp; ')}</p>` : '')).join('\n');
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(u.name)} · README preview</title>
<meta name="claude:search" content="Local preview of a GitHub profile README made of nine animated pixel-art SVG cards: header with a pixel portrait, about, tech stack, stats, languages, contribution streak, projects, links and footer. Switch between auto, dark and light themes and replay the animations. Dark burgundy and red styling in JetBrains Mono. Stats, languages and streak show clearly labelled sample data.">
<style>
:root{--bg:#fff;--fg:#1f2328;--mut:#59636e;--bd:#d1d9e0;--bar:#f6f8fa}
[data-theme=dark]{--bg:#0d1117;--fg:#f0f6fc;--mut:#9198a1;--bd:#3d444d;--bar:#151b23}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}
a{color:#0969da}[data-theme=dark] a{color:#4493f8}
.bar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:10px 24px;background:var(--bar);border-bottom:1px solid var(--bd)}
.bar b{margin-right:auto}.seg{display:inline-flex;border:1px solid var(--bd);border-radius:6px;overflow:hidden}
.seg button,.bar>button{font:inherit;color:var(--fg);background:transparent;border:0;padding:5px 12px;cursor:pointer}
.bar>button{border:1px solid var(--bd);border-radius:6px}.seg button[aria-pressed=true]{background:#e5171d;color:#fff}
.chip{font-size:12px;color:var(--mut)}
.wrap{display:flex;gap:24px;max-width:1280px;margin:24px auto;padding:0 24px}
aside{width:296px;flex:none}aside .av{width:296px;height:296px;border-radius:50%;border:1px solid var(--bd);object-fit:cover;object-position:50% 30%;display:block}
aside h1{font-size:24px;margin:16px 0 0}aside .login{font-size:20px;color:var(--mut);font-weight:300;margin:0 0 12px}
aside p{margin:6px 0}
main{flex:1;min-width:0;border:1px solid var(--bd);border-radius:6px;padding:16px;max-width:880px}
.path{font:12px ui-monospace,SFMono-Regular,Menlo,monospace;margin:0 0 12px}
.card{display:block;max-width:100%;height:auto;margin:0 auto 8px}
.rowlinks{text-align:center;font-size:12px;margin:0 0 10px;color:var(--mut)}
@media(max-width:900px){.wrap{flex-direction:column}aside{width:auto}aside .av{width:160px;height:160px}}
</style></head>
<body data-theme="light">
<div class="bar"><b>README preview · ${esc(u.login)}</b>
<span class="seg" role="group" aria-label="Theme"><button data-mode="auto" aria-pressed="true">Auto</button><button data-mode="dark" aria-pressed="false">Dark</button><button data-mode="light" aria-pressed="false">Light</button></span>
<button id="replay" type="button">Replay animations</button>
<span class="chip" id="motion"></span></div>
<div class="wrap">
<aside><img class="av" src="assets/avatar.jpg" alt="${esc(u.name)}"><h1>${esc(u.name)}</h1><p class="login">${esc(u.login)}</p><p>${esc(cfg.header.tagline)}</p><p>${esc(u.location)}</p></aside>
<main><p class="path">${esc(u.login)} / README.md</p>
${cards}
</main></div>
<script>
(function(){
  var mode='auto',stamp=Date.now(),mq=matchMedia('(prefers-color-scheme: dark)');
  function theme(){return mode==='auto'?(mq.matches?'dark':'light'):mode}
  function apply(){var t=theme();document.body.dataset.theme=t;
    document.querySelectorAll('img.card').forEach(function(i){i.src='cards/'+i.dataset.card+'-'+t+'.svg?'+stamp});
    document.querySelectorAll('[data-mode]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.mode===mode)})}
  document.querySelectorAll('[data-mode]').forEach(function(b){b.onclick=function(){mode=b.dataset.mode;apply()}});
  document.getElementById('replay').onclick=function(){stamp=Date.now();apply()};
  mq.addEventListener&&mq.addEventListener('change',apply);
  var rm=matchMedia('(prefers-reduced-motion: reduce)');
  document.getElementById('motion').textContent=rm.matches?'Reduced motion is on: cards show the finished frame':'Animations: build, hold, clear, repeat';
  apply();
})();
</script></body></html>
`;
}
