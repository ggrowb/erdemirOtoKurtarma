const WA_BASE = 'https://wa.me/905362565644';
const PHONE_DISPLAY = '0536 256 56 44';
const ADDRESS =
  'Üçevler, 11. Sk. Sanayi sitesi No:13 Blok no:42, 16270 Nilüfer/Bursa, Türkiye';
const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=ERDEM%C4%B0R+OTOMOT%C4%B0V+OTO+KURTARMA+Nil%C3%BCfer+Bursa';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

const issueButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-group="issue"]'));
const vehicleButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-group="vehicle"]'));
const placeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-group="place"]'));
const preview = document.querySelector<HTMLElement>('[data-preview]');
const noteField = document.querySelector<HTMLTextAreaElement>('[data-note]');
const gpsBtn = document.querySelector<HTMLButtonElement>('[data-gps]');
const gpsStatus = document.querySelector<HTMLElement>('[data-gps-status]');
const waDispatch = document.querySelector<HTMLAnchorElement>('[data-wa-dispatch]');
const liveCopy = document.querySelector<HTMLElement>('[data-live-copy]');
const checkButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-check]'));
const checkCount = document.querySelector<HTMLElement>('[data-check-count]');
const checkBar = document.querySelector<HTMLElement>('[data-check-bar]');
const menuToggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const menuClose = document.querySelector<HTMLButtonElement>('[data-menu-close]');
const drawer = document.querySelector<HTMLElement>('[data-drawer]');
const progress = document.querySelector<HTMLElement>('[data-progress]');

let issue = issueButtons.find((btn) => btn.getAttribute('aria-pressed') === 'true')?.dataset.value || 'Araç Arızası';
let vehicle = vehicleButtons.find((btn) => btn.getAttribute('aria-pressed') === 'true')?.dataset.value || 'Binek';
let place = placeButtons.find((btn) => btn.getAttribute('aria-pressed') === 'true')?.dataset.value || 'Üçevler';
let gpsLink = '';

function waHref(text: string) {
  return `${WA_BASE}?text=${encodeURIComponent(text)}`;
}

function buildMessage() {
  const note = noteField?.value.trim();
  const lines = [
    'Merhaba, Erdemir Oto Kurtarma.',
    `İhtiyaç: ${issue}`,
    `Araç: ${vehicle}`,
    `Bölge: ${place}`,
  ];
  if (note) lines.push(`Not: ${note}`);
  if (gpsLink) lines.push(`Canlı konum: ${gpsLink}`);
  else lines.push('Canlı konumumu bu sohbete ekleyeceğim.');
  lines.push('Yönlendirme için dönüş rica ederim.');
  return lines.join('\n');
}

function setPressed(buttons: HTMLButtonElement[], value: string) {
  buttons.forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.value === value ? 'true' : 'false');
  });
}

function syncDispatch() {
  const text = buildMessage();
  if (preview) preview.textContent = text;
  if (waDispatch) waDispatch.href = waHref(text);
}

async function copyText(text: string, ok = 'Kopyalandı') {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  if (liveCopy) liveCopy.textContent = ok;
}

function bindGroup(
  buttons: HTMLButtonElement[],
  setter: (value: string) => void,
) {
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.value;
      if (!value) return;
      setter(value);
      setPressed(buttons, value);
      syncDispatch();
    });
  });
}

bindGroup(issueButtons, (value) => {
  issue = value;
});
bindGroup(vehicleButtons, (value) => {
  vehicle = value;
});
bindGroup(placeButtons, (value) => {
  place = value;
});

noteField?.addEventListener('input', syncDispatch);

gpsBtn?.addEventListener('click', () => {
  if (!navigator.geolocation) {
    if (gpsStatus) gpsStatus.textContent = 'Bu tarayıcı konum paylaşımını desteklemiyor. Bölge seçerek devam edebilirsiniz.';
    return;
  }
  if (gpsStatus) gpsStatus.textContent = 'Konum isteniyor. İzin yalnızca bu cihazda kalır.';
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude.toFixed(6);
      const lng = pos.coords.longitude.toFixed(6);
      gpsLink = `https://maps.google.com/?q=${lat},${lng}`;
      if (gpsStatus) gpsStatus.textContent = 'Konum bağlantısı mesaja eklendi. Göndermeden önce kontrol edin.';
      syncDispatch();
    },
    () => {
      gpsLink = '';
      if (gpsStatus) gpsStatus.textContent = 'Konum alınamadı. Bölge seçerek veya WhatsApp içinden konum göndererek devam edin.';
      syncDispatch();
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
  );
});

document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const kind = btn.dataset.copy;
    if (kind === 'phone') copyText(PHONE_DISPLAY, 'Numara kopyalandı');
    if (kind === 'address') copyText(ADDRESS, 'Adres kopyalandı');
    if (kind === 'message') copyText(buildMessage(), 'Mesaj kopyalandı');
    if (kind === 'maps') copyText(MAPS_URL, 'Harita bağlantısı kopyalandı');
  });
});

document.querySelectorAll<HTMLButtonElement>('[data-jump-place]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const value = btn.dataset.jumpPlace;
    if (!value) return;
    place = value;
    setPressed(placeButtons, place);
    syncDispatch();
    document.getElementById('sevk')?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  });
});

function syncChecks() {
  const done = checkButtons.filter((btn) => btn.getAttribute('aria-pressed') === 'true').length;
  if (checkCount) checkCount.textContent = `${done} / ${checkButtons.length}`;
  if (checkBar) checkBar.style.width = `${(done / Math.max(checkButtons.length, 1)) * 100}%`;
}

checkButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') === 'true';
    btn.setAttribute('aria-pressed', on ? 'false' : 'true');
    syncChecks();
  });
});

function setMenu(open: boolean) {
  if (!menuToggle || !drawer) return;
  menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  drawer.classList.toggle('is-open', open);
  drawer.hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
  const label = menuToggle.querySelector('.visually-hidden');
  if (label) label.textContent = open ? 'Menüyü kapat' : 'Menüyü aç';
}

menuToggle?.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  setMenu(open);
});

menuClose?.addEventListener('click', () => setMenu(false));

drawer?.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  if (target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenu(false);
});

function onScroll() {
  if (!progress) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? window.scrollY / max : 0;
  progress.style.transform = `scaleX(${Math.min(Math.max(ratio, 0), 1)})`;
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (!reduceMotion) {
  const reveals = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 },
  );
  reveals.forEach((el) => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
}

syncDispatch();
syncChecks();
