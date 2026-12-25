export const BUSINESS_NAME =
  'ERDEMİR OTOMOTİV OTO KURTARMA & OTO ÇEKİCİ YOL YARDIM';
export const SHORT_MARK = 'ERDEMİR OTO KURTARMA';
export const ADDRESS =
  'Üçevler, 11. Sk. Sanayi sitesi No:13 Blok no:42, 16270 Nilüfer/Bursa, Türkiye';
export const ADDRESS_SHORT = 'Üçevler, 11. Sk. Sanayi sitesi No:13 Blok no:42';
export const PHONE_DISPLAY = '0536 256 56 44';
export const PHONE_TEL = 'tel:+905362565644';
export const WHATSAPP_BASE = 'https://wa.me/905362565644';
export const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=ERDEM%C4%B0R+OTOMOT%C4%B0V+OTO+KURTARMA+Nil%C3%BCfer+Bursa';
export const RATING_VALUE = '5,0';
export const RATING_COUNT = 2;
export const HOURS_LABEL = '7/24 açık';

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

export const DISTRICTS = [
  'Üçevler',
  'Küçük Sanayi',
  'Özlüce',
  'Görükle',
  'İzmir Yolu',
  'FSM / Nilüfer',
  'Mudanya Yolu',
  'Bursa Çevre Yolu',
  'Osmangazi',
  'Yıldırım',
  'Otoyol / Diğer',
] as const;

export type ScenarioId =
  | 'ariza'
  | 'kaza'
  | 'aku'
  | 'lastik'
  | 'otopark'
  | 'sehirlerarasi';

export interface Scenario {
  id: ScenarioId;
  label: string;
  title: string;
  lead: string;
  steps: [string, string, string];
  waLead: string;
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'ariza',
    label: 'Araç Arızası',
    title: 'Yolda kalan araç — arıza',
    lead: 'Motor, şanzıman veya elektrik arızasında aracın güvenli kenara alınması önceliktir. Çekici yönlendirmesi konum ve araç tipine göre konuşulur.',
    steps: [
      'Mahalle, cadde veya bilinen bir nokta; mümkünse WhatsApp canlı konum.',
      'Araç tipi (binek / ticari) ve yürür durumda olup olmadığı.',
      'Teslim noktası: servis, otopark veya belirttiğiniz adres.',
    ],
    waLead: 'Araç arızası nedeniyle yolda kaldım.',
  },
  {
    id: 'kaza',
    label: 'Kaza ve Hasar',
    title: 'Kaza sonrası kurtarma',
    lead: 'Kaza sonrası hareket edemeyen araçlar için kurtarma talebi. Durumu net anlatmak, uygun yükleme biçiminin seçilmesine yardımcı olur.',
    steps: [
      'Kaza yeri ve trafiğe göre güvenli bekleyiş noktası.',
      'Aracın hasar durumu: yürür mü, lastikler sağlam mı, kapılar açılıyor mu.',
      'Resmi işlem / sigorta beklentisi varsa kısaca belirtin; ücret yine yönlendirme öncesinde netleşir.',
    ],
    waLead: 'Kaza / hasar sonrası araç kurtarma talebim var.',
  },
  {
    id: 'aku',
    label: 'Akü / Takviye',
    title: 'Akü bitmesi ve takviye',
    lead: 'Akü nedeniyle çalışmayan araçlarda konum paylaşımı yeterlidir. Yapılabilecek işlem, yerinde görülen duruma göre belirlenir.',
    steps: [
      'Aracın bulunduğu nokta (kapalı otopark dahil).',
      'Akünün tamamen bitip bitmediği ve daha önce denenen işlem.',
      'Çekiciye ihtiyaç olup olmadığına dair tercihiniz.',
    ],
    waLead: 'Akü / takviye için yol yardımı istiyorum.',
  },
  {
    id: 'lastik',
    label: 'Lastik Sorunu',
    title: 'Patlak veya hasarlı lastik',
    lead: 'Lastik sorunu nedeniyle yolda kaldıysanız konumunuzu iletin. Değişim veya çekici ihtiyacı görüşmede netleşir.',
    steps: [
      'Konum ve yol kenarı güvenliği.',
      'Hangi lastik / kaç lastik etkilenmiş; yedek lastik var mı.',
      'Aracı nereye götürmek istediğiniz.',
    ],
    waLead: 'Lastik sorunu nedeniyle yardıma ihtiyacım var.',
  },
  {
    id: 'otopark',
    label: 'Kapalı Otopark Çıkışı',
    title: 'Kapalı otopark ve dar alan',
    lead: 'Rampalı veya dar otopark çıkışlarında yükleme koşulları önceden konuşulur. Kat, giriş yüksekliği ve manevra alanı önemlidir.',
    steps: [
      'Otopark adı / adresi, kat ve araç yeri.',
      'Giriş yüksekliği veya rampanın dar olup olmadığı (bildiğiniz kadarıyla).',
      'Aracın tipi ve çıkış yönü tercihi.',
    ],
    waLead: 'Kapalı otoparktan araç çıkışı için yazıyorum.',
  },
  {
    id: 'sehirlerarasi',
    label: 'Şehirlerarası Taşıma',
    title: 'Şehirlerarası araç transferi',
    lead: 'Bursa dışına taşıma taleplerinde güzergâh, araç tipi ve teslim noktası paylaşılır. Ücret, bu bilgilere göre yönlendirme öncesinde konuşulur.',
    steps: [
      'Çıkış ve varış illeri / adresleri.',
      'Araç tipi ve yürür durumda olup olmadığı.',
      'Tercih edilen teslim penceresi (gün aralığı; sabit ETA verilmez).',
    ],
    waLead: 'Şehirlerarası araç taşıma talebim var.',
  },
];

export const SAFETY_STEPS = [
  {
    id: 's1',
    title: 'Güvenli kenara alın',
    body: 'Mümkünse aracı trafik akışından uzak, düz ve görünür bir noktaya çekin. Otoyolda bariyer tarafını tercih edin.',
  },
  {
    id: 's2',
    title: 'Dörtlüleri yakın',
    body: 'Dörtlü flaşörleri açın. Varsa reflektör veya uyarı üçgenini yönetmeliğe uygun mesafede yerleştirin.',
  },
  {
    id: 's3',
    title: 'Yol kenarında bekleyin',
    body: 'Mümkün olduğunca araç içinde veya bariyer tarafında, trafikten uzak durun. Geceyse ışıklandırılmış bir alan seçin.',
  },
  {
    id: 's4',
    title: 'Bilgileri hazırlayın',
    body: 'Konum, araç tipi, sorun ve teslim noktası. Ödeme biçimini ekip yola çıkmadan önce telefonda teyit edin.',
  },
] as const;

export const SERVICES = [
  {
    code: '01',
    title: 'Oto kurtarma & çekici',
    copy: 'Arızalanan veya hareket edemeyen aracınız için çekici yönlendirmesi. Konum ve araç bilgisi alındıktan sonra uygun kurtarma planı netleştirilir.',
  },
  {
    code: '02',
    title: 'Kazalı araç kurtarma',
    copy: 'Kaza sonrası yerinden alınamayan araçlar için kurtarma talebi. Durumu telefonda veya WhatsApp’ta anlatmanız doğru ekipmanın seçilmesine yardımcı olur.',
  },
  {
    code: '03',
    title: 'Kayar kasa taşıma',
    copy: 'Aracın kayar kasa ile taşınması gereken durumlar. Yükleme şekli, araç tipi ve yol koşullarına göre konuşulur.',
  },
  {
    code: '04',
    title: 'Akü & lastik yardımı',
    copy: 'Akü bitmesi veya lastik sorunu nedeniyle yolda kaldıysanız konumunuzu iletin. Yapılabilecek işlem yerinde görülen duruma göre belirlenir.',
  },
  {
    code: '05',
    title: 'Yol yardım talepleri',
    copy: 'Yakıtın bitmesi gibi yol yardım ihtiyaçlarında arayın veya yazın. Talebin karşılanıp karşılanamayacağı konum ve koşullar öğrenildikten sonra netleşir.',
  },
  {
    code: '06',
    title: 'Şehirlerarası transfer',
    copy: 'Bursa dışına araç taşıma taleplerinde güzergâh, araç tipi ve teslim noktası paylaşılır. Ücret yönlendirme öncesinde konuşulur.',
  },
] as const;

export const FAQS = [
  {
    q: '7/24 açık mısınız?',
    a: 'Evet. ERDEMİR OTOMOTİV OTO KURTARMA & OTO ÇEKİCİ YOL YARDIM, pazartesiden pazara 7/24 açıktır. Gece, hafta sonu veya resmi tatilde de 0536 256 56 44 numarasından arayabilir veya WhatsApp’tan yazabilirsiniz.',
  },
  {
    q: 'Ücret nasıl belirleniyor?',
    a: 'Sitede sabit bir tarife yoktur. Ücret; mesafe, araç tipi ve durumu, yükleme zorluğu ile teslim noktasına göre değişir. Net ücret, araç yönlendirilmeden önce telefon veya WhatsApp üzerinden paylaşılır.',
  },
  {
    q: 'Aradığımda hangi bilgileri vermeliyim?',
    a: 'Konumunuzu (mahalle, cadde, bilinen bir nokta veya canlı konum), aracın tipini, sorunun ne olduğunu ve aracı nereye götürmek istediğinizi iletmeniz yeterlidir. Plaka veya kısa bir durum notu da yönlendirmeyi kolaylaştırır.',
  },
  {
    q: 'Nilüfer ve Bursa’nın hangi bölgelerine geliyorsunuz?',
    a: 'Üs, Nilüfer Üçevler Küçük Sanayi’dedir. Üçevler, Özlüce, Görükle, İzmir Yolu, FSM / Nilüfer, Mudanya Yolu, Osmangazi, Yıldırım ve otoyol / diğer Bursa noktaları için talep oluşturabilirsiniz. Uygunluk, konumunuza göre görüşmede netleşir.',
  },
  {
    q: 'Şehirlerarası araç taşıyor musunuz?',
    a: 'Şehirlerarası çekici ve araç transferi talebi alınıyor. Çıkış ve varış noktasını, araç tipini ve aracın yürür durumda olup olmadığını yazmanız yeterlidir. Güzergâh netleşince ücret yönlendirme öncesinde konuşulur.',
  },
  {
    q: 'Yardım gelene kadar ne yapmalıyım?',
    a: 'Mümkünse aracı güvenli bir noktaya alın, dörtlüleri yakın ve trafikten uzak durun. Otoyolda iseniz bariyer tarafında bekleyin. Ödeme biçimini ve teslim noktasını, ekip yola çıkmadan önce telefonda teyit edin.',
  },
] as const;

export const PROCESS_STEPS = [
  {
    n: '01',
    title: 'Arayın veya yazın',
    body: '0536 256 56 44 numarasını arayın ya da konumunuzu WhatsApp’tan iletin.',
  },
  {
    n: '02',
    title: 'Konum ve araç',
    body: 'Bulunduğunuz nokta, araç tipi ve sorunun ne olduğu paylaşılır.',
  },
  {
    n: '03',
    title: 'Ücret ve onay',
    body: 'Mesafe ve duruma göre ücret konuşulur; onayınızdan sonra yönlendirme yapılır.',
  },
  {
    n: '04',
    title: 'Yükleme ve teslim',
    body: 'Araç uygun şekilde yüklenir ve belirlediğiniz noktaya teslim edilir.',
  },
] as const;
