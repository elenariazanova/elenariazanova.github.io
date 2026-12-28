{
  /* play muted videos only while visible */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vids = [...document.querySelectorAll('video[data-auto]')];
  if (calm) vids.forEach((v) => { v.controls = true; v.dataset.hold = '1'; });
  const vis = new IntersectionObserver((es) => {
    es.forEach((e) => {
      const v = e.target;
      if (calm) return;
      if (e.isIntersecting && !v.dataset.hold) { v.muted = v.dataset.unmuted ? false : true; const p = v.play(); if (p && p.catch) p.catch(() => { v.controls = true; }); }
      else v.pause();
    });
  }, { threshold: 0.35 });
  vids.forEach((v) => {
    v.muted = true; v.playsInline = true; vis.observe(v);
    /* tap to play/pause: works even when the browser blocks autoplay (Low Power Mode, autoplay off) */
    v.addEventListener('click', (ev) => {
      if (v.controls) return;
      const inDeck = v.closest('.deck .card');
      if (inDeck && inDeck.dataset.pos && inDeck.dataset.pos !== '0') return;
      ev.stopPropagation();
      if (v.paused) { v.dataset.hold = ''; const p = v.play(); if (p && p.catch) p.catch(() => { v.controls = true; }); }
      else { v.pause(); v.dataset.hold = '1'; }
    });
  });

  /* sound toggles */
  document.querySelectorAll('[data-sound]').forEach((b) => {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const v = document.getElementById(b.dataset.sound);
      if (!v) return;
      v.muted = !v.muted;
      v.dataset.unmuted = v.muted ? '' : '1';
      if (!v.muted) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      b.textContent = v.muted ? 'Sound on' : 'Sound off';
      b.setAttribute('aria-pressed', v.muted ? 'false' : 'true');
    });
  });

  /* hero deck: desktop = stacked cards; phone = swipe row */
  const deck = document.querySelector('.deck');
  if (deck) {
    const cards = [...deck.querySelectorAll('.card')];
    const tabs = [...document.querySelectorAll('.now button')];
    const open = document.querySelector('.now .open');
    const narrow = () => matchMedia('(max-width:760px)').matches;
    let cur = 0;
    const mark = (i) => {
      cur = i;
      tabs.forEach((t, k) => t.setAttribute('aria-current', k === i ? 'true' : 'false'));
      if (open) { open.href = cards[i].dataset.href; open.textContent = cards[i].dataset.cta; }
      const sub = document.querySelector('.now-sub');
      if (sub && tabs[i]) sub.textContent = tabs[i].querySelector('span').textContent;
    };
    const setFront = (i) => {
      cards.forEach((c, k) => {
        const pos = (k - i + cards.length) % cards.length;
        c.dataset.pos = pos;
        const v = c.querySelector('video');
        if (pos === 0) { if (!calm) { v.dataset.hold = ''; const p = v.play(); if (p && p.catch) p.catch(() => {}); } }
        else { v.dataset.hold = '1'; v.pause(); v.muted = true; v.dataset.unmuted = ''; const s = c.querySelector('.sound'); if (s) s.textContent = 'Sound on'; }
      });
      mark(i);
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => {
      if (narrow()) cards[i].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      else setFront(i);
    }));
    cards.forEach((c, i) => c.addEventListener('click', () => { if (!narrow() && c.dataset.pos !== '0') setFront(i); }));
    const swipe = new IntersectionObserver((es) => {
      if (!narrow()) return;
      es.forEach((e) => { if (e.intersectionRatio > 0.6) mark(cards.indexOf(e.target)); });
    }, { root: deck, threshold: [0.6] });
    cards.forEach((c) => swipe.observe(c));
    const layout = () => {
      if (narrow()) cards.forEach((c) => { delete c.dataset.pos; if (!calm) c.querySelector('video').dataset.hold = ''; });
      else setFront(cur);
    };
    addEventListener('resize', layout);
    layout();
  }

}
