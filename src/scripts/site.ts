const WA_BASE = 'https://wa.me/905362565644';
const PHONE_DISPLAY = '0536 256 56 44';
const ADDRESS =
  'Üçevler, 11. Sk. Sanayi sitesi No:13 Blok no:42, 16270 Nilüfer/Bursa, Türkiye';

const reduceMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function waHref(text: string) {
  return `${WA_BASE}?text=${encodeURIComponent(text)}`;
}

function setPressed(buttons: HTMLButtonElement[], value: string) {
  buttons.forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.value === value ? 'true' : 'false');
  });
}

/* ---------- Progress + reveals + magnetic ---------- */
function bootChrome() {
  const bar = document.querySelector<HTMLElement>('[data-progress]');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (bar) bar.style.width = `${p}%`;
    const tilt = Math.min(1, Math.max(0, (window.scrollY - 40) / 520));
    document.documentElement.style.setProperty('--rig-tilt', String(tilt));
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (!reduceMotion()) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
  }

  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
    btn.addEventListener('pointermove', (ev) => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--mx', `${((ev.clientX - r.left) / r.width) * 100}%`);
      btn.style.setProperty('--my', `${((ev.clientY - r.top) / r.height) * 100}%`);
    });
  });
}

/* ---------- Mobile menu ---------- */
function bootMenu() {
  const menuToggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const drawer = document.querySelector<HTMLElement>('[data-drawer]');

  function setMenu(open: boolean) {
    if (!menuToggle || !drawer) return;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.classList.toggle('is-open', open);
    drawer.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }

  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    setMenu(open);
  });

  drawer?.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    if (target === drawer || target.closest('a')) setMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
  });
}

/* ---------- Dispatch console ---------- */
function bootDispatch() {
  const root = document.querySelector('[data-dispatch]');
  if (!root) return;

  const issueButtons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-group="issue"]'),
  );
  const vehicleButtons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-group="vehicle"]'),
  );
  const placeButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-group="place"]'),
  );
  const preview = root.querySelector<HTMLElement>('[data-preview]');
  const street = root.querySelector<HTMLInputElement>('[data-street]');
  const gpsBtn = root.querySelector<HTMLButtonElement>('[data-gps]');
  const gpsStatus = root.querySelector<HTMLElement>('[data-gps-status]');
  const dispatchLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(
      '[data-wa-dispatch], [data-wa-dock], [data-wa-footer], [data-wa-hero]',
    ),
  );

  let issue =
    issueButtons.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.value ||
    'Arıza';
  let vehicle =
    vehicleButtons.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.value ||
    'Binek';
  let place =
    placeButtons.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.value ||
    'Üçevler';
  let gpsLink = '';

  function buildMessage() {
    const note = street?.value.trim();
    const lines = [
      'Merhaba, Erdemir Oto Kurtarma.',
      `Durum: ${issue}`,
      `Araç: ${vehicle}`,
      `Konum: ${place}${note ? ` · ${note}` : ''}`,
    ];
    if (gpsLink) lines.push(`Harita: ${gpsLink}`);
    else lines.push('Canlı konumumu bu sohbete ekleyebilirim.');
    lines.push('Yönlendirme için dönüş rica ederim.');
    return lines.join('\n');
  }

  function syncDispatch() {
    const text = buildMessage();
    if (preview) {
      preview.style.opacity = '0.55';
      preview.textContent = text;
      requestAnimationFrame(() => {
        preview.style.opacity = '1';
      });
    }
    const href = waHref(text);
    dispatchLinks.forEach((link) => {
      if (link.hasAttribute('data-wa-hero') && !link.dataset.locked) {
        // hero keeps a short default unless user already built a dispatch
      }
      if (
        link.hasAttribute('data-wa-dispatch') ||
        link.hasAttribute('data-wa-dock') ||
        link.hasAttribute('data-wa-footer')
      ) {
        link.href = href;
      }
    });
  }

  issueButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      issue = btn.dataset.value || issue;
      setPressed(issueButtons, issue);
      syncDispatch();
    });
  });

  vehicleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      vehicle = btn.dataset.value || vehicle;
      setPressed(vehicleButtons, vehicle);
      syncDispatch();
    });
  });

  placeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      place = btn.dataset.value || place;
      setPressed(placeButtons, place);
      document
        .querySelectorAll<HTMLButtonElement>('[data-map-chip]')
        .forEach((c) =>
          c.setAttribute('aria-pressed', c.dataset.mapChip === place ? 'true' : 'false'),
        );
      highlightMap(place);
      syncDispatch();
    });
  });

  street?.addEventListener('input', () => syncDispatch());

  gpsBtn?.addEventListener('click', () => {
    if (!navigator.geolocation) {
      if (gpsStatus)
        gpsStatus.textContent =
          'Tarayıcınız konum paylaşımını desteklemiyor. WhatsApp’tan konum gönderebilirsiniz.';
      return;
    }
    if (gpsStatus) gpsStatus.textContent = 'Konum isteniyor…';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        gpsLink = `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
        if (gpsStatus)
          gpsStatus.textContent = 'Konum bağlantısı mesaja eklendi (yalnızca bu cihazda).';
        syncDispatch();
      },
      () => {
        gpsLink = '';
        if (gpsStatus)
          gpsStatus.textContent =
            'Konum izni verilmedi. Mahalle seçimi yeterli; canlı konumu WhatsApp içinden ekleyebilirsiniz.';
        syncDispatch();
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  });

  root.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const kind = btn.dataset.copy;
      const text =
        kind === 'phone' ? PHONE_DISPLAY : kind === 'address' ? ADDRESS : buildMessage();
      try {
        await navigator.clipboard.writeText(text);
        btn.classList.add('is-ok');
        const prev = btn.textContent;
        btn.textContent = 'Kopyalandı';
        setTimeout(() => {
          btn.classList.remove('is-ok');
          btn.textContent = prev;
        }, 1400);
      } catch {
        btn.textContent = 'Kopyalanamadı';
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-jump-place]').forEach((btn) => {
    btn.addEventListener('click', () => {
      place = btn.dataset.jumpPlace || place;
      setPressed(placeButtons, place);
      document
        .querySelectorAll<HTMLButtonElement>('[data-map-chip]')
        .forEach((c) =>
          c.setAttribute('aria-pressed', c.dataset.mapChip === place ? 'true' : 'false'),
        );
      highlightMap(place);
      syncDispatch();
      document.getElementById('sevk')?.scrollIntoView({
        behavior: reduceMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  });

  // expose for map
  (window as unknown as { __setDistrict?: (d: string) => void }).__setDistrict = (d: string) => {
    place = d;
    setPressed(placeButtons, place);
    syncDispatch();
  };

  syncDispatch();
}

/* ---------- Corridor map ---------- */
const PIN_TO_DISTRICT: Record<string, string> = {
  ucevler: 'Üçevler',
  ozluce: 'Özlüce',
  besevler: 'Beşevler',
  gorukle: 'Görükle',
  ihsaniye: 'İhsaniye',
  ataevler: 'Ataevler',
  cali: 'Çalı',
  hasanaga: 'Hasanağa',
  fsm: 'FSM Bulvarı',
  balat: 'Balat',
  osmangazi: 'Osmangazi',
  yildirim: 'Yıldırım',
};

const DISTRICT_TO_PIN = Object.fromEntries(
  Object.entries(PIN_TO_DISTRICT).map(([k, v]) => [v, k]),
);

function highlightMap(district: string) {
  const pinId = DISTRICT_TO_PIN[district] || 'ucevler';
  document.querySelectorAll('.pin').forEach((p) => {
    p.classList.toggle('is-active', p.getAttribute('data-pin') === pinId);
  });
  document.querySelectorAll('.arc-path').forEach((a) => {
    a.classList.toggle('is-on', a.getAttribute('data-arc') === pinId && pinId !== 'ucevler');
  });
}

function bootMap() {
  const root = document.querySelector('[data-corridor-map]');
  if (!root) return;

  const selectDistrict = (district: string) => {
    root.querySelectorAll<HTMLButtonElement>('[data-map-chip]').forEach((c) => {
      c.setAttribute('aria-pressed', c.dataset.mapChip === district ? 'true' : 'false');
    });
    highlightMap(district);
    (window as unknown as { __setDistrict?: (d: string) => void }).__setDistrict?.(district);
  };

  root.querySelectorAll<HTMLElement>('[data-pin]').forEach((pin) => {
    const activate = () => {
      const d = pin.getAttribute('data-district') || 'Üçevler';
      selectDistrict(d);
    };
    pin.addEventListener('click', activate);
    pin.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-map-chip]').forEach((chip) => {
    chip.addEventListener('click', () => {
      selectDistrict(chip.dataset.mapChip || 'Üçevler');
      document.getElementById('sevk')?.scrollIntoView({
        behavior: reduceMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  });

  highlightMap('Üçevler');
}

/* ---------- Hero canvas ---------- */
function bootHeroCanvas() {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-hero-canvas]');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;
  let raf = 0;
  let running = false;
  let mx = 0.72;
  let my = 0.42;
  let tmx = mx;
  let tmy = my;

  type Streak = {
    x: number;
    y: number;
    len: number;
    speed: number;
    w: number;
    hue: number;
    side: number;
  };
  const streaks: Streak[] = [];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, Math.floor(rect.width));
    h = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    streaks.length = 0;
    const n = Math.min(48, Math.floor(w / 28));
    for (let i = 0; i < n; i++) {
      streaks.push({
        x: Math.random() * w,
        y: h * (0.52 + Math.random() * 0.38),
        len: 40 + Math.random() * 120,
        speed: 1.2 + Math.random() * 3.4,
        w: 1 + Math.random() * 2.2,
        hue: Math.random() > 0.55 ? 210 : 72,
        side: Math.random() > 0.5 ? 1 : -1,
      });
    }
  }

  function drawStatic() {
    if (!ctx) return;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#050B14');
    g.addColorStop(0.45, '#0a1628');
    g.addColorStop(1, '#07101c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // architectural grid
    ctx.strokeStyle = 'rgba(37,117,255,0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // horizon glow
    const hg = ctx.createRadialGradient(w * 0.72, h * 0.42, 20, w * 0.72, h * 0.42, w * 0.45);
    hg.addColorStop(0, 'rgba(0,82,204,0.35)');
    hg.addColorStop(0.45, 'rgba(37,117,255,0.12)');
    hg.addColorStop(1, 'transparent');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, w, h);

    // road plane
    ctx.fillStyle = '#0b1522';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.58);
    ctx.lineTo(w, h * 0.5);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // wet sheen
    const wet = ctx.createLinearGradient(0, h * 0.55, 0, h);
    wet.addColorStop(0, 'rgba(37,117,255,0.08)');
    wet.addColorStop(0.5, 'rgba(183,240,38,0.04)');
    wet.addColorStop(1, 'rgba(5,11,20,0.5)');
    ctx.fillStyle = wet;
    ctx.fillRect(0, h * 0.55, w, h * 0.45);

    // beacon
    const bx = w * 0.78;
    const by = h * 0.36;
    const bg = ctx.createRadialGradient(bx, by, 2, bx, by, 90);
    bg.addColorStop(0, 'rgba(183,240,38,0.55)');
    bg.addColorStop(0.35, 'rgba(37,117,255,0.2)');
    bg.addColorStop(1, 'transparent');
    ctx.fillStyle = bg;
    ctx.fillRect(bx - 100, by - 100, 200, 200);
    ctx.fillStyle = '#B7F026';
    ctx.beginPath();
    ctx.arc(bx, by, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function frame(now: number) {
    if (!ctx || !running) return;
    mx += (tmx - mx) * 0.06;
    my += (tmy - my) * 0.06;
    drawStatic();

    // cursor spotlight
    const sg = ctx.createRadialGradient(mx * w, my * h, 10, mx * w, my * h, 220);
    sg.addColorStop(0, 'rgba(244,247,250,0.07)');
    sg.addColorStop(1, 'transparent');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, w, h);

    // light trails
    const t = now * 0.001;
    for (const s of streaks) {
      s.x += s.speed * s.side;
      if (s.x > w + 40) s.x = -40;
      if (s.x < -40) s.x = w + 40;
      const y = s.y + Math.sin(t * 1.4 + s.x * 0.01) * 2;
      const grad = ctx.createLinearGradient(s.x, y, s.x - s.len * s.side, y);
      if (s.hue > 100) {
        grad.addColorStop(0, 'rgba(183,240,38,0.85)');
        grad.addColorStop(1, 'transparent');
      } else {
        grad.addColorStop(0, 'rgba(37,117,255,0.9)');
        grad.addColorStop(1, 'transparent');
      }
      ctx.strokeStyle = grad;
      ctx.lineWidth = s.w;
      ctx.beginPath();
      ctx.moveTo(s.x, y);
      ctx.lineTo(s.x - s.len * s.side, y + 2);
      ctx.stroke();
    }

    // soft rain dashes
    ctx.strokeStyle = 'rgba(200,220,255,0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 40; i++) {
      const x = ((i * 97 + t * 80) % w);
      const y = ((i * 53 + t * 140) % h);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 10);
      ctx.stroke();
    }

    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduceMotion()) {
      resize();
      drawStatic();
      return;
    }
    running = true;
    resize();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  const hero = canvas.closest('.hero');
  hero?.addEventListener(
    'pointermove',
    (e) => {
      const r = canvas.getBoundingClientRect();
      tmx = (e.clientX - r.left) / r.width;
      tmy = (e.clientY - r.top) / r.height;
    },
    { passive: true },
  );

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) start();
        else stop();
      });
    },
    { threshold: 0.05 },
  );
  io.observe(canvas);

  window.addEventListener(
    'resize',
    () => {
      resize();
      if (!running) drawStatic();
    },
    { passive: true },
  );

  // quality governor: pause when tab hidden
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (canvas.getBoundingClientRect().bottom > 0) start();
  });

  resize();
  drawStatic();
  if (!reduceMotion()) start();
}

export function bootSite() {
  bootChrome();
  bootMenu();
  bootDispatch();
  bootMap();
  bootHeroCanvas();
}
