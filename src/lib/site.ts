export const BUSINESS_NAME =
  'ERDEMİR OTOMOTİV OTO KURTARMA & OTO ÇEKİCİ YOL YARDIM';
export const SHORT_MARK = 'ERDEMİR OTO KURTARMA';
export const ADDRESS =
  'Üçevler, 11. Sk. Sanayi sitesi No:13 Blok no:42, 16270 Nilüfer/Bursa, Türkiye';
export const PHONE_DISPLAY = '0536 256 56 44';
export const PHONE_TEL = 'tel:+905362565644';
export const WHATSAPP_BASE = 'https://wa.me/905362565644';
export const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=ERDEM%C4%B0R+OTOMOT%C4%B0V+OTO+KURTARMA+Nil%C3%BCfer+Bursa';

export const DEFAULT_WA_TEXT =
  'Merhaba, Erdemir Oto Kurtarma. Nilüfer / Bursa’da yol yardımı için yazıyorum. Konumumu paylaşacağım.';

export function waUrl(text: string = DEFAULT_WA_TEXT): string {
  return `${WHATSAPP_BASE}?text=${encodeURIComponent(text)}`;
}

export function assetUrl(path: string, base = import.meta.env.BASE_URL): string {
  const clean = path.replace(/^\//, '');
  const prefix = base.endsWith('/') ? base : `${base}/`;
  return `${prefix}${clean}`;
}

export interface VehicleOption {
  id: string;
  label: string;
  detail: string;
}

export const VEHICLES: VehicleOption[] = [
  { id: 'binek', label: 'Binek / Sedan', detail: 'Otomobil ve hatchback' },
  { id: 'suv', label: 'SUV / Crossover', detail: 'Yüksek şasi veya 4x4' },
  { id: 'ticari', label: 'Hafif Ticari', detail: 'Panelvan veya kamyonet' },
  { id: 'motosiklet', label: 'Motosiklet', detail: 'İki teker araç taşıma' },
];

export interface ServiceItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  copy: string;
  highlights: string[];
  span: 'wide' | 'medium' | 'third' | 'full';
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'ariza-cekici',
    code: '01 / ÇEKİCİ',
    title: 'Arıza Çekici',
    subtitle: 'Yolda kalan ve yürüyemeyen araçlar için 7/24 çekici talebi',
    copy: 'Motor, şanzıman veya elektronik arıza nedeniyle hareket edemeyen aracınız için konumunuzu paylaşın. Araç tipine ve yol koşuluna uygun yükleme biçimi görüşmede netleştirilir.',
    highlights: ['Kayar kasa yükleme seçeneği', 'Yönlendirme öncesi şeffaf ücret'],
    span: 'wide',
  },
  {
    id: 'kaza-kurtarma',
    code: '02 / KURTARMA',
    title: 'Kaza Kurtarma',
    subtitle: 'Kaza sonrası güvenli çıkarma ve servis noktasına taşıma',
    copy: 'Hasarlı veya tekerleği kilitlenmiş araçlar için kurtarma yönlendirmesi. Durumu telefonda veya WhatsApp’ta aktarmanız, doğru ekipmanla çıkılmasını sağlar.',
    highlights: ['Kontrollü vinç ve sabitleme', 'İstediğiniz servise teslim'],
    span: 'medium',
  },
  {
    id: 'aku-takviye',
    code: '03 / ENERJİ',
    title: 'Akü Takviye',
    subtitle: 'Marş basmayan araçlar için yerinde takviye talebi',
    copy: 'Akü boşalması nedeniyle yolda veya park halinde kaldıysanız konumunuzu iletin. Yerinde yapılabilecek işlem, aracın durumuna göre belirlenir.',
    highlights: ['Gece ve hafta sonu ulaşım', 'Yerinde durum değerlendirmesi'],
    span: 'third',
  },
  {
    id: 'lastik-yardim',
    code: '04 / LASTİK',
    title: 'Lastik Yardım',
    subtitle: 'Patlak veya hasarlı lastik durumlarında yol yardımı',
    copy: 'Stepne değişimi veya lastikçiye/servise çekici gerektiren durumlarda arayın. Yedek lastik durumu ve yol güvenliğine göre en uygun adım birlikte belirlenir.',
    highlights: ['Stepne veya çekici yönlendirme', 'Otoyol ve şehir içi destek'],
    span: 'third',
  },
  {
    id: 'garaj-otopark',
    code: '05 / MANEVRA',
    title: 'Garaj / Otopark Çıkışı',
    subtitle: 'Kapalı otopark ve dar girişler için ön planlamalı destek',
    copy: 'Site garajı, AVM otoparkı veya dar sokaklarda kalan araçlarda tavan yüksekliği ve eğim bilgisi önemlidir. Uygun yaklaşım şekli görüşmede netleşir.',
    highlights: ['Yükseklik ve eğim teyidi', 'Dar alan yükleme planı'],
    span: 'third',
  },
  {
    id: 'sehirlerarasi-tasima',
    code: '06 / GÜZERGÂH',
    title: 'Şehirlerarası Taşıma',
    subtitle: 'Bursa çıkışlı veya Bursa varışlı planlı araç transferi',
    copy: 'İl dışı araç nakli için çıkış noktası, varış şehri, araç tipi ve yürür durumunu paylaşmanız yeterlidir. Güzergâh ve ücret, araç yola çıkmadan önce netleştirilir.',
    highlights: ['Bursa çıkışlı ve varışlı', 'Planlı teslim koordinasyonu', 'Ön görüşmede net ücret'],
    span: 'full',
  },
];

export interface DistrictNode {
  id: string;
  name: string;
  corridor: string;
  summary: string;
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  anchor: 'start' | 'middle' | 'end';
  isHub?: boolean;
}

export const DISTRICTS: DistrictNode[] = [
  {
    id: 'ucevler',
    name: 'Üçevler',
    corridor: 'Küçük Sanayi Ana Üssü',
    summary: 'Kayıtlı merkez üs: Üçevler 11. Sk. Sanayi Sitesi. Nilüfer ve Bursa ana arterlerine doğrudan bağlantı noktası.',
    x: 300,
    y: 232,
    labelX: 300,
    labelY: 263,
    anchor: 'middle',
    isHub: true,
  },
  {
    id: 'ozluce',
    name: 'Özlüce',
    corridor: 'İzmir Yolu Batı Hattı',
    summary: 'Üçevler’in batısında, İzmir Yolu ve Ahmet Taner Kışlalı aksındaki arıza ve otopark çıkış talepleri.',
    x: 196,
    y: 210,
    labelX: 196,
    labelY: 192,
    anchor: 'middle',
  },
  {
    id: 'gorukle',
    name: 'Görükle',
    corridor: 'İzmir Yolu / Üniversite Hattı',
    summary: 'Görükle yerleşimi, üniversite çevresi ve İzmir Yolu batı çıkışı boyunca 7/24 oto kurtarma talepleri.',
    x: 86,
    y: 226,
    labelX: 86,
    labelY: 206,
    anchor: 'middle',
  },
  {
    id: 'hasanaga',
    name: 'Hasanağa',
    corridor: 'Güneybatı Sanayi Hattı',
    summary: 'Hasanağa, Kayapa ve sanayi bağlantı yollarındaki binek ve hafif ticari araç kurtarma talepleri.',
    x: 112,
    y: 332,
    labelX: 112,
    labelY: 360,
    anchor: 'middle',
  },
  {
    id: 'cali',
    name: 'Çalı',
    corridor: 'Güney Nilüfer Hattı',
    summary: 'Çalı sanayi çevresi ve güney Nilüfer yollarında arıza çekici ve kayar kasa yönlendirmesi.',
    x: 228,
    y: 326,
    labelX: 228,
    labelY: 354,
    anchor: 'middle',
  },
  {
    id: 'ataevler',
    name: 'Ataevler',
    corridor: 'Kuzey Nilüfer / İzmir Yolu',
    summary: 'Ataevler, Cumhuriyet ve Küçük Sanayi kuzey bağlantısındaki yerleşim ve cadde içi yol yardımı.',
    x: 288,
    y: 146,
    labelX: 274,
    labelY: 128,
    anchor: 'end',
  },
  {
    id: 'balat',
    name: 'Balat',
    corridor: 'Mudanya Yolu / Çevre Yolu',
    summary: 'Balat, Mudanya Yolu ve Bursa Çevre Yolu kuzey bağlantı kavşakları için 7/24 yönlendirme.',
    x: 344,
    y: 72,
    labelX: 344,
    labelY: 52,
    anchor: 'middle',
  },
  {
    id: 'besevler',
    name: 'Beşevler',
    corridor: 'Doğu Nilüfer İç Hattı',
    summary: 'Beşevler, Konak ve çevre bulvarlarda akü, lastik ve çekici ihtiyaçları için hızlı iletişim.',
    x: 374,
    y: 266,
    labelX: 374,
    labelY: 294,
    anchor: 'middle',
  },
  {
    id: 'ihsaniye',
    name: 'İhsaniye',
    corridor: 'Nilüfer Merkez Aksı',
    summary: 'İhsaniye, Karaman ve bağlantı caddelerinde günün her saati oto kurtarma ve otopark çıkışı.',
    x: 398,
    y: 184,
    labelX: 398,
    labelY: 166,
    anchor: 'middle',
  },
  {
    id: 'fsm',
    name: 'FSM',
    corridor: 'Fatih Sultan Mehmet Bulvarı',
    summary: 'FSM Bulvarı ve çevresindeki yoğun trafik noktalarında güvenli araç çekme ve yol yardımı.',
    x: 422,
    y: 118,
    labelX: 436,
    labelY: 114,
    anchor: 'start',
  },
  {
    id: 'osmangazi',
    name: 'Osmangazi',
    corridor: 'Bursa Merkez / Ankara Yolu',
    summary: 'Osmangazi merkez mahalleleri, İstanbul Yolu ve ana şehir geçişleri için 7/24 çekici talebi.',
    x: 516,
    y: 176,
    labelX: 516,
    labelY: 156,
    anchor: 'middle',
  },
  {
    id: 'yildirim',
    name: 'Yıldırım',
    corridor: 'Doğu Bursa / Ankara Yolu',
    summary: 'Yıldırım ilçesi ve Ankara Yolu doğu bağlantısındaki araç kurtarma ve transfer talepleri.',
    x: 616,
    y: 214,
    labelX: 616,
    labelY: 244,
    anchor: 'middle',
  },
];

export const ASSISTANT_DISTRICTS: string[] = [
  ...DISTRICTS.map((d) => d.name),
  'Diğer / Otoyol',
];

export interface ProcessStep {
  index: string;
  tag: string;
  title: string;
  copy: string;
  bedAngle: string;
  winchState: string;
  progress: number;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    index: '01',
    tag: 'İLK TEMAS',
    title: 'Arayın veya WhatsApp’tan Konum Paylaşın',
    copy: '0536 256 56 44 hattını arayın ya da aşağıdaki senaryo asistanıyla tek dokunuşta WhatsApp mesajınızı hazırlayıp gönderin.',
    bedAngle: '0° KİLİTLİ',
    winchState: 'BEKLEMEDE',
    progress: 0.08,
  },
  {
    index: '02',
    tag: 'DURUM ANALİZİ',
    title: 'Araç Tipi ve Yükleme Koşulunu Netleştirin',
    copy: 'Bulunduğunuz bölge, aracın modeli, yürür durumu ve kaza veya otopark gibi detaylar görüşmede alınır; doğru ekipman planlanır.',
    bedAngle: '14° RAMPA',
    winchState: 'HALAT BAĞLI',
    progress: 0.42,
  },
  {
    index: '03',
    tag: 'ŞEFFAF ONAY',
    title: 'Yönlendirme Öncesinde Net Ücret Alın',
    copy: 'Mesafe, araç durumu ve teslim noktasına göre ücret önceden paylaşılır. Onayınız alındıktan sonra yönlendirme başlatılır.',
    bedAngle: '14° ÇEKİŞ',
    winchState: 'VİNÇ AKTİF',
    progress: 0.72,
  },
  {
    index: '04',
    tag: 'GÜVENLİ TESLİM',
    title: 'Kontrollü Yükleme ve Hedefe Ulaştırma',
    copy: 'Aracınız uygun sabitleme düzeniyle yüklenir ve belirlediğiniz servis, sanayi veya adres noktasına güvenle teslim edilir.',
    bedAngle: '0° SABİT',
    winchState: 'TEKER KİLİTLİ',
    progress: 0.98,
  },
];

export const PRICING_FACTORS = [
  {
    code: '01',
    title: 'Mesafe ve Güzergâh',
    copy: 'Aracın alınacağı nokta ile teslim edileceği adres arasındaki mesafe ve şehir içi / şehir dışı hat yapısı.',
  },
  {
    code: '02',
    title: 'Araç Tipi ve Durumu',
    copy: 'Binek, SUV, hafif ticari veya motosiklet olması; direksiyon, tekerlek ve şanzımanın yürür durumu.',
  },
  {
    code: '03',
    title: 'Yükleme Koşulu',
    copy: 'Açık yol kenarı, kaza sonrası çıkarma, eğimli rampa veya kapalı otopark gibi saha özellikleri.',
  },
  {
    code: '04',
    title: 'Teslim Noktası',
    copy: 'Sanayi servisi, yetkili servis, otopark veya şehir dışı teslim tercihi ekip çıkmadan önce netleşir.',
  },
];

export const FAQS = [
  {
    q: '7/24 açık mısınız?',
    a: 'Evet. ERDEMİR OTOMOTİV OTO KURTARMA & OTO ÇEKİCİ YOL YARDIM, pazartesiden pazara 7/24 açıktır. Gece, hafta sonu veya resmi tatilde de 0536 256 56 44 numarasından arayabilir veya WhatsApp’tan yazabilirsiniz.',
  },
  {
    q: 'Ücret nasıl belirleniyor?',
    a: 'Sitede sabit bir tarife, paket veya tahmini fiyat yazılmaz. Ücret; mesafe, araç tipi ve durumu, yükleme zorluğu ile teslim noktasına göre değişir. Net ücret, araç yönlendirilmeden önce telefon veya WhatsApp üzerinden paylaşılır.',
  },
  {
    q: 'Aradığımda hangi bilgileri vermeliyim?',
    a: 'Konumunuzu (mahalle, cadde, bilinen bir nokta veya WhatsApp canlı konumu), aracın tipini, sorunun ne olduğunu ve aracı nereye götürmek istediğinizi iletmeniz yeterlidir. Kısa bir durum notu yönlendirmeyi kolaylaştırır.',
  },
  {
    q: 'Nilüfer ve Bursa’nın hangi bölgelerine geliyorsunuz?',
    a: 'Kayıtlı üs Nilüfer Üçevler Küçük Sanayi’dedir. Üçevler, Özlüce, Beşevler, Görükle, İhsaniye, Ataevler, Çalı, Hasanağa, Balat, FSM, Osmangazi, Yıldırım ve çevre yollar için talep oluşturabilirsiniz. Uygunluk, konumunuza göre görüşmede netleşir.',
  },
  {
    q: 'Şehirlerarası araç taşıyor musunuz?',
    a: 'Evet, şehirlerarası çekici ve araç transferi talebi alınıyor. Çıkış ve varış noktasını, araç tipini ve aracın yürür durumda olup olmadığını iletmeniz yeterlidir. Güzergâh netleşince ücret yönlendirme öncesinde konuşulur.',
  },
  {
    q: 'Yardım gelene kadar yol güvenliği için ne yapmalıyım?',
    a: 'Mümkünse aracı güvenli bir noktaya alın, dörtlüleri yakın ve trafik akışından uzak durun. Otoyolda veya çevre yolundaysanız bariyer arkasında bekleyin. Teslim noktasını ve ödeme biçimini ekip yola çıkmadan önce teyit edin.',
  },
];
