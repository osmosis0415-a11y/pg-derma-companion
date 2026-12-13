/* ===== Journal digest: new dermatology papers summarised for residents =====
   Posts live in Firestore digest/{id}; residents read only published ("live") ones. The admin publishes them from
   admin.html → Journal digest (the bot drafts them daily from PubMed). A copy is cached in the encrypted vault (D.journal)
   so the list works offline. Pictures are openly licensed (credit + licence shown) or the admin's own. */
const Journal = {
  at: 0,
  st() { if (!D.jr) D.jr = { seen: {}, saved: {} }; return D.jr; },
  items() { return D.journal || []; },
  byId(id) { return this.items().find(x => x.id === id); },
  fresh() { const s = this.st(); return this.items().filter(x => !s.seen[x.id]); },
  safeUrl(u) { u = String(u || ''); return /^https:\/\//.test(u) ? u : ''; },
  safeImg(u) { u = String(u || ''); return /^https:\/\//.test(u) || /^data:image\/jpeg;base64,/.test(u) ? u : ''; },
  clean(id, x) {
    const s = (v, n) => String(v == null ? '' : v).slice(0, n), t = v => !v ? 0 : v.toMillis ? v.toMillis() : v.seconds ? v.seconds * 1000 : typeof v === 'number' ? v : Date.parse(v) || 0;
    return { id: 'j_' + id, h: s(x.h, 160), s: s(x.s, 1500), k: (Array.isArray(x.k) ? x.k : []).map(v => s(v, 400)).slice(0, 5), w: s(x.w, 600), lvl: s(x.lvl, 60),
      top: s(x.top || 'Dermatology', 40), j: s(x.j, 120), au: s(x.au, 160), yr: s(x.yr, 4), pmid: s(x.pmid, 12).replace(/\D/g, ''), url: this.safeUrl(x.url),
      img: this.safeImg(x.img), imgCap: s(x.imgCap, 300), imgCredit: s(x.imgCredit, 160), imgLic: s(x.imgLic, 60), imgSrc: this.safeUrl(x.imgSrc), imgKind: s(x.imgKind, 20),
      src: s(x.src, 10), at: t(x.approvedAt) || t(x.createdAt) };
  },
  async pull(force) {
    if (typeof Cloud === 'undefined' || !Cloud.cfg() || !Cloud.user || !Cloud.f) return;
    if (!force && Date.now() - this.at < 5 * 60000) return;
    try {
      const f = Cloud.f, snap = await f.getDocs(f.query(f.collection(Cloud.db, 'digest'), f.where('status', '==', 'live')));
      const list = snap.docs.map(d => this.clean(d.id, d.data())).filter(x => x.h && x.s).sort((a, b) => b.at - a.at).slice(0, 300);
      const was = this.fresh().length; D.journal = list; this.at = Date.now(); Store.save();
      if (this.fresh().length !== was && ['journal', 'home'].includes(ROUTE.path)) render();
    } catch (e) { /* offline or not approved yet — cached list still shows */ }
  },
  cite(x) { return [x.au, [x.j, x.yr].filter(Boolean).join(' ')].filter(Boolean).join(' · '); },
  credit(x) {
    if (!x.img) return '';
    const what = x.imgKind === 'illustrative' ? 'Illustrative image' : x.imgKind === 'paper' ? 'Figure from the paper' : 'Image';
    return `<small class="jcred">${what}${x.imgCredit ? ' · ' + esc(x.imgCredit) : ''}${x.imgLic ? ' · ' + esc(x.imgLic) : ''}${x.imgSrc ? ` · <a href="${esc(x.imgSrc)}" target="_blank" rel="noopener">source</a>` : ''}</small>`;
  },
  cardHTML(x, open) {
    const s = this.st();
    return `<article class="card jcard${s.seen[x.id] ? '' : ' new'}" id="${esc(x.id)}">
      ${x.img ? `<figure class="jfig"><img src="${esc(x.img)}" alt="${esc(x.imgCap || x.top)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.remove()">${x.imgCap ? `<figcaption>${esc(x.imgCap)}</figcaption>` : ''}${this.credit(x)}</figure>` : ''}
      <div class="qtag"><span>${esc(x.lvl || 'Paper')}</span><span>${esc(x.top)}</span>${s.seen[x.id] ? '' : '<span class="fnew">New</span>'}</div>
      <h3 class="jh">${esc(x.h)}</h3><small class="muted">${esc(this.cite(x))}</small>
      <p class="jsum">${esc(x.s)}</p>
      ${open ? `${x.k.length ? `<ul class="jkp">${x.k.map(k => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}${x.w ? `<div class="jtake"><b>What it means for you</b><p>${esc(x.w)}</p></div>` : ''}`
        : `<button class="link small" data-act="jopen" data-id="${esc(x.id)}">Key points & take-home ›</button>`}
      <div class="jbtns">${x.url ? `<a class="btn sm ghost" href="${esc(x.url)}" target="_blank" rel="noopener">Read the paper ↗</a>` : ''}
        <button class="btn sm ghost" data-act="jsave" data-id="${esc(x.id)}">${ic(s.saved[x.id] ? 'heartfill' : 'heart')} ${s.saved[x.id] ? 'Saved' : 'Save'}</button>
        <button class="btn sm ghost" data-act="jshare" data-id="${esc(x.id)}">${ic('send')} Share</button></div>
    </article>`;
  },
  /* one compact card for the swipe feed */
  feedHTML(x, i) {
    return `<section class="fcard t-news" data-i="${i}" data-id="${esc(x.id)}"><div class="ftop"><span>Journal</span><span>${esc(x.top)}</span>${x.lvl ? `<span>${esc(x.lvl)}</span>` : ''}</div>
      <div class="fbody">${x.img ? `<img class="fimg" src="${esc(x.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}<h2>${esc(x.h)}</h2><p class="fptxt">${esc(x.s.slice(0, x.img ? 260 : 520))}${x.s.length > (x.img ? 260 : 520) ? '…' : ''}</p>
      <small class="fcite">${esc(this.cite(x))}</small><a class="ftap" href="#/journal?id=${encodeURIComponent(x.id)}">Key points & take-home ›</a></div></section>`;
  },
  /* pick unseen posts for the feed, newest first */
  feedPick() { const used = this._fused || (this._fused = new Set()), x = this.fresh().concat(this.items()).find(y => !used.has(y.id)); if (x) used.add(x.id); return x; }
};

function vJournal() {
  const s = Journal.st(), all = Journal.items(), q = ROUTE.q || {}, filt = q.f || 'all';
  setTitle('Journal digest', true, `<button class="icon" data-act="jrefresh" aria-label="Refresh">${ic('refresh')}</button>`);
  const tops = [...new Set(all.map(x => x.top))].sort();
  let list = filt === 'saved' ? all.filter(x => s.saved[x.id]) : filt === 'all' ? all : all.filter(x => x.top === filt);
  const signedIn = typeof Cloud !== 'undefined' && Cloud.user;
  main().innerHTML = `<p class="small muted">New dermatology papers, summarised for residents. Always read the paper before changing practice.</p>
    ${all.length ? `<div class="chips jchips"><a class="chip${filt === 'all' ? ' on' : ''}" href="#/journal">All (${all.length})</a><a class="chip${filt === 'saved' ? ' on' : ''}" href="#/journal?f=saved">Saved (${Object.keys(s.saved).filter(id => Journal.byId(id)).length})</a>${tops.map(t => `<a class="chip${filt === t ? ' on' : ''}" href="#/journal?f=${encodeURIComponent(t)}">${esc(t)}</a>`).join('')}</div>` : ''}
    ${list.map(x => Journal.cardHTML(x, q.id === x.id || list.length === 1)).join('') || `<section class="card empty"><p class="muted">${!all.length ? (signedIn ? 'No papers published yet. New ones arrive after admin review.' : 'Sign in (Batch hub) to receive the journal digest.') : (filt === 'saved' ? SAVED_EMPTY : 'Nothing here yet.')}</p></section>`}
    <p class="tiny muted center">Summaries are written with AI from the PubMed abstract and checked by the admin. Pictures are the author's figure (open-access papers only) or openly licensed images, with credit.</p>`;
  // mark what is on screen as read
  for (const x of list) s.seen[x.id] = 1; Store.save();
  if (q.id) setTimeout(() => { const el = document.getElementById(q.id); el && el.scrollIntoView({ block: 'start' }); }, 50);
  Journal.pull();
}
ACT.jopen = el => { const card = document.getElementById(el.dataset.id), x = Journal.byId(el.dataset.id); if (card && x) card.outerHTML = Journal.cardHTML(x, true); };
ACT.jsave = el => { const s = Journal.st(), id = el.dataset.id; if (s.saved[id]) delete s.saved[id]; else s.saved[id] = 1; Store.save(); el.innerHTML = `${ic(s.saved[id] ? 'heartfill' : 'heart')} ${s.saved[id] ? 'Saved' : 'Save'}`; };
ACT.jshare = el => { const x = Journal.byId(el.dataset.id); if (!x) return; const t = `${x.h}\n${Journal.cite(x)}\n\n${x.s}\n${x.url ? '\nPaper: ' + x.url : ''}\n\nvia PG Derma ${location.origin + location.pathname}#/journal`;
  if (navigator.share) navigator.share({ text: t }).catch(() => {}); else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank'); };
ACT.jrefresh = () => { Journal.pull(true).then(() => { toast('Up to date'); render(); }); };

/* ===== Today: daily knowledge feed (from the Google Stitch design) =====
   The newest published digests as picture-first posts: source and topic, the paper's figure (with its credit),
   a "Key pearl" button (the post's first key point, else its take-home), Save and Share. Filter chips: All,
   top topics, Saved. Uses the cached list, so it works offline. */
let homeFeedF = 'all';
const homePearlOpen = {};
const SAVED_EMPTY = '<b>No saved posts yet</b><small class="muted">Tap the bookmark on any journal digest to keep it for exam revision.</small>';
const feedInitials = x => (String(x.j || x.top || 'PG').replace(/[^A-Za-z ]/g, ' ').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('') || 'PG').toUpperCase();
const feedAgo = at => { if (!at) return ''; const m = Math.max(0, Math.round((Date.now() - at) / 60000));
  return m < 60 ? (m || 1) + 'm ago' : m < 1440 ? Math.round(m / 60) + 'h ago' : m < 10080 ? Math.round(m / 1440) + 'd ago' : new Date(at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); };
function homeFeedTops() {
  const cnt = {}; for (const x of Journal.items()) cnt[x.top] = (cnt[x.top] || 0) + 1;
  return Object.keys(cnt).filter(Boolean).sort((a, b) => cnt[b] - cnt[a] || a.localeCompare(b)).slice(0, 4);
}
function homeFeedHTML() {
  if (typeof Journal === 'undefined' || !Journal.items().length) return '';
  const s = Journal.st(), all = Journal.items(), tops = homeFeedTops();
  if (homeFeedF !== 'all' && homeFeedF !== 'saved' && !tops.includes(homeFeedF)) homeFeedF = 'all';
  const list = (homeFeedF === 'saved' ? all.filter(x => s.saved[x.id]) : homeFeedF === 'all' ? all : all.filter(x => x.top === homeFeedF)).slice(0, 3);
  const chip = (v, l) => `<button class="chip${homeFeedF === v ? ' on' : ''}" data-act="hfeed" data-v="${esc(v)}" aria-pressed="${homeFeedF === v}">${esc(l)}</button>`;
  const fresh = Journal.fresh().length;
  return `<section class="kfeed" id="kfeed"><div class="row between feedhead"><h3>Daily knowledge feed${fresh ? ` <span class="badge">${fresh} new</span>` : ''}</h3><a class="link" href="#/journal">See all ›</a></div>
    <div class="chips scroll">${chip('all', 'All')}${tops.map(t => chip(t, t)).join('')}${chip('saved', 'Saved')}</div>
    ${list.map(x => { const pearl = x.k[0] || x.w, open = !!homePearlOpen[x.id], sv = !!s.saved[x.id];
      return `<article class="card kpost">
        <header class="kmeta"><span class="kav" aria-hidden="true">${esc(feedInitials(x))}</span><span class="kwho"><b>${esc([x.j, x.top].filter(Boolean).join(' · '))}</b><small>${esc(feedAgo(x.at))}</small></span><span class="kai" title="Summary written with AI, checked by the admin">AI</span></header>
        ${x.img ? `<figure class="kfig"><img src="${esc(x.img)}" alt="${esc(x.imgCap || x.top)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.remove()">${Journal.credit(x)}</figure>` : ''}
        <div class="kact">${pearl ? `<button class="kpbtn" data-act="hpearl" data-id="${esc(x.id)}" aria-expanded="${open}">${ic('book')}<span>Key pearl</span></button>` : '<span></span>'}
          <span><button class="icon${sv ? ' on' : ''}" data-act="hsave" data-id="${esc(x.id)}" aria-label="${sv ? 'Remove from saved' : 'Save'}" aria-pressed="${sv}">${ic(sv ? 'bookmarkfill' : 'bookmark')}</button><button class="icon" data-act="jshare" data-id="${esc(x.id)}" aria-label="Share">${ic('share')}</button></span></div>
        <div class="kcap"><a class="kh" href="#/journal?id=${encodeURIComponent(x.id)}">${esc(x.h)}</a>
        <p class="ksum">${esc(x.s)}</p>
        ${pearl ? `<div class="kpearl"${open ? '' : ' hidden'}><b>Key pearl</b><p>${esc(pearl)}</p></div>` : ''}
        <a class="link small" href="#/journal?id=${encodeURIComponent(x.id)}">Read more ›</a></div></article>`; }).join('')
      || (homeFeedF === 'saved' ? `<div class="card kempty">${SAVED_EMPTY}</div>` : `<p class="muted small">Nothing in this topic yet.</p>`)}
  </section>`;
}
function homeFeedRedraw() { const el = document.getElementById('kfeed'); if (el) el.outerHTML = homeFeedHTML(); }
ACT.hfeed = el => { homeFeedF = el.dataset.v; homeFeedRedraw(); };
ACT.hpearl = el => { homePearlOpen[el.dataset.id] = !homePearlOpen[el.dataset.id]; homeFeedRedraw(); };
ACT.hsave = el => { const s = Journal.st(), id = el.dataset.id; if (s.saved[id]) delete s.saved[id]; else s.saved[id] = 1; Store.save(); homeFeedRedraw(); toast(s.saved[id] ? 'Saved' : 'Removed from saved'); };
