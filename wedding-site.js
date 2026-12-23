/* Elijah & Athena wedding site: replace your existing <script>...</script> block with this */
(function () {
  // ===== EDIT THESE =====
  const CONFIG = {
    // Ceremony start. Saskatchewan is UTC-6 all year. CHECK THE YEAR (see notes).
    ceremonyStart: '2027-03-13T13:00:00-06:00',
    ceremonyEnd: '2027-03-13T16:00:00-06:00',
    eventTitle: 'Elijah & Athena’s Wedding',
    location: 'Living Spirit Centre, 3018 Dog River Avenue, Regina, SK S4V 1M1',
    // Paste your Google Apps Script Web App URL here (see google-apps-script.gs)
    rsvpEndpoint: 'https://script.google.com/macros/s/AKfycbzdaJrL-lEpLY3lWx5NVtYCHUBJIL58U-aVNpzvapQcYh9Tx4zzPR2VlNnQxjGV-zEuJw/exec',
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

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.hidden = true;
    if (val('rsvp-website')) return; // honeypot: bots fill this in

    const data = {
      name: val('rsvp-name'),
      email: val('rsvp-email'),
      attendance: form.querySelector('input[name="attendance"]:checked')?.value || 'accept',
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
      confirmationText.textContent =
        data.attendance === 'decline'
          ? `Thank you, ${first}. You will be missed on our wedding day.`
          : `Thank you, ${first}. Your RSVP is confirmed. We can’t wait to celebrate with you.`;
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
