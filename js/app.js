/* Journey engine (click-only, no scroll-jacking):
   exterior --click--> fly-in clip --> x-ray --click hotspot--> room clip.
   "Back" buttons play the same clips in reverse. Works with no media: falls back to a CSS crossfade. */
(() => {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const html = document.documentElement;

  const stage = $('#stage'), scene = $('#scene'), sceneEnd = $('#sceneEnd');
  const vFly = $('#vFly'), vRoom = $('#vRoom'), flashEl = $('#flash');
  const zonesEl = $('#zones'), card = $('#zoneCard'), hsEl = $('#hotspots');
  const tabsEl = $('#tabs'), railEl = $('#rail');
  const coarse = matchMedia('(pointer:coarse)').matches;

  let car = S.cars[0];
  let state = 'exterior';            // exterior | flying | xray | room
  let flyOK = false, activeRoom = null, previewed = null, busy = false;

  /* ---------- static chrome ---------- */
  if (S.brand.logo) $('#mark').innerHTML = `<img src="${S.brand.logo}" alt="${S.brand.name}">`;
  $('#navLinks').innerHTML = S.nav.map(n => `<a href="#${n.toLowerCase()}">${n}</a>`).join('');
  addEventListener('scroll', () => $('#nav').classList.toggle('solid', scrollY > 40), { passive: true });

  /* ---------- load a car ---------- */
  function loadCar(c) {
    car = c; state = 'exterior'; busy = false;
    stage.classList.remove('flying', 'deep', 'room', 'shown');
    vRoom.classList.remove('on'); html.classList.remove('locked');
    html.style.setProperty('--accent', c.accent);
    html.style.setProperty('--glow', c.glow);
    $('#carName').textContent = c.name;
    $('#carSub').textContent = c.sub;
    $('#techCar').textContent = c.name + '.';

    flyOK = false;
    vFly.onloadedmetadata = () => { flyOK = true; vFly.currentTime = 0; };
    vFly.onerror = () => { flyOK = false; };
    vFly.removeAttribute('src'); vFly.src = c.assets.fly; vFly.load();
    scene.style.backgroundImage = `linear-gradient(#0002,#0002),url(${c.assets.poster})`;
    sceneEnd.style.backgroundImage = `url(${c.assets.end})`;
    // missing images fall back to the CSS gradients
    [[c.assets.poster, scene], [c.assets.end, sceneEnd]].forEach(([src, el]) => {
      const p = new Image(); p.onerror = () => el.style.backgroundImage = ''; p.src = src;
    });

    zonesEl.innerHTML = c.zones.map(z => `<div class="zone" data-id="${z.id}" style="left:${z.x}%;top:${z.y}%;width:${z.w}%;height:${z.h}%"></div>`).join('');
    hsEl.innerHTML = c.hotspots.map(h => `<button class="hs" data-id="${h.id}" style="left:${h.x}%;top:${h.y}%"><i class="dot"></i><span>${h.label}</span></button>`).join('');
    tabsEl.innerHTML = c.hotspots.map(h => `<button data-id="${h.id}">${h.label}</button>`).join('');
    railEl.innerHTML = S.cars.map(x => `<button data-id="${x.id}" class="${x.id === c.id ? 'on' : ''}">${x.name.replace('LUMEN ', '')}</button>`).join('');

    $('#stats').innerHTML = `<div class="wrap">${c.stats.map(s => `<div class="stat rv"><b data-count="${s.n}" data-d="${s.d}" data-s="${s.suffix}">0</b><span>${s.label}</span></div>`).join('')}</div>`;
    $('#features').innerHTML = c.features.map(f => `<article class="fcard rv">${f.img ? `<img src="${f.img}" alt="" loading="lazy" draggable="false" onerror="this.remove()">` : ''}<p class="eyebrow">${f.tag}</p><h3>${f.title}</h3></article>`).join('');
    $('#interiorImg').style.backgroundImage = `url(${c.interiorImg})`;
    $('#modelCards').innerHTML = S.cars.map(x => `<div class="mcard rv" data-id="${x.id}"><div class="ph" style="background-image:url(${x.assets.poster})"></div><div class="t"><b>${x.name}</b><span>${x.sub} · ${x.price || ''}</span></div></div>`).join('');
    $('#modelSelect').innerHTML = S.cars.map(x => `<option>${x.name}</option>`).join('');
    observe();
  }

  /* ---------- helpers ---------- */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const lock = on => html.classList.toggle('locked', on);
  const flash = () => { flashEl.classList.add('go'); setTimeout(() => flashEl.classList.remove('go'), 260); };

  // play a <video> forward from 0 and resolve at the end (or after a short fake delay if there is no media)
  function playForward(v, ok, fakeMs = 1600) {
    return new Promise(res => {
      if (!ok) return setTimeout(res, fakeMs);
      v.onended = () => res();
      v.onerror = () => setTimeout(res, fakeMs);
      v.currentTime = 0;
      v.play().catch(() => setTimeout(res, fakeMs));
    });
  }
  // step a <video> back to 0 (clips are all-intra encoded so this is smooth)
  function playReverse(v, ok, fakeMs = 1200) {
    return new Promise(res => {
      if (!ok || !v.duration) return setTimeout(res, fakeMs);
      v.pause();
      let last = performance.now();
      (function step(now) {
        const dt = (now - last) / 1000; last = now;
        v.currentTime = Math.max(0, v.currentTime - dt * 1.5);
        v.currentTime > .04 ? requestAnimationFrame(step) : res();
      })(last);
    });
  }

  /* ---------- exterior <-> x-ray ---------- */
  async function flyIn() {
    if (state !== 'exterior' || busy) return;
    busy = true; hideCard(); state = 'flying';
    window.scrollTo({ top: 0, behavior: 'smooth' }); lock(true);
    stage.classList.add('flying');
    await playForward(vFly, flyOK);
    stage.classList.remove('flying'); stage.classList.add('deep');
    state = 'xray'; busy = false;
  }
  async function flyOut() {
    if (state !== 'xray' || busy) return;
    busy = true; state = 'flying';
    stage.classList.remove('deep'); stage.classList.add('flying');
    await playReverse(vFly, flyOK);
    stage.classList.remove('flying'); state = 'exterior'; busy = false; lock(false);
  }

  /* ---------- zones (hover cards, click to go inside) ---------- */
  function showCard(z, el) {
    const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    card.innerHTML = `<small>${z.tag}</small><b>${z.title}</b><p>${z.text}</p><em>${coarse ? 'Tap again to go inside →' : 'Click to go inside →'}</em>`;
    card.style.left = Math.min(sr.width - 320, Math.max(12, r.left - sr.left + r.width / 2 - 120)) + 'px';
    card.style.top = (r.top - sr.top > 220 ? r.top - sr.top - 150 : r.bottom - sr.top + 12) + 'px';
    card.classList.add('on');
  }
  function hideCard() { card.classList.remove('on'); previewed = null; $$('.zone').forEach(e => e.classList.remove('active')); }

  zonesEl.addEventListener('pointerover', e => {
    const el = e.target.closest('.zone'); if (!el || coarse) return;
    $$('.zone').forEach(x => x.classList.toggle('active', x === el));
    showCard(car.zones.find(z => z.id === el.dataset.id), el);
  });
  zonesEl.addEventListener('pointerleave', () => !coarse && hideCard());
  zonesEl.addEventListener('click', e => {
    const el = e.target.closest('.zone'); if (!el) return;
    if (coarse && previewed !== el.dataset.id) {
      previewed = el.dataset.id;
      $$('.zone').forEach(x => x.classList.toggle('active', x === el));
      return showCard(car.zones.find(z => z.id === el.dataset.id), el);
    }
    flyIn();
  });
  $('#enterBtn').addEventListener('click', flyIn);
  $('#extBtn').addEventListener('click', flyOut);

  /* ---------- rooms ---------- */
  async function openRoom(id) {
    const h = car.hotspots.find(x => x.id === id); if (!h || busy) return;
    busy = true; activeRoom = h; state = 'room';
    stage.classList.remove('shown'); stage.classList.add('room');
    vRoom.classList.add('on');
    let ok = true; vRoom.onerror = () => ok = false;
    vRoom.src = h.clip;
    await wait(80);
    await new Promise(res => {
      vRoom.onended = res;
      vRoom.onerror = () => setTimeout(res, 900);   // no media yet: simulate
      vRoom.currentTime = 0;
      vRoom.play().catch(() => setTimeout(res, 900));
    });
    vRoom.pause();
    $('#pTag').textContent = h.label;
    $('#pTitle').textContent = h.title;
    $('#pText').textContent = h.text;
    $('#pList').innerHTML = h.bullets.map(b => `<li>${b}</li>`).join('');
    $$('button', tabsEl).forEach(b => b.classList.toggle('on', b.dataset.id === h.id));
    stage.classList.add('shown'); busy = false;
  }
  async function leaveRoom() {
    if (state !== 'room' || busy) return;
    busy = true; stage.classList.remove('shown');
    await playReverse(vRoom, !vRoom.error && vRoom.readyState > 1);
    vRoom.classList.remove('on'); stage.classList.remove('room');
    state = 'xray'; activeRoom = null; busy = false;
  }
  hsEl.addEventListener('click', e => { const b = e.target.closest('.hs'); if (b && state === 'xray') openRoom(b.dataset.id); });
  tabsEl.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || b.dataset.id === activeRoom?.id || busy) return;
    stage.classList.remove('shown'); busy = false; await openRoom(b.dataset.id);
  });
  $('#backBtn').addEventListener('click', leaveRoom);
  // click outside the details panel / tabs closes the details
  stage.addEventListener('click', e => {
    if (state === 'room' && stage.classList.contains('shown') && !e.target.closest('.panel, .tabs, .nav, a, button')) leaveRoom();
  });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    state === 'room' ? leaveRoom() : state === 'xray' && flyOut();
  });

  /* ---------- model rail / cards / booking ---------- */
  railEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || busy) return;
    loadCar(S.cars.find(c => c.id === b.dataset.id));
  });
  $('#modelCards').addEventListener('click', e => {
    const c = e.target.closest('.mcard'); if (!c) return;
    loadCar(S.cars.find(x => x.id === c.dataset.id));
    scrollTo({ top: 0, behavior: 'smooth' });
  });
  // jumping to the booking form from inside the journey: unlock the page first
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-book]') || state === 'exterior') return;
    vRoom.pause(); vRoom.classList.remove('on'); stage.classList.remove('room', 'shown', 'flying');
    if (state === 'room') state = 'xray';
    lock(false);
  });

  /* ---------- feature carousel: arrows + drag ---------- */
  const fe = $('#features');
  const step = () => (fe.querySelector('.fcard')?.offsetWidth || 400) + 20;
  $('#fPrev').addEventListener('click', () => fe.scrollBy({ left: -step(), behavior: 'smooth' }));
  $('#fNext').addEventListener('click', () => fe.scrollBy({ left: step(), behavior: 'smooth' }));
  let drag = null;
  fe.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') drag = { x: e.clientX, s: fe.scrollLeft }; });
  addEventListener('pointermove', e => { if (drag) { fe.style.scrollSnapType = 'none'; fe.scrollLeft = drag.s - (e.clientX - drag.x); } });
  addEventListener('pointerup', () => { if (drag) { drag = null; fe.style.scrollSnapType = ''; } });

  /* ---------- form ---------- */
  const form = $('#form'), msg = $('#msg');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const bad = ['name', 'email'].filter(k => !d[k] || (k === 'email' && !/^\S+@\S+\.\S+$/.test(d[k])));
    $$('input', form).forEach(i => i.classList.toggle('bad', bad.includes(i.name)));
    if (bad.length) { msg.style.color = '#ff7a7a'; return msg.textContent = 'Please enter a valid name and email.'; }
    msg.style.color = '';
    if (S.brand.endpoint) {
      try { await fetch(S.brand.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); msg.textContent = 'Thanks! We will confirm your slot shortly.'; form.reset(); }
      catch { msg.textContent = 'Could not send. Please try again.'; }
    } else {
      location.href = `mailto:${S.brand.dealerEmail}?subject=${encodeURIComponent('Test drive: ' + d.model)}&body=${encodeURIComponent(`Name: ${d.name}\nEmail: ${d.email}\nCity: ${d.city}`)}`;
      msg.textContent = 'Opening your email app…';
    }
  });

  /* ---------- reveals + counters ---------- */
  let io;
  function observe() {
    io?.disconnect();
    io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in'); io.unobserve(en.target);
      const n = en.target.querySelector('[data-count]'); if (n) count(n);
    }), { threshold: .2 });
    $$('.rv').forEach(el => io.observe(el));
  }
  function count(el) {
    const end = +el.dataset.count, d = +el.dataset.d, s = el.dataset.s, t0 = performance.now();
    (function f(t) {
      const k = clamp((t - t0) / 1400), v = end * (1 - Math.pow(1 - k, 3));
      el.textContent = v.toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + s;
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }

  loadCar(car);
})();
