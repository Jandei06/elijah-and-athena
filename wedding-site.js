/* Elijah & Athena wedding site: replace your existing <script>...</script> block with this */
(function () {
  // ===== EDIT THESE =====
  const CONFIG = {
    // Ceremony start. Saskatchewan is UTC-6 all year. CHECK THE YEAR (see notes).
    ceremonyStart: '2027-03-13T13:00:00-06:00',
    ceremonyEnd: '2027-03-13T16:00:00-06:00',
    eventTitle: 'Elijah & Athena’s Wedding',
    location: 'Living Spirit Centre, 3018 Doan Dr., Regina, SK S4V 1M1',
    // Paste your Google Apps Script Web App URL here (see google-apps-script.gs)
    rsvpEndpoint: 'https://script.google.com/macros/s/AKfycbzdaJrL-lEpLY3lWx5NVtYCHUBJIL58U-aVNpzvapQcYh9Tx4zzPR2VlNnQxjGV-zEuJw/exec',

    // ----- Photo slideshow -----
    // Put your photos in the images/gallery/ folder and list them here, e.g.
    // photos: ['images/gallery/photo-1.jpg', 'images/gallery/photo-2.jpg'],
    // (or { src: 'images/gallery/photo-1.jpg', alt: 'Elijah and Athena at ...' } for a description)
    // Leave the list empty and the Gallery section stays hidden.
    photos: [
      'images/gallery/photo-1.jpg',
      'images/gallery/photo-2.jpg',
      'images/gallery/photo-3.jpg',
      'images/gallery/photo-4.jpg',
      'images/gallery/photo-5.jpg',
      'images/gallery/photo-6.jpg',
      'images/gallery/photo-7.jpg',
    ],
    slideSeconds: 5,

    // ----- Music (starts when the guest opens the envelope) -----
    // Spotify track ID (the part after /track/ in the link).
    spotifyTrack: '0fUB9bwvKLRpOB18YZHz5N',
    // OPTIONAL, more reliable: an MP3 you host yourself, e.g. 'music/our-song.mp3'.
    // If this is filled in it is used INSTEAD of Spotify.
    musicFile: '',
  };

  // ===== Entourage tabs (with arrow-key support) =====
  const tabs = Array.from(document.querySelectorAll('.entourage-tab'));
  const panels = Array.from(document.querySelectorAll('.entourage-panel'));
  function activateTab(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.setAttribute('tabindex', on ? '0' : '-1');
      t.classList.toggle('bg-light-primary', on);
      t.classList.toggle('text-light-on-primary', on);
      t.classList.toggle('bg-light-surface-container-lowest', !on);
      t.classList.toggle('border', !on);
      t.classList.toggle('border-light-outline-variant', !on);
      t.classList.toggle('text-light-on-surface-variant', !on);
    });
    panels.forEach((p) => (p.hidden = p.id !== tab.getAttribute('aria-controls')));
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      n.focus();
      activateTab(n);
    });
  });

  // ===== Photo slideshow (needs #gallery with #slideshow) =====
  (function () {
    const section = document.getElementById('gallery');
    const root = document.getElementById('slideshow');
    const list = (CONFIG.photos || []).map((p) => (typeof p === 'string' ? { src: p, alt: '' } : p));
    if (!section || !root || !list.length) return;
    section.hidden = false;
    const navLink = document.getElementById('nav-gallery');
    if (navLink) navLink.hidden = false;

    const track = root.querySelector('.ss-track');
    const dotsBox = root.querySelector('.ss-dots');
    const slides = list.map((p, i) => {
      const s = document.createElement('div');
      s.className = 'ss-slide';
      s.setAttribute('role', 'group');
      s.setAttribute('aria-roledescription', 'slide');
      s.setAttribute('aria-label', `${i + 1} of ${list.length}`);
      const bg = document.createElement('img');
      bg.className = 'ss-bg'; bg.alt = ''; bg.setAttribute('aria-hidden', 'true'); bg.loading = 'lazy';
      const im = document.createElement('img');
      im.className = 'ss-img'; im.alt = p.alt || 'Elijah and Athena'; im.loading = i === 0 ? 'eager' : 'lazy';
      // If a file is .jpeg / .JPG instead of .jpg, try the other spellings automatically
      const exts = ['jpg', 'jpeg', 'JPG', 'JPEG', 'png', 'PNG'];
      const base = p.src.replace(/\.[A-Za-z]+$/, '');
      let tries = 0;
      const next = () => {
        if (tries >= exts.length) { s.remove(); return; }
        const u = base + '.' + exts[tries++];
        im.src = u; bg.src = u;
      };
      im.addEventListener('error', next);
      next();
      s.append(bg, im);
      track.appendChild(s);
      return s;
    });
    const dots = list.map((_, i) => {
      const d = document.createElement('button');
      d.type = 'button'; d.className = 'ss-dot'; d.setAttribute('aria-label', `Go to photo ${i + 1}`);
      d.addEventListener('click', () => { go(i); restart(); });
      dotsBox.appendChild(d);
      return d;
    });

    let cur = 0, timer = null;
    const go = (n) => {
      cur = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === cur));
      dots.forEach((d, i) => { d.classList.toggle('is-active', i === cur); d.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
    };
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => { if (reduce || slides.length < 2 || timer) return; timer = setInterval(() => go(cur + 1), (CONFIG.slideSeconds || 5) * 1000); };
    const restart = () => { stop(); start(); };

    root.querySelector('.ss-prev').addEventListener('click', () => { go(cur - 1); restart(); });
    root.querySelector('.ss-next').addEventListener('click', () => { go(cur + 1); restart(); });
    if (slides.length < 2) root.querySelectorAll('.ss-btn, .ss-dots').forEach((el) => (el.hidden = true));
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', start);
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { go(cur - 1); restart(); }
      if (e.key === 'ArrowRight') { go(cur + 1); restart(); }
    });
    let x0 = null;
    root.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    root.addEventListener('touchend', (e) => {
      if (x0 !== null) {
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
      }
      x0 = null; start();
    }, { passive: true });
    // only run the timer while the slideshow is on screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => (en[0].isIntersecting ? start() : stop()), { threshold: 0.25 }).observe(root);
    } else start();
    go(0);
  })();

  // ===== Background music (Spotify embed, or your own MP3) =====
  const music = (function () {
    const panel = document.getElementById('music-player');
    const hideBtn = document.getElementById('music-hide');
    const fab = document.getElementById('music-fab');
    const audio = document.getElementById('bg-audio');
    const embed = document.getElementById('spotify-embed');
    if (!panel || !fab) return { play() {} };
    const useFile = !!CONFIG.musicFile && audio;
    const useSpotify = !useFile && !!CONFIG.spotifyTrack && embed;
    if (!useFile && !useSpotify) return { play() {} };

    if (useFile) {
      audio.src = CONFIG.musicFile;
      const sync = () => { fab.classList.toggle('is-playing', !audio.paused); fab.setAttribute('aria-label', audio.paused ? 'Play music' : 'Pause music'); };
      audio.addEventListener('play', sync); audio.addEventListener('pause', sync);
      fab.addEventListener('click', () => (audio.paused ? audio.play().catch(() => {}) : audio.pause()));
      return { play() { fab.hidden = false; audio.volume = 0.7; audio.play().catch(() => {}); sync(); } };
    }

    // Spotify
    let ctrl = null, wantPlay = false, loaded = false;
    const collapse = (c) => { panel.classList.toggle('is-collapsed', c); fab.hidden = !c; };
    hideBtn.addEventListener('click', () => collapse(true));
    fab.addEventListener('click', () => collapse(false));
    const load = () => {
      if (loaded) return; loaded = true;
      window.onSpotifyIframeApiReady = (API) => {
        API.createController(embed, { uri: 'spotify:track:' + CONFIG.spotifyTrack, width: '100%', height: 80 }, (c) => {
          ctrl = c;
          c.addListener('playback_update', (e) => fab.classList.toggle('is-playing', !!e.data && !e.data.isPaused));
          if (wantPlay) c.play();
        });
      };
      const s = document.createElement('script');
      s.src = 'https://open.spotify.com/embed/iframe-api/v1';
      s.async = true;
      document.body.appendChild(s);
    };
    load();
    return {
      play() {
        panel.hidden = false;
        requestAnimationFrame(() => collapse(false));
        wantPlay = true;
        if (ctrl) ctrl.play();
      },
    };
  })();

  // ===== Envelope intro (needs #envelope-intro and #envelope-open) =====
  const intro = document.getElementById('envelope-intro');
  const openBtn = document.getElementById('envelope-open');
  if (intro && openBtn) {
    const root = document.documentElement;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let opened = false;
    root.classList.add('env-lock');
    const finish = () => {
      intro.classList.add('is-gone');
      root.classList.remove('env-lock');
      window.scrollTo(0, 0);
      setTimeout(() => intro.remove(), 1200);
    };
    const open = () => {
      if (opened) return;
      opened = true;
      music.play();   // runs on the guest's tap, so browsers allow sound
      intro.classList.add('is-open');
      setTimeout(() => intro.classList.add('is-leaving'), reduce ? 100 : 2500);
      setTimeout(finish, reduce ? 300 : 3300);
    };
    openBtn.addEventListener('click', open);
    intro.addEventListener('click', open);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(); });
  }

  // ===== Countdown (needs <div id="countdown">) =====
  const cd = document.getElementById('countdown');
  if (cd) {
    const target = new Date(CONFIG.ceremonyStart).getTime();
    const box = (v, l) =>
      `<div class="flex flex-col items-center min-w-[3.25rem]"><span class="font-headline text-3xl md:text-4xl text-light-primary tabular-nums leading-none">${String(v).padStart(2, '0')}</span><span class="font-label text-[0.65rem] uppercase tracking-widest text-light-on-surface-variant pt-2">${l}</span></div>`;
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        cd.innerHTML = '<span class="font-script text-3xl text-light-secondary">Today is the day!</span>';
        return clearInterval(timer);
      }
      const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24,
        m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
      cd.innerHTML = box(d, 'Days') + box(h, 'Hours') + box(m, 'Min') + box(s, 'Sec');
    };
    const timer = setInterval(tick, 1000);
    tick();
  }

  // ===== Add to calendar (needs <button id="add-to-calendar">) =====
  const calBtn = document.getElementById('add-to-calendar');
  if (calBtn) {
    calBtn.addEventListener('click', () => {
      const f = (iso) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');
      const ics = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding//EN', 'BEGIN:VEVENT',
        `UID:${f(CONFIG.ceremonyStart)}@wedding`, `DTSTAMP:${f(new Date().toISOString())}`,
        `DTSTART:${f(CONFIG.ceremonyStart)}`, `DTEND:${f(CONFIG.ceremonyEnd)}`,
        `SUMMARY:${CONFIG.eventTitle}`, `LOCATION:${CONFIG.location.replace(/,/g, '\\,')}`,
        'END:VEVENT', 'END:VCALENDAR',
      ].join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = 'wedding.ics';
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }

  // ===== RSVP =====
  const form = document.getElementById('rsvp-form');
  const confirmation = document.getElementById('rsvp-confirmation');
  const confirmationText = document.getElementById('rsvp-confirmation-text');
  if (!form) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const btnLabel = submitBtn.querySelector('span');
  const errBox = document.createElement('p');
  errBox.setAttribute('role', 'alert');
  errBox.className = 'font-body text-body-sm text-light-error';
  errBox.hidden = true;
  submitBtn.before(errBox);

  const val = (id) => (document.getElementById(id)?.value || '').trim();

  // ----- Family members / extra guests (one email covers everyone) -----
  const MAX_GUESTS = 12;
  const partyList = document.getElementById('party-list');
  const addGuestBtn = document.getElementById('add-guest');
  const inputCls = 'w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary';
  const renumber = () => {
    partyList.querySelectorAll('.guest-row').forEach((row, i) => {
      row.querySelector('.guest-name').setAttribute('aria-label', `Guest ${i + 2} full name`);
      row.querySelector('.guest-att').setAttribute('aria-label', `Guest ${i + 2} attendance`);
      row.querySelector('.guest-remove').setAttribute('aria-label', `Remove guest ${i + 2}`);
    });
    if (addGuestBtn) addGuestBtn.hidden = partyList.children.length >= MAX_GUESTS;
  };
  const addGuest = () => {
    if (!partyList || partyList.children.length >= MAX_GUESTS) return;
    const row = document.createElement('div');
    row.className = 'guest-row flex flex-col sm:flex-row gap-gutter-sm sm:items-center';
    row.innerHTML =
      `<input type="text" class="guest-name ${inputCls} sm:flex-1" placeholder="Guest full name" autocomplete="off" maxlength="80">` +
      `<select class="guest-att ${inputCls} sm:w-52"><option value="accept">Joyfully Accepts</option><option value="decline">Regretfully Declines</option></select>` +
      `<button type="button" class="guest-remove self-end sm:self-auto shrink-0 rounded-full border border-light-outline-variant px-4 py-2 text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md uppercase tracking-wider">Remove</button>`;
    row.querySelector('.guest-remove').addEventListener('click', () => { row.remove(); renumber(); addGuestBtn?.focus(); });
    partyList.appendChild(row);
    renumber();
    row.querySelector('.guest-name').focus();
  };
  if (addGuestBtn && partyList) addGuestBtn.addEventListener('click', addGuest);
  const readGuests = () =>
    partyList
      ? Array.from(partyList.querySelectorAll('.guest-row'))
          .map((r) => ({ name: r.querySelector('.guest-name').value.trim(), attendance: r.querySelector('.guest-att').value }))
          .filter((g) => g.name)
      : [];

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.hidden = true;
    if (val('rsvp-website')) return; // honeypot: bots fill this in

    const data = {
      name: val('rsvp-name'),
      email: val('rsvp-email'),
      attendance: form.querySelector('input[name="attendance"]:checked')?.value || 'accept',
      guests: readGuests(),   // everyone else in the party; same email, separate rows in the Sheet
      message: val('rsvp-message'),
      submittedAt: new Date().toISOString(),
    };

    // Local backup so a failed send never loses a reply
    try {
      const saved = JSON.parse(localStorage.getItem('rsvps') || '[]');
      saved.push(data);
      localStorage.setItem('rsvps', JSON.stringify(saved));
    } catch (_) {}

    submitBtn.disabled = true;
    const original = btnLabel.textContent;
    btnLabel.textContent = 'Sending…';

    try {
      if (CONFIG.rsvpEndpoint) {
        // text/plain avoids a CORS preflight that Apps Script can't answer
        await fetch(CONFIG.rsvpEndpoint, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(data),
        });
      } else {
        console.warn('rsvpEndpoint is empty: RSVP saved in this browser only.');
      }
      const first = data.name.split(' ')[0] || 'friend';
      const everyone = [{ name: data.name, attendance: data.attendance }, ...data.guests];
      const going = everyone.filter((g) => g.attendance !== 'decline');
      const joinNames = (a) => a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ', and ' + a[a.length - 1];
      confirmationText.textContent = !going.length
        ? `Thank you, ${first}. You will be missed on our wedding day.`
        : everyone.length === 1
          ? `Thank you, ${first}. Your RSVP is confirmed. We can’t wait to celebrate with you.`
          : `Thank you, ${first}. We’ve saved your RSVP for ${joinNames(going.map((g) => g.name))}.`;
      form.hidden = true;
      confirmation.hidden = false;
      confirmation.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      errBox.textContent = 'Your RSVP didn’t send. Check your connection and try again.';
      errBox.hidden = false;
    } finally {
      submitBtn.disabled = false;
      btnLabel.textContent = original;
    }
  });
})();
