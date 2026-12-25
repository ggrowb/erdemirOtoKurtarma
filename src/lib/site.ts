export const BUSINESS_NAME =
  'ERDEMİR OTOMOTİV OTO KURTARMA & OTO ÇEKİCİ YOL YARDIM';
export const SHORT_MARK = 'ERDEMİR OTO KURTARMA';
export const ADDRESS =
  'Üçevler, 11. Sk. Sanayi sitesi No:13 Blok no:42, 16270 Nilüfer/Bursa, Türkiye';
export const ADDRESS_SHORT = 'Üçevler · Küçük Sanayi · Nilüfer / Bursa';
export const PHONE_DISPLAY = '0536 256 56 44';
export const PHONE_TEL = 'tel:+905362565644';
export const WHATSAPP_BASE = 'https://wa.me/905362565644';
export const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=ERDEM%C4%B0R+OTOMOT%C4%B0V+OTO+KURTARMA+Nil%C3%BCfer+Bursa';
export const HOURS = '7/24 açık';
export const RATING = '5,0 / 5';
export const RATING_COUNT = 2;

export const DEFAULT_WA_TEXT =
  'Merhaba, Erdemir Oto Kurtarma. Nilüfer / Bursa’da yol yardımı için yazıyorum. Konumumu paylaşacağım.';

export const ISSUES = [
  'Arıza',
  'Kaza / Hasar',
  'Akü / Takviye',
  'Lastik',
  'Otopark / Garaj Çıkışı',
  'Şehirlerarası Taşıma',
] as const;

export const VEHICLE_TYPES = [
  'Binek',
  'SUV / 4x4',
  'Hafif Ticari',
  'Motosiklet',
  'Diğer',
] as const;

export const DISTRICTS = [
  'Üçevler',
  'Özlüce',
  'Beşevler',
  'Görükle',
  'İhsaniye',
  'Ataevler',
  'Çalı',
  'Hasanağa',
  'FSM Bulvarı',
  'Balat',
  'Osmangazi',
  'Yıldırım',
] as const;

export function waUrl(text: string = DEFAULT_WA_TEXT): string {
  return `${WHATSAPP_BASE}?text=${encodeURIComponent(text)}`;
}

export function assetUrl(path: string, base = import.meta.env.BASE_URL): string {
  const clean = path.replace(/^\//, '');
  const prefix = base.endsWith('/') ? base : `${base}/`;
  return `${prefix}${clean}`;
}
