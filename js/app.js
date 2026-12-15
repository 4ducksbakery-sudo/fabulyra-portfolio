/* =====================================================================
   ЛОГИКА САЙТА FABULYRA
   Этот файл менять не нужно. Проекты, контакты и тексты редактируются
   в панели управления (адрес сайта /admin) и хранятся в папке content.
   ===================================================================== */
(async () => {
const S = window.SITE || {};
const SECS = window.SECTIONS || [];
let P = [];

/* ---------- загрузка содержимого из папки content ---------- */
const TR = {а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
const slug = t => String(t || '').toLowerCase().split('').map(c => TR[c] ?? c).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'project';
const str = v => (typeof v === 'string' ? v.trim() : '');
async function loadContent(){
  const get = u => fetch(u, {cache:'no-cache'}).then(r => r.ok ? r.json() : null).catch(() => null);
  const [site, ...secs] = await Promise.all(['content/site.json', ...SECS.map(s => 'content/' + s.key + '.json')].map(get));
  if(site){
    if(str(site.heroLine)) S.heroLine = site.heroLine;
    if(str(site.manifesto)) S.manifesto = site.manifesto;
    const a = site.about || {}, sa = S.about = Object.assign({}, S.about);
    if(str(a.name)) sa.name = a.name;
    if(str(a.role)) sa.role = a.role;
    if(str(a.photo)) sa.photo = a.photo;
    if(str(a.text)) sa.paragraphs = a.text.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
    if(Array.isArray(site.tools)) sa.tools = site.tools.map(str).filter(Boolean);
    if(site.contacts) S.contacts = Object.assign({}, S.contacts, site.contacts);
  }
  const used = new Set();
  secs.forEach((d, i) => (d && Array.isArray(d.projects) ? d.projects : []).forEach(pr => {
    if(!pr || !str(pr.title)) return;
    let id = slug(pr.title), k = 2; while(used.has(id)) id = slug(pr.title) + '-' + k++;
    used.add(id);
    P.push(Object.assign({}, pr, {
      id, section: SECS[i].key,
      images: (Array.isArray(pr.images) ? pr.images : []).map(x => typeof x === 'string' ? x : (x && x.image)).filter(Boolean),
      text: pr.text || pr.description || ''
    }));
  }));
}
const app = document.getElementById('app');
const hdr = document.getElementById('hdr');

/* ---------- помощники ---------- */
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const sec = k => SECS.find(s => s.key === k);
const tl = s => `${esc(s.title[0])} <i>${esc(s.title[1] || '')}</i>`;
const tlPlain = s => s.title.join(' ');
const paras = t => String(t || '').split(/\n\s*\n/).filter(Boolean).map(x => `<p>${esc(x)}</p>`).join('');
const img = (src, alt, cls) => `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async"${cls ? ` class="${cls}"` : ''} onerror="this.style.visibility='hidden'">`;

function embed(url){
  if(!url) return '';
  let m;
  if((m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/))) return 'https://www.youtube.com/embed/' + m[1];
  if((m = url.match(/rutube\.ru\/video\/([\w]+)/))) return 'https://rutube.ru/play/embed/' + m[1];
  if((m = url.match(/vimeo\.com\/(\d+)/))) return 'https://player.vimeo.com/video/' + m[1];
  return url; // VK Видео и другие: вставьте ссылку из кнопки «Встроить»
}

/* ---------- контакты ---------- */
function contacts(){
  const c = S.contacts || {}, out = [];
  if(c.telegram) out.push({k:'Telegram', v:'@' + c.telegram.replace(/^@/,''), h:'https://t.me/' + c.telegram.replace(/^@/,'')});
  if(c.email) out.push({k:'E-mail', v:c.email, h:'mailto:' + c.email});
  if(c.whatsapp) out.push({k:'WhatsApp', v:'+' + c.whatsapp.replace(/\D/g,''), h:'https://wa.me/' + c.whatsapp.replace(/\D/g,'')});
  if(c.behance) out.push({k:'Behance', v:c.behance.replace(/^https?:\/\/(www\.)?/,''), h:c.behance});
  if(c.instagram) out.push({k:'Instagram', v:'@' + c.instagram.replace(/^@/,''), h:'https://instagram.com/' + c.instagram.replace(/^@/,'')});
  if(c.vk) out.push({k:'VK', v:c.vk.replace(/^https?:\/\/(www\.)?/,''), h:c.vk});
  return out;
}
function contactList(){
  const cs = contacts();
  if(!cs.length) return '';
  return `<ul class="clist">${cs.map(c => `<li><a href="${esc(c.h)}" target="_blank" rel="noopener"><span class="k">${esc(c.k)}</span><span class="v">${esc(c.v)}</span><span class="ar">↗</span></a></li>`).join('')}</ul>`;
}

/* ---------- карточка проекта и пустая рамка ---------- */
function card(p, i){
  const s = sec(p.section);
  const isVid = p.section === 'video' || p.video || p.videoLink;
  const media = p.cover ? img(p.cover, p.title) : (p.video ? `<video src="${esc(p.video)}" muted playsinline preload="metadata"></video>` : '');
  return `<a class="it rv p${i % 6}" href="#p-${esc(p.id)}">
    <div class="fr">${media}${isVid ? '<span class="play" aria-hidden="true"></span>' : ''}</div>
    <div class="cap"><span class="n">№ ${pad(i + 1)}</span><div><h3>${esc(p.title)}</h3><small>${esc(p.subtitle || (s ? tlPlain(s) : ''))}</small></div><span class="y">${esc(p.year || '')}</span></div>
  </a>`;
}
function holder(i, label, href){
  const inner = `<div class="fr"><span class="pn">${pad(i + 1)}</span><span class="pt">Проект скоро появится</span><span class="ps">${esc(label || 'место для работы')}</span></div>`;
  return href ? `<a class="it ph rv p${i % 6}" href="${href}">${inner}</a>` : `<div class="it ph rv p${i % 6}" aria-hidden="true">${inner}</div>`;
}
function grid(list, minSlots, label){
  let h = list.map(card).join('');
  for(let i = list.length; i < minSlots; i++) h += holder(i, label);
  return `<div class="ed">${h}</div>`;
}

/* ---------- золотой кристалл для обложки ---------- */
const gemSVG = `<svg viewBox="0 0 200 260" fill="none" stroke="#B8975A" stroke-width=".8" aria-hidden="true">
  <g class="orb"><circle cx="100" cy="130" r="96" stroke-opacity=".35"/><circle cx="100" cy="130" r="118" stroke-opacity=".18" stroke-dasharray="2 6"/><circle cx="100" cy="34" r="2.5" fill="#B8975A"/></g>
  <path d="M20 110 L65 70 H135 L180 110 Z" /><path d="M20 110 L100 220 L180 110"/>
  <path d="M65 70 L48 110 M65 70 L100 110 M135 70 L100 110 M135 70 L152 110 M84 70 L74 110 M116 70 L126 110"/>
  <path d="M48 110 L100 220 M74 110 L100 220 M100 110 L100 220 M126 110 L100 220 M152 110 L100 220" stroke-opacity=".7"/>
  <g class="spark"><path d="M160 52 v18 M151 61 h18" stroke-width="1"/></g>
  <g class="spark" style="animation-delay:1.6s"><path d="M38 170 v12 M32 176 h12" stroke-width="1"/></g>
</svg>`;

/* ---------- ГЛАВНАЯ ---------- */
function home(){
  const feat = P.filter(p => p.featured).slice(0, 6);
  const heroP = feat.find(p => p.cover);
  const featHTML = feat.length
    ? grid(feat, 0)
    : `<div class="ed">${SECS.map((s, i) => holder(i, tlPlain(s), '#' + s.key)).join('')}</div>`;
  const mq = SECS.map(s => `<span>${esc(tlPlain(s))}</span>`).join('');
  return `
  <section class="hero">
    <div class="wrap">
      <div>
        <div class="hero-issue label"><span>${esc(S.tagline || '')}</span><span>Portfolio · ${new Date().getFullYear()}</span></div>
        <h1>Fabu<i>lyra</i></h1>
        <div class="hero-sub"><span class="label">Studio</span><p>${esc(S.heroLine || '')}</p></div>
        <div class="hero-cta"><a class="btn fill" href="#product">Смотреть работы →</a><a class="btn" href="#about">Связаться</a></div>
      </div>
      <a class="gem rv${heroP ? ' has-img' : ''}" href="${heroP ? '#p-' + esc(heroP.id) : '#product'}" aria-label="${heroP ? esc(heroP.title) : 'AI Product Photography'}">
        ${heroP ? img(heroP.cover, heroP.title) : gemSVG}
        <span class="tag"><span>№ 01</span><span>${heroP ? esc(heroP.title) : 'Jewellery & objects'}</span></span>
      </a>
    </div>
    <div class="marquee" aria-hidden="true"><div>${mq}${mq}${mq}${mq}</div></div>
  </section>

  <section class="sec"><div class="wrap">
    <div class="sec-h rv"><div><span class="label">Избранное</span><h2>Selected <i>works</i></h2></div>
    <p>${feat.length ? 'Избранные проекты из всех направлений студии.' : 'Новые работы студии скоро появятся здесь.'}</p></div>
    ${featHTML}
  </div></section>

  <section class="sec" style="padding-top:0"><div class="wrap">
    <div class="sec-h rv"><div><span class="label">Рубрики</span><h2>The <i>index</i></h2></div><p>Четыре направления студии — от одного кадра украшения до рекламной кампании.</p></div>
    <ol class="toc">${SECS.map(s => {
      const n = P.filter(p => p.section === s.key).length;
      return `<li class="rv"><a href="#${s.key}"><span class="n">№ ${s.num}</span><h3>${tl(s)}</h3><p>${esc(s.ru)}${n ? ` · ${n} ${plural(n)}` : ''}</p><span class="ar">→</span></a></li>`;
    }).join('')}</ol>
  </div></section>

  <section class="mani"><div class="wrap">
    <p class="q rv">${esc(S.manifesto || '')}</p>
    <div class="sig label">Fabulyra Studio</div>
  </div><span class="bgw" aria-hidden="true">Fabulyra</span></section>

  ${ctaBlock()}`;
}
function plural(n){ const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'проект' : (a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'проекта' : 'проектов'); }

function ctaBlock(){
  return `<section class="cta" id="contacts"><div class="wrap ct-grid">
    <h2 class="rv">Let’s <i>create</i></h2>
    <div class="rv"><p style="margin:0 0 24px;max-width:460px;color:var(--soft)">Предметная съёмка, карточки, видео или целая визуальная кампания — напишите, чтобы обсудить задачу.</p>${contactList()}</div>
  </div></section>`;
}

/* ---------- СТРАНИЦА РАЗДЕЛА ---------- */
function sectionPage(s, filter){
  const all = P.filter(p => p.section === s.key);
  const list = filter ? all.filter(p => (p.category || '') === filter) : all;
  const i = SECS.indexOf(s), nx = SECS[(i + 1) % SECS.length];
  const fl = (s.filters || []).length && all.length ? `<div class="filters" role="group" aria-label="Фильтр">${['Все', ...s.filters].map(f => `<button data-f="${esc(f === 'Все' ? '' : f)}" aria-pressed="${(f === 'Все' ? !filter : f === filter)}">${esc(f)}</button>`).join('')}</div>` : '<div style="height:clamp(40px,6vw,80px)"></div>';
  return `
  <section class="ph-hero"><div class="wrap">
    <div class="top label"><span>Рубрика № ${s.num}</span><span>${all.length ? all.length + ' ' + plural(all.length) : 'Скоро'}</span></div>
    <span class="bn" aria-hidden="true">${s.num}</span>
    <h1>${tl(s)}</h1>
    <p class="ru">${esc(s.ru)}</p>
  </div></section>
  <div class="wrap">
    <div class="ph-intro rv"><p>${esc(s.intro)}</p><ul class="svc">${(s.services || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    ${fl}
    <div id="gridBox">${list.length || !filter ? grid(list, all.length ? 0 : 3, s.ru) : '<p class="note">В этой категории пока нет работ.</p>'}</div>
    <div style="height:clamp(70px,10vw,140px)"></div>
  </div>
  <a class="next" href="#${nx.key}"><div class="wrap"><span class="label">Следующая рубрика · № ${nx.num}</span><h3>${tl(nx)} →</h3></div></a>`;
}

/* ---------- СТРАНИЦА ПРОЕКТА ---------- */
let gallery = [];
function projectPage(p){
  const s = sec(p.section) || {title:['',''], key:'home', ru:''};
  const same = P.filter(x => x.section === p.section), k = same.indexOf(p);
  const prev = same[k - 1], next = same[k + 1];
  gallery = [p.cover, ...(p.images || [])].filter(Boolean);
  const vlink = embed(p.videoLink);
  const video = p.video
    ? `<div class="wrap"><div class="vid${p.vertical ? ' vert' : ''}"><video src="${esc(p.video)}" controls playsinline preload="metadata"${p.cover ? ` poster="${esc(p.cover)}"` : ''}></video></div></div>`
    : vlink ? `<div class="wrap"><div class="vid${p.vertical ? ' vert' : ''}"><iframe src="${esc(vlink)}" title="${esc(p.title)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div></div>` : '';
  const showCover = p.cover && !(p.video || vlink);
  const rest = (p.images || []);
  return `
  <section class="pj-hero"><div class="wrap">
    <div class="crumbs label"><a href="#home">Fabulyra</a><span>/</span><a href="#${esc(s.key)}">${esc(tlPlain(s))}</a></div>
    <h1>${esc(p.title)}</h1>
    <div class="pj-meta">
      <div><span class="label">Рубрика</span><b>${esc(tlPlain(s))}</b></div>
      <div><span class="label">Формат</span><b>${esc(p.subtitle || p.category || s.ru)}</b></div>
      <div><span class="label">Год</span><b>${esc(p.year || '—')}</b></div>
    </div>
  </div></section>
  ${video}
  ${showCover ? `<div class="wrap"><button style="display:block;width:100%" data-g="0" aria-label="Открыть фото">${img(p.cover, p.title, 'pj-cover')}</button></div>` : ''}
  <div class="wrap">
    ${p.text ? `<div class="pj-body"><span class="label gold-t">О проекте</span><div class="txt">${paras(p.text)}</div></div>` : '<div style="height:clamp(40px,6vw,80px)"></div>'}
    ${rest.length ? `<div class="gal">${rest.map((src, j) => `<button class="rv g${rest.length === 1 ? 4 : j % 4}" data-g="${j + 1}" aria-label="Открыть фото ${j + 2}">${img(src, p.title + ' — фото ' + (j + 2))}</button>`).join('')}</div>` : ''}
    <nav class="pj-nav" aria-label="Другие проекты">
      ${prev ? `<a href="#p-${esc(prev.id)}"><span class="label">← Предыдущий</span><b>${esc(prev.title)}</b></a>` : `<a href="#${esc(s.key)}"><span class="label">← Рубрика</span><b>${esc(tlPlain(s))}</b></a>`}
      ${next ? `<a href="#p-${esc(next.id)}"><span class="label">Следующий →</span><b>${esc(next.title)}</b></a>` : `<a href="#${esc(s.key)}"><span class="label">Все работы →</span><b>${esc(tlPlain(s))}</b></a>`}
    </nav>
  </div>
  <div style="height:clamp(50px,7vw,90px)"></div>`;
}

/* ---------- ОБО МНЕ И КОНТАКТЫ ---------- */
function aboutPage(){
  const a = S.about || {};
  const photo = a.photo
    ? `<div class="it"><div class="fr">${img(a.photo, a.name || 'Фото')}</div></div>`
    : `<div class="it ph"><div class="fr"><span class="pn">✦</span><span class="pt">AI Creative Studio</span><span class="ps">Fabulyra Studio</span></div></div>`;
  return `
  <section class="ph-hero"><div class="wrap">
    <div class="top label"><span>About & contacts</span><span>Fabulyra</span></div>
    <h1>About <i>the studio</i></h1>
    <p class="ru">${esc(a.name ? a.name + ' — ' + (a.role || '') : (a.role || ''))}</p>
  </div></section>
  <div class="wrap">
    <div class="ab">
      <div class="photo rv">${photo}</div>
      <div class="rv">
        <p class="lead">Fabulyra — <i>AI Creative Studio</i>: визуал для брендов, созданный на стыке арт-дирекшна и нейросетей.</p>
        ${(a.paragraphs || []).map(x => `<p>${esc(x)}</p>`).join('')}
        ${(a.tools || []).length ? `<div style="margin-top:36px"><span class="label gold-t">Инструменты</span><div class="tools">${a.tools.map(t => `<span>${esc(t)}</span>`).join('')}</div></div>` : ''}
      </div>
    </div>
    <div class="sec-h rv" style="margin-bottom:30px"><div><span class="label">Услуги</span><h2>What <i>I do</i></h2></div></div>
    <div class="ab-svc rv">${SECS.map(s => `<a href="#${s.key}"><span class="label n">№ ${s.num}</span><h3>${tl(s)}</h3><ul>${(s.services || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></a>`).join('')}</div>
  </div>
  ${ctaBlock()}`;
}

await loadContent();

/* ---------- меню, шапка, подвал ---------- */
const navItems = [...SECS.map(s => ({h:s.key, t:tlPlain(s), n:s.num, html:tl(s)})), {h:'about', t:'About & Contacts', n:'05', html:'About <i>&amp; Contacts</i>'}];
document.getElementById('nav').innerHTML = navItems.map(x => `<a href="#${x.h}" data-h="${x.h}">${esc(x.t.replace('AI ', '').replace(' & Animation', ''))}</a>`).join('');
document.getElementById('menuList').innerHTML = navItems.map(x => `<li><a href="#${x.h}"><small>№ ${x.n}</small><span>${x.html}</span></a></li>`).join('');
document.getElementById('menuFoot').innerHTML = contacts().map(c => `<a href="${esc(c.h)}" target="_blank" rel="noopener">${esc(c.k)} — ${esc(c.v)}</a>`).join('') || '<span>Fabulyra · AI Creative Studio</span>';
document.getElementById('ftr').innerHTML = `
  <div><p class="big">Fabu<i>lyra</i></p><p class="label" style="color:var(--gold);margin-top:14px">${esc(S.tagline || '')}</p></div>
  <div><h4 class="label">Рубрики</h4><ul>${navItems.map(x => `<li><a href="#${x.h}">${esc(x.t)}</a></li>`).join('')}</ul></div>
  <div><h4 class="label">Контакты</h4><ul>${contacts().map(c => `<li><a href="${esc(c.h)}" target="_blank" rel="noopener">${esc(c.k)}</a></li>`).join('') || '<li><a href="#about">Связаться</a></li>'}</ul></div>
  <div class="copy"><span>© ${new Date().getFullYear()} Fabulyra Studio</span><span>Изображения и видео созданы с помощью AI</span></div>`;

const menu = document.getElementById('menu'), burger = document.getElementById('burger');
function setMenu(open){
  if(open){ menu.hidden = false; requestAnimationFrame(() => menu.classList.add('open')); document.body.style.overflow = 'hidden'; }
  else { menu.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => { if(!menu.classList.contains('open')) menu.hidden = true; }, 650); }
  burger.setAttribute('aria-expanded', String(open));
}
burger.addEventListener('click', () => setMenu(true));
document.getElementById('menuX').addEventListener('click', () => setMenu(false));
menu.addEventListener('click', e => { if(e.target.closest('a')) setMenu(false); });

let topDark = true;
function onScroll(){ hdr.classList.toggle('solid', !topDark || window.scrollY > 40); }
window.addEventListener('scroll', onScroll, {passive:true});

/* ---------- появление при прокрутке ---------- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin:'0px 0px -8% 0px'}) : null;
function reveal(){ document.querySelectorAll('.rv:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in')); }

/* ---------- просмотр фото ---------- */
const lb = document.getElementById('lb'), lbImg = document.getElementById('lbImg'), lbC = document.getElementById('lbC');
let gi = 0;
function lbShow(i){ if(!gallery.length) return; gi = (i + gallery.length) % gallery.length; lbImg.src = gallery[gi]; lbC.textContent = (gi + 1) + ' / ' + gallery.length; }
function lbOpen(i){ lbShow(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; document.getElementById('lbX').focus(); }
function lbClose(){ lb.classList.remove('open'); document.body.style.overflow = ''; }
document.getElementById('lbX').addEventListener('click', lbClose);
document.getElementById('lbP').addEventListener('click', () => lbShow(gi - 1));
document.getElementById('lbN').addEventListener('click', () => lbShow(gi + 1));
lb.addEventListener('click', e => { if(e.target === lb) lbClose(); });
document.addEventListener('keydown', e => {
  if(lb.classList.contains('open')){ if(e.key === 'Escape') lbClose(); if(e.key === 'ArrowLeft') lbShow(gi - 1); if(e.key === 'ArrowRight') lbShow(gi + 1); }
  else if(e.key === 'Escape' && menu.classList.contains('open')) setMenu(false);
});

/* ---------- клики внутри страницы ---------- */
let curSec = null;
app.addEventListener('click', e => {
  const g = e.target.closest('[data-g]');
  if(g){ lbOpen(+g.dataset.g); return; }
  const f = e.target.closest('[data-f]');
  if(f && curSec){
    const v = f.dataset.f;
    app.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === v)));
    const all = P.filter(p => p.section === curSec.key), list = v ? all.filter(p => (p.category || '') === v) : all;
    document.getElementById('gridBox').innerHTML = list.length ? grid(list, 0) : '<p class="note">В этой категории пока нет работ.</p>';
    reveal();
  }
});

/* ---------- маршрутизация по разделам ---------- */
function route(){
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  let html, title = 'Fabulyra — AI Creative Studio', dark = false;
  curSec = null; topDark = true; gallery = [];
  const s = sec(h);
  if(h === 'home' || h === 'top') html = home();
  else if(s){ html = sectionPage(s); curSec = s; title = tlPlain(s) + ' — Fabulyra'; dark = s.key === 'video'; }
  else if(h === 'about' || h === 'contacts'){ html = aboutPage(); title = 'About & Contacts — Fabulyra'; }
  else if(h.startsWith('p-') && P.find(p => p.id === h.slice(2))){ const p = P.find(p => p.id === h.slice(2)); html = projectPage(p); title = p.title + ' — Fabulyra'; topDark = false; }
  else { html = `<section class="wrap nf"><span class="label gold-t">404</span><h1>Страница <i>не найдена</i></h1><p><a class="btn dark" href="#home">На главную</a></p></section>`; topDark = false; }
  app.innerHTML = html;
  document.body.classList.toggle('dark-pg', dark);
  hdr.classList.toggle('on-dark', dark);
  document.title = title;
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('act', a.dataset.h === h || (h.startsWith('p-') && curSec && a.dataset.h === curSec.key)));
  if(h === 'contacts'){ const c = document.getElementById('contacts'); if(c) c.scrollIntoView(); } else window.scrollTo(0, 0);
  onScroll(); reveal();
}
window.addEventListener('hashchange', route);
route();
})();
