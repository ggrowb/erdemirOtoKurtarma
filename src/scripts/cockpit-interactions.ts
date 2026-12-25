import { ADDRESS, DISTRICTS, PHONE_DISPLAY, PROCESS_STEPS, WHATSAPP_BASE } from '../lib/site';

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function initCockpitInteractions() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';

  // ==========================================================================
  // 1. HEADER SCROLL PROGRESS, ACTIVE NAV & MOBILE DRAWER
  // ==========================================================================
  const progressBar = document.querySelector<HTMLElement>('[data-scroll-progress]');
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  const menuToggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const drawer = document.querySelector<HTMLElement>('[data-drawer]');

  const updateGlobalScroll = () => {
    const doc = document.documentElement;
    const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
    const pct = clamp(window.scrollY / maxScroll, 0, 1);
    if (progressBar) {
      progressBar.style.transform = `scaleX(${pct.toFixed(4)})`;
    }
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    }
  };

  function setMenu(open: boolean) {
    if (!menuToggle || !drawer) return;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    drawer.classList.toggle('is-open', open);
    drawer.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }

  menuToggle?.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  drawer?.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    if (target === drawer || target.closest('a')) setMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
  });

  // Active section highlight in nav + desktop chapter rail
  const trackedIds = ['icerik', 'nasil-calisir', 'hizmetler', 'bolgeler', 'sevk', 'sss'];
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  const railLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-rail-link]'));

  const setActiveSection = (id: string) => {
    navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.navLink === id));
    railLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.railLink === id));
  };

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: '-28% 0px -52% 0px', threshold: [0.05, 0.25, 0.5] },
    );
    trackedIds.forEach((id) => {
      const el = document.getElementById(id === 'icerik' ? 'giris' : id);
      if (el) sectionObserver.observe(el);
    });
    setActiveSection('icerik');
  }

  // ==========================================================================
  // 2. SCROLL-DRIVEN + INTERACTIVE HYDRAULIC FLATBED SCHEMATIC
  // ==========================================================================
  const hydSection = document.querySelector<HTMLElement>('[data-hydraulic-section]');
  const hydBed = document.querySelector<SVGGElement>('[data-hyd-bed]');
  const hydCar = document.querySelector<SVGGElement>('[data-hyd-car]');
  const hydCable = document.querySelector<SVGLineElement>('[data-hyd-cable]');
  const hydPistonOuter = document.querySelector<SVGLineElement>('[data-hyd-piston-outer]');
  const hydPistonRod = document.querySelector<SVGLineElement>('[data-hyd-piston-rod]');
  const hydLockFrame = document.querySelector<SVGRectElement>('[data-hyd-lock-frame]');
  const hydChocks = document.querySelector<SVGGElement>('[data-hyd-chocks]');
  const hydAngleSvg = document.querySelector<SVGTextElement>('[data-hyd-angle-svg]');
  const hydStatusSvg = document.querySelector<SVGTextElement>('[data-hyd-status-svg]');
  const hydStageLabel = document.querySelector<HTMLElement>('[data-hyd-stage-label]');
  const hydStepVal = document.querySelector<HTMLElement>('[data-hyd-step-val]');
  const hydAngleVal = document.querySelector<HTMLElement>('[data-hyd-angle-val]');
  const hydWinchVal = document.querySelector<HTMLElement>('[data-hyd-winch-val]');
  const hydProgress = document.querySelector<HTMLElement>('[data-hyd-progress]');
  const hydTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hyd-tab]'));
  const hydStepCards = Array.from(document.querySelectorAll<HTMLElement>('[data-hyd-step]'));

  let manualHydOverride: number | null = null;
  let manualOverrideUntil = 0;

  const PIVOT_X = 422;
  const PIVOT_Y = 238;

  function transformAroundPivot(x: number, y: number, slideX: number, deg: number): [number, number] {
    const rad = (deg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const dx = x + slideX - PIVOT_X;
    const dy = y - PIVOT_Y;
    return [PIVOT_X + dx * cos - dy * sin, PIVOT_Y + dx * sin + dy * cos];
  }

  function applyHydraulicProgress(pRaw: number) {
    const p = clamp(pRaw, 0, 1);

    // Phase curves:
    // 0.00-0.25: Approach on asphalt
    // 0.22-0.48: Flatbed slides back + tilts to 14.5 deg
    // 0.50-0.78: Coupe pulled smoothly up ramp onto flatbed
    // 0.80-0.98: Bed retracts + flattens to 0 deg locked transport
    const openT = smoothstep(0.20, 0.46, p);
    const closeT = smoothstep(0.79, 0.96, p);
    const tiltFactor = openT * (1 - closeT);
    const tiltDeg = tiltFactor * 14.5;
    const slideX = tiltFactor * 56;

    // Bed transform: rotate around pivot, then slide along deck axis
    if (hydBed) {
      hydBed.setAttribute(
        'transform',
        `rotate(${tiltDeg.toFixed(2)} ${PIVOT_X} ${PIVOT_Y}) translate(${slideX.toFixed(2)} 0)`,
      );
    }

    // Hydraulic cylinder linked mechanically from chassis (276, 238) to bed underside (326, 224)
    const [pistonX, pistonY] = transformAroundPivot(326, 224, slideX * 0.55, tiltDeg);
    if (hydPistonOuter && hydPistonRod) {
      const midX = lerp(276, pistonX, 0.58);
      const midY = lerp(238, pistonY, 0.58);
      hydPistonOuter.setAttribute('x2', midX.toFixed(1));
      hydPistonOuter.setAttribute('y2', midY.toFixed(1));
      hydPistonRod.setAttribute('x2', pistonX.toFixed(1));
      hydPistonRod.setAttribute('y2', pistonY.toFixed(1));
    }

    // Winch origin on headboard
    const [winchX, winchY] = transformAroundPivot(246, 204, slideX, tiltDeg);

    // Coupe position & orientation
    const approachT = smoothstep(0.0, 0.24, p);
    const climbT = smoothstep(0.48, 0.78, p);
    const [deckCarX, deckCarY] = transformAroundPivot(268, 165, slideX, tiltDeg);
    const startCarX = lerp(572, 544, approachT);
    const startCarY = 225;

    const carX = lerp(startCarX, deckCarX, climbT);
    const carY = lerp(startCarY, deckCarY, climbT);
    const carAngle =
      climbT < 0.01
        ? 0
        : lerp(0, tiltDeg, smoothstep(0.0, 0.25, climbT)) * (1 - closeT) + tiltDeg * closeT;

    if (hydCar) {
      hydCar.setAttribute(
        'transform',
        `translate(${carX.toFixed(2)} ${carY.toFixed(2)}) rotate(${carAngle.toFixed(2)})`,
      );
    }

    // Winch cable visibility & attachment to coupe front tow point (local 4, 30)
    const cableAlpha = smoothstep(0.38, 0.48, p) * (1 - smoothstep(0.86, 0.94, p));
    if (hydCable) {
      const cRad = (carAngle * Math.PI) / 180;
      const towX = carX + 4 * Math.cos(cRad) - 30 * Math.sin(cRad);
      const towY = carY + 4 * Math.sin(cRad) + 30 * Math.cos(cRad);
      hydCable.setAttribute('x1', winchX.toFixed(1));
      hydCable.setAttribute('y1', winchY.toFixed(1));
      hydCable.setAttribute('x2', towX.toFixed(1));
      hydCable.setAttribute('y2', towY.toFixed(1));
      hydCable.setAttribute('opacity', cableAlpha.toFixed(2));
    }

    // Locks & secured envelope
    const lockAlpha = smoothstep(0.82, 0.95, p);
    if (hydLockFrame) hydLockFrame.setAttribute('opacity', lockAlpha.toFixed(2));
    if (hydChocks) hydChocks.setAttribute('opacity', smoothstep(0.74, 0.85, p).toFixed(2));

    // Active step index (0..3)
    const activeIdx = p < 0.26 ? 0 : p < 0.52 ? 1 : p < 0.80 ? 2 : 3;
    const stepMeta = PROCESS_STEPS[activeIdx];

    if (hydAngleSvg) hydAngleSvg.textContent = `${tiltDeg.toFixed(1)}°`;
    if (hydStatusSvg) hydStatusSvg.textContent = stepMeta.winchState;
    if (hydStageLabel) hydStageLabel.textContent = `${stepMeta.index} · ${stepMeta.tag}`;
    if (hydStepVal) hydStepVal.textContent = `${stepMeta.index} / 04`;
    if (hydAngleVal) hydAngleVal.textContent = `${tiltDeg.toFixed(0)}° ${tiltDeg > 1 ? 'RAMPA' : 'KİLİTLİ'}`;
    if (hydWinchVal) hydWinchVal.textContent = stepMeta.winchState;
    if (hydProgress) hydProgress.style.transform = `scaleX(${Math.max(0.08, p).toFixed(4)})`;

    hydTabs.forEach((tab, idx) => {
      tab.setAttribute('aria-selected', idx === activeIdx ? 'true' : 'false');
    });
    hydStepCards.forEach((card, idx) => {
      card.classList.toggle('is-active', idx === activeIdx);
    });
  }

  const updateHydraulicFromScroll = () => {
    if (!hydSection) return;
    if (manualHydOverride !== null && performance.now() < manualOverrideUntil) {
      applyHydraulicProgress(manualHydOverride);
      return;
    }
    const rect = hydSection.getBoundingClientRect();
    const scrollable = Math.max(rect.height - window.innerHeight * 0.65, 1);
    const raw = (window.innerHeight * 0.35 - rect.top) / scrollable;
    applyHydraulicProgress(clamp(raw, 0.04, 1));
  };

  const scrubToStep = (idx: number) => {
    const target = PROCESS_STEPS[idx]?.progress ?? 0.08;
    manualHydOverride = target;
    manualOverrideUntil = performance.now() + 2400;
    applyHydraulicProgress(target);
  };

  hydTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.hydTab || 0);
      scrubToStep(idx);
    });
  });

  hydStepCards.forEach((card) => {
    const activate = () => {
      const idx = Number(card.dataset.hydStep || 0);
      scrubToStep(idx);
    };
    card.addEventListener('click', activate);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  // ==========================================================================
  // 3. BENTO 3D GLASSMORPHIC SPOTLIGHT & TILT MICRO-PHYSICS
  // ==========================================================================
  const bentoCards = Array.from(document.querySelectorAll<HTMLElement>('[data-bento-card]'));
  if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    bentoCards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x.toFixed(1)}px`);
        card.style.setProperty('--my', `${y.toFixed(1)}px`);
        const nx = (x / rect.width - 0.5) * 2;
        const ny = (y / rect.height - 0.5) * 2;
        card.style.setProperty('--rx', `${(-ny * 3.2).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${(nx * 3.2).toFixed(2)}deg`);
      });

      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // ==========================================================================
  // 4. DISPATCH ASSISTANT STATE + LOCAL-ONLY GPS + CLIPBOARD COPY
  // ==========================================================================
  const vehicleButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-group="vehicle"]'));
  const issueButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-group="issue"]'));
  const placeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-group="place"]'));
  const noteInput = document.querySelector<HTMLInputElement>('[data-dispatch-note]');
  const previewEl = document.querySelector<HTMLElement>('[data-preview]');
  const previewBox = document.querySelector<HTMLElement>('[data-preview-box]');
  const summaryVehicle = document.querySelector<HTMLElement>('[data-summary-vehicle]');
  const summaryIssue = document.querySelector<HTMLElement>('[data-summary-issue]');
  const summaryPlace = document.querySelector<HTMLElement>('[data-summary-place]');
  const summaryGps = document.querySelector<HTMLElement>('[data-summary-gps]');
  const waLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(
      '[data-wa-dispatch], [data-wa-dock], [data-wa-footer], [data-wa-footer-link], [data-wa-drawer]',
    ),
  );

  let selectedVehicle =
    vehicleButtons.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.value || 'Binek / Sedan';
  let selectedIssue =
    issueButtons.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.value || 'Arıza Çekici';
  let selectedPlace =
    placeButtons.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.value || 'Üçevler';
  let noteText = '';
  let gpsCoords: { lat: number; lng: number } | null = null;

  function setPressedGroup(buttons: HTMLButtonElement[], value: string) {
    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.value === value ? 'true' : 'false');
    });
  }

  function buildDispatchMessage(): string {
    const lines = [
      'Merhaba, Erdemir Oto Kurtarma.',
      `Araç Tipi: ${selectedVehicle}`,
      `Durum: ${selectedIssue}`,
      `Bölge: ${selectedPlace}`,
    ];
    if (noteText.trim()) {
      lines.push(`Not: ${noteText.trim()}`);
    }
    if (gpsCoords) {
      const lat = gpsCoords.lat.toFixed(6);
      const lng = gpsCoords.lng.toFixed(6);
      lines.push(`GPS Konumu: https://www.google.com/maps?q=${lat},${lng}`);
    } else {
      lines.push('Canlı konumumu bu sohbete ekleyeceğim.');
    }
    lines.push('Yönlendirme ve ön ücret bilgisi için dönüş rica ederim.');
    return lines.join('\n');
  }

  let pulseTimeout = 0;
  function pulseTicket() {
    if (!previewBox || reducedMotion) return;
    previewBox.classList.remove('is-pulsing');
    void previewBox.offsetWidth;
    previewBox.classList.add('is-pulsing');
    window.clearTimeout(pulseTimeout);
    pulseTimeout = window.setTimeout(() => previewBox.classList.remove('is-pulsing'), 550);
  }

  function syncDispatch(shouldPulse = false) {
    const msg = buildDispatchMessage();
    const href = `${WHATSAPP_BASE}?text=${encodeURIComponent(msg)}`;
    if (previewEl) previewEl.textContent = msg;
    if (summaryVehicle) summaryVehicle.textContent = selectedVehicle;
    if (summaryIssue) summaryIssue.textContent = selectedIssue;
    if (summaryPlace) summaryPlace.textContent = selectedPlace;
    if (summaryGps) {
      summaryGps.textContent = gpsCoords ? 'Konum Eklendi' : 'Eklenmedi';
      summaryGps.classList.toggle('is-lime', Boolean(gpsCoords));
    }
    waLinks.forEach((a) => {
      a.href = href;
    });
    if (shouldPulse) pulseTicket();
  }

  vehicleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedVehicle = btn.dataset.value || selectedVehicle;
      setPressedGroup(vehicleButtons, selectedVehicle);
      syncDispatch(true);
    });
  });

  issueButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedIssue = btn.dataset.value || selectedIssue;
      setPressedGroup(issueButtons, selectedIssue);
      syncDispatch(true);
    });
  });

  placeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedPlace = btn.dataset.value || selectedPlace;
      setPressedGroup(placeButtons, selectedPlace);
      syncRadarToDistrict(selectedPlace);
      syncDispatch(true);
    });
  });

  noteInput?.addEventListener('input', () => {
    noteText = noteInput.value;
    syncDispatch(false);
  });

  // Bento 1-click service selection -> scroll to #sevk
  document.querySelectorAll<HTMLButtonElement>('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const svc = btn.dataset.selectService;
      if (svc) {
        selectedIssue = svc;
        setPressedGroup(issueButtons, selectedIssue);
        syncDispatch(true);
      }
      document.getElementById('sevk')?.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
    });
  });

  // Local-only GPS button (never sends coordinates to any server)
  const gpsBtn = document.querySelector<HTMLButtonElement>('[data-gps-btn]');
  const gpsBtnLabel = document.querySelector<HTMLElement>('[data-gps-btn-label]');
  const gpsClearBtn = document.querySelector<HTMLButtonElement>('[data-gps-clear]');
  const gpsStatus = document.querySelector<HTMLElement>('[data-gps-status]');

  const defaultGpsHint =
    'İsteğe bağlıdır. Konum yalnızca tarayıcınızda işlenir, hiçbir sunucuya gönderilmez; sadece WhatsApp taslağına Google Maps pini olarak eklenir.';

  gpsBtn?.addEventListener('click', () => {
    if (!('geolocation' in navigator)) {
      if (gpsStatus) {
        gpsStatus.textContent =
          'Tarayıcınız GPS konum erişimini desteklemiyor. Bölge seçimi yeterli; canlı konumu WhatsApp içinden de paylaşabilirsiniz.';
        gpsStatus.dataset.state = 'warn';
      }
      return;
    }

    gpsBtn.disabled = true;
    if (gpsBtnLabel) gpsBtnLabel.textContent = 'Konum alınıyor…';
    if (gpsStatus) {
      gpsStatus.textContent = 'Tarayıcı konum izni bekleniyor. Veri yalnızca bu cihazda mesaj metnine eklenir.';
      gpsStatus.dataset.state = 'loading';
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        gpsCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        gpsBtn.disabled = false;
        if (gpsBtnLabel) gpsBtnLabel.textContent = 'GPS Konumu Güncelle';
        if (gpsClearBtn) gpsClearBtn.hidden = false;
        if (gpsStatus) {
          gpsStatus.textContent = `Konum mesaja eklendi (${gpsCoords.lat.toFixed(5)}, ${gpsCoords.lng.toFixed(5)}). Sunucuya gönderilmez.`;
          gpsStatus.dataset.state = 'ok';
        }
        syncDispatch(true);
      },
      (err) => {
        gpsBtn.disabled = false;
        if (gpsBtnLabel) gpsBtnLabel.textContent = 'Mevcut GPS Konumunu Ekle';
        if (gpsStatus) {
          gpsStatus.dataset.state = 'warn';
          if (err.code === err.PERMISSION_DENIED) {
            gpsStatus.textContent =
              'Konum izni verilmedi. Bölge seçimiyle devam edebilir veya canlı konumu WhatsApp sohbetinden paylaşabilirsiniz.';
          } else {
            gpsStatus.textContent =
              'GPS konumu şu an alınamadı. Bölge seçimi yeterli; canlı konumu WhatsApp içinden de ekleyebilirsiniz.';
          }
        }
      },
      { enableHighAccuracy: true, timeout: 9000, maximumAge: 30000 },
    );
  });

  gpsClearBtn?.addEventListener('click', () => {
    gpsCoords = null;
    gpsClearBtn.hidden = true;
    if (gpsBtnLabel) gpsBtnLabel.textContent = 'Mevcut GPS Konumunu Ekle';
    if (gpsStatus) {
      gpsStatus.textContent = defaultGpsHint;
      gpsStatus.dataset.state = '';
    }
    syncDispatch(true);
  });

  // Clipboard copy buttons (message / phone / address)
  const copyDefaults: Record<string, { label: string; done: string; getValue: () => string }> = {
    message: {
      label: 'Mesajı Kopyala',
      done: 'Mesaj kopyalandı',
      getValue: () => buildDispatchMessage(),
    },
    phone: {
      label: 'Numarayı Kopyala',
      done: 'Numara kopyalandı',
      getValue: () => PHONE_DISPLAY,
    },
    address: {
      label: 'Adresi Kopyala',
      done: 'Adres kopyalandı',
      getValue: () => ADDRESS,
    },
  };

  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const kind = btn.dataset.copy;
      if (!kind || !copyDefaults[kind]) return;
      const cfg = copyDefaults[kind];
      const ok = await copyText(cfg.getValue());
      const labelEl = btn.querySelector<HTMLElement>(`[data-copy-label="${kind}"]`) || btn;
      btn.classList.toggle('is-copied', ok);
      labelEl.textContent = ok ? cfg.done : 'Kopyalanamadı';
      window.setTimeout(() => {
        btn.classList.remove('is-copied');
        labelEl.textContent = cfg.label;
      }, 2100);
    });
  });

  // ==========================================================================
  // 5. INTERACTIVE NİLÜFER / BURSA CORRIDOR RADAR
  // ==========================================================================
  const radarNodes = Array.from(document.querySelectorAll<SVGGElement>('[data-radar-node]'));
  const radarChips = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-radar-chip]'));
  const radarBeam = document.querySelector<SVGPathElement>('[data-radar-beam]');
  const radarReticle = document.querySelector<SVGGElement>('[data-radar-reticle]');
  const radarName = document.querySelector<HTMLElement>('[data-radar-name]');
  const radarCorridor = document.querySelector<HTMLElement>('[data-radar-corridor]');
  const radarSummary = document.querySelector<HTMLElement>('[data-radar-summary]');
  const radarApplyBtn = document.querySelector<HTMLButtonElement>('[data-radar-apply]');

  const hub = DISTRICTS.find((d) => d.isHub) || DISTRICTS[0];
  let activeRadarDistrict = hub.name;

  function syncRadarToDistrict(name: string) {
    const target = DISTRICTS.find((d) => d.name === name);
    if (!target) return;
    activeRadarDistrict = target.name;

    radarNodes.forEach((node) => {
      const isMatch = node.dataset.radarNode === target.name;
      node.classList.toggle('is-selected', isMatch);
      node.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });
    radarChips.forEach((chip) => {
      chip.setAttribute('aria-pressed', chip.dataset.radarChip === target.name ? 'true' : 'false');
    });

    if (radarReticle) {
      radarReticle.setAttribute('transform', `translate(${target.x}, ${target.y})`);
    }

    if (radarBeam) {
      if (target.isHub) {
        radarBeam.setAttribute('d', `M${hub.x} ${hub.y} L${hub.x} ${hub.y}`);
        radarBeam.style.opacity = '0';
      } else {
        const mx = (hub.x + target.x) / 2;
        const my = (hub.y + target.y) / 2 - 26;
        radarBeam.setAttribute('d', `M${hub.x} ${hub.y} Q${mx.toFixed(1)} ${my.toFixed(1)} ${target.x} ${target.y}`);
        radarBeam.style.opacity = '1';
        if (!reducedMotion) {
          const len = radarBeam.getTotalLength();
          radarBeam.style.strokeDasharray = `${len}`;
          radarBeam.style.strokeDashoffset = `${len}`;
          void radarBeam.getBoundingClientRect();
          radarBeam.style.transition = 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
          radarBeam.style.strokeDashoffset = '0';
        }
      }
    }

    if (radarName) radarName.textContent = target.name;
    if (radarCorridor) radarCorridor.textContent = target.corridor;
    if (radarSummary) radarSummary.textContent = target.summary;
  }

  function selectFromRadar(name: string) {
    syncRadarToDistrict(name);
    selectedPlace = name;
    setPressedGroup(placeButtons, selectedPlace);
    syncDispatch(false);
  }

  radarNodes.forEach((node) => {
    const pick = () => {
      const name = node.dataset.radarNode;
      if (name) selectFromRadar(name);
    };
    node.addEventListener('click', pick);
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pick();
      }
    });
  });

  radarChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const name = chip.dataset.radarChip;
      if (name) selectFromRadar(name);
    });
  });

  radarApplyBtn?.addEventListener('click', () => {
    selectedPlace = activeRadarDistrict;
    setPressedGroup(placeButtons, selectedPlace);
    syncDispatch(true);
    document.getElementById('sevk')?.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
  });

  // ==========================================================================
  // 6. SCROLL LISTENER & INITIAL SYNC
  // ==========================================================================
  let scrollTicking = false;
  const onScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      updateGlobalScroll();
      updateHydraulicFromScroll();
      scrollTicking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  // Initial render
  updateGlobalScroll();
  applyHydraulicProgress(0.42); // Show crisp hydraulic rampa open state on initial static render before scroll updates
  updateHydraulicFromScroll();
  syncRadarToDistrict('Özlüce');
  syncRadarToDistrict('Üçevler');
  syncDispatch(false);
}
