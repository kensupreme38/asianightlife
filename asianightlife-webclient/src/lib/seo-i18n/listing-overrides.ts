import type { LocaleSEOMap } from "./types";

type L = "vi" | "zh" | "ko" | "ja" | "th" | "id" | "ru";
const LOCALES: L[] = ["vi", "zh", "ko", "ja", "th", "id", "ru"];

/** Localized place names used in listing headings ("Venues in {city}"). */
export const PLACE_NAMES: Record<string, Record<L, string>> = {
  Singapore: { vi: "Singapore", zh: "新加坡", ko: "싱가포르", ja: "シンガポール", th: "สิงคโปร์", id: "Singapura", ru: "Сингапур" },
  "Ho Chi Minh City": { vi: "TP.HCM", zh: "胡志明市", ko: "호치민", ja: "ホーチミン", th: "โฮจิมินห์", id: "Ho Chi Minh City", ru: "Хошимин" },
  "Ho Chi Minh": { vi: "TP.HCM", zh: "胡志明市", ko: "호치민", ja: "ホーチミン", th: "โฮจิมินห์", id: "Ho Chi Minh City", ru: "Хошимин" },
  Bangkok: { vi: "Bangkok", zh: "曼谷", ko: "방콕", ja: "バンコク", th: "กรุงเทพฯ", id: "Bangkok", ru: "Бангкок" },
  "Kuala Lumpur": { vi: "Kuala Lumpur", zh: "吉隆坡", ko: "쿠알라룸푸르", ja: "クアラルンプール", th: "กัวลาลัมเปอร์", id: "Kuala Lumpur", ru: "Куала-Лумпур" },
  "Johor Bahru": { vi: "Johor Bahru", zh: "新山", ko: "조호르바루", ja: "ジョホールバル", th: "ยะโฮร์บาห์รู", id: "Johor Bahru", ru: "Джохор-Бару" },
  Kuching: { vi: "Kuching", zh: "古晋", ko: "쿠칭", ja: "クチン", th: "กูชิง", id: "Kuching", ru: "Кучинг" },
  "Kota Kinabalu": { vi: "Kota Kinabalu", zh: "亚庇", ko: "코타키나발루", ja: "コタキナバル", th: "โกตาคินาบาลู", id: "Kota Kinabalu", ru: "Кота-Кинабалу" },
  Hanoi: { vi: "Hà Nội", zh: "河内", ko: "하노이", ja: "ハノイ", th: "ฮานอย", id: "Hanoi", ru: "Ханой" },
  "Phnom Penh": { vi: "Phnom Penh", zh: "金边", ko: "프놈펜", ja: "プノンペン", th: "พนมเปญ", id: "Phnom Penh", ru: "Пномпень" },
  "Da Nang": { vi: "Đà Nẵng", zh: "岘港", ko: "다낭", ja: "ダナン", th: "ดานัง", id: "Da Nang", ru: "Дананг" },
  Vietnam: { vi: "Việt Nam", zh: "越南", ko: "베트남", ja: "ベトナム", th: "เวียดนาม", id: "Vietnam", ru: "Вьетнам" },
  Thailand: { vi: "Thái Lan", zh: "泰国", ko: "태국", ja: "タイ", th: "ไทย", id: "Thailand", ru: "Таиланд" },
  Malaysia: { vi: "Malaysia", zh: "马来西亚", ko: "말레이시아", ja: "マレーシア", th: "มาเลเซีย", id: "Malaysia", ru: "Малайзия" },
  Cambodia: { vi: "Campuchia", zh: "柬埔寨", ko: "캄보디아", ja: "カンボジア", th: "กัมพูชา", id: "Kamboja", ru: "Камбоджа" },
};

export function localizedPlaceName(name: string, locale: string): string {
  if (locale === "en") return name;
  return PLACE_NAMES[name]?.[locale as L] ?? name;
}

const CATEGORY_NAMES: Record<string, Record<L, string>> = {
  ktv: { vi: "KTV & Karaoke", zh: "KTV与卡拉OK", ko: "KTV & 노래방", ja: "KTV & カラオケ", th: "KTV & คาราโอเกะ", id: "KTV & Karaoke", ru: "KTV и караоке" },
  nightclub: { vi: "Club & Nightclub", zh: "夜店与俱乐部", ko: "나이트클럽", ja: "ナイトクラブ", th: "ไนท์คลับ", id: "Klub Malam", ru: "Ночные клубы" },
  "live-house": { vi: "Live House & Beer Club", zh: "Live House与啤酒俱乐部", ko: "라이브 하우스 & 비어 클럽", ja: "ライブハウス & ビアクラブ", th: "ไลฟ์เฮาส์ & เบียร์คลับ", id: "Live House & Beer Club", ru: "Лайв-хаусы и бир-клабы" },
  pub: { vi: "Pub & Bar", zh: "酒吧Pub", ko: "펍 & 바", ja: "パブ & バー", th: "ผับ & บาร์", id: "Pub & Bar", ru: "Пабы и бары" },
  lounge: { vi: "Lounge & Speakeasy", zh: "酒廊与Speakeasy酒吧", ko: "라운지 & 스피크이지 바", ja: "ラウンジ & スピークイージーバー", th: "เลานจ์ & สปีกอีซี่บาร์", id: "Lounge & Speakeasy Bar", ru: "Лаунжи и спикизи-бары" },
  "sky-bar": { vi: "Sky Bar", zh: "高空酒吧Sky Bar", ko: "스카이 바", ja: "スカイバー", th: "สกายบาร์", id: "Sky Bar", ru: "Скай-бары" },
  "night-market": { vi: "Chợ đêm", zh: "夜市", ko: "야시장", ja: "ナイトマーケット", th: "ตลาดกลางคืน", id: "Pasar Malam", ru: "Ночные рынки" },
  spa: { vi: "Spa", zh: "水疗Spa", ko: "스파", ja: "スパ", th: "สปา", id: "Spa", ru: "Спа" },
  massage: { vi: "Massage", zh: "按摩", ko: "마사지", ja: "マッサージ", th: "นวด", id: "Pijat", ru: "Массаж" },
  hotel: { vi: "Khách sạn", zh: "酒店", ko: "호텔", ja: "ホテル", th: "โรงแรม", id: "Hotel", ru: "Отели" },
  restaurants: { vi: "Nhà hàng", zh: "餐厅", ko: "레스토랑", ja: "レストラン", th: "ร้านอาหาร", id: "Restoran", ru: "Рестораны" },
  breakfast: { vi: "Ăn sáng", zh: "早餐", ko: "아침 식사", ja: "朝食", th: "อาหารเช้า", id: "Sarapan", ru: "Завтраки" },
  supper: { vi: "Ăn khuya", zh: "深夜宵夜", ko: "심야 식사", ja: "深夜の食事", th: "อาหารมื้อดึก", id: "Makan Larut Malam", ru: "Поздний ужин" },
};

export function localizedCategoryName(slug: string, fallback: string, locale: string): string {
  if (locale === "en") return fallback;
  return CATEGORY_NAMES[slug]?.[locale as L] ?? fallback;
}

type CatText = { subtitle: string; intro: (label: string) => string; desc: (label: string) => string; titleSuffix: string };

const CAT_TEXT: Record<L, CatText> = {
  vi: {
    subtitle: "Địa điểm đã xác minh • Đặt qua WhatsApp",
    intro: (l) => `Khám phá ${l} tại Singapore, Việt Nam, Thái Lan và Malaysia trên Asia Night Life: xem địa chỉ, giờ mở cửa, mức giá tham khảo và đặt chỗ qua concierge WhatsApp 24/7.`,
    desc: (l) => `Danh sách ${l} đã xác minh tại Singapore, Việt Nam, Thái Lan và Malaysia. So sánh địa chỉ, giờ mở cửa, giá tham khảo và đặt qua WhatsApp.`,
    titleSuffix: "Châu Á",
  },
  zh: {
    subtitle: "认证场所 • WhatsApp预订",
    intro: (l) => `在 Asia Night Life 浏览新加坡、越南、泰国和马来西亚的${l}，查看地址、营业时间与参考价格，并通过24/7 WhatsApp礼宾预订。`,
    desc: (l) => `新加坡、越南、泰国和马来西亚的认证${l}列表，比较地址、营业时间与参考价格，WhatsApp快速预订。`,
    titleSuffix: "亚洲",
  },
  ko: {
    subtitle: "검증된 업소 • WhatsApp 예약",
    intro: (l) => `Asia Night Life에서 싱가포르, 베트남, 태국, 말레이시아의 ${l} 정보를 확인하세요. 주소, 영업시간, 참고 가격을 비교하고 24시간 WhatsApp 컨시어지로 예약할 수 있습니다.`,
    desc: (l) => `싱가포르, 베트남, 태국, 말레이시아의 검증된 ${l} 목록. 주소, 영업시간, 참고 가격을 비교하고 WhatsApp으로 예약하세요.`,
    titleSuffix: "아시아",
  },
  ja: {
    subtitle: "認証済み店舗 • WhatsApp予約",
    intro: (l) => `Asia Night Lifeでシンガポール、ベトナム、タイ、マレーシアの${l}を探せます。住所・営業時間・料金目安を確認し、24時間対応のWhatsAppコンシェルジュで予約できます。`,
    desc: (l) => `シンガポール、ベトナム、タイ、マレーシアの認証済み${l}一覧。住所・営業時間・料金目安を比較してWhatsAppで予約。`,
    titleSuffix: "アジア",
  },
  th: {
    subtitle: "ร้านที่ตรวจสอบแล้ว • จองผ่าน WhatsApp",
    intro: (l) => `ค้นหา${l}ในสิงคโปร์ เวียดนาม ไทย และมาเลเซียบน Asia Night Life ดูที่อยู่ เวลาเปิด-ปิด ราคาโดยประมาณ และจองผ่านคอนเซียร์จ WhatsApp ตลอด 24 ชั่วโมง`,
    desc: (l) => `รวม${l}ที่ตรวจสอบแล้วในสิงคโปร์ เวียดนาม ไทย และมาเลเซีย เปรียบเทียบที่อยู่ เวลาเปิด และราคา พร้อมจองผ่าน WhatsApp`,
    titleSuffix: "เอเชีย",
  },
  id: {
    subtitle: "Venue terverifikasi • Booking via WhatsApp",
    intro: (l) => `Temukan ${l} di Singapura, Vietnam, Thailand, dan Malaysia di Asia Night Life: lihat alamat, jam buka, perkiraan harga, dan booking lewat concierge WhatsApp 24/7.`,
    desc: (l) => `Daftar ${l} terverifikasi di Singapura, Vietnam, Thailand, dan Malaysia. Bandingkan alamat, jam buka, perkiraan harga, dan booking via WhatsApp.`,
    titleSuffix: "Asia",
  },
  ru: {
    subtitle: "Проверенные заведения • Бронирование в WhatsApp",
    intro: (l) => `Найдите варианты «${l}» в Сингапуре, Вьетнаме, Таиланде и Малайзии на Asia Night Life: адреса, часы работы, ориентировочные цены и бронирование через консьержа в WhatsApp 24/7.`,
    desc: (l) => `Проверенные заведения категории «${l}» в Сингапуре, Вьетнаме, Таиланде и Малайзии. Сравните адреса, часы работы и цены, бронируйте через WhatsApp.`,
    titleSuffix: "Азии",
  },
};

/** Categories whose non-vi translations were generated from an English template. */
const TEMPLATE_CATEGORY_SLUGS = ["live-house", "pub", "lounge", "sky-bar", "night-market", "spa", "massage", "hotel", "restaurants", "breakfast", "supper"];

export const CATEGORY_TEXT_OVERRIDES: Record<string, LocaleSEOMap> = {};
for (const slug of TEMPLATE_CATEGORY_SLUGS) {
  const map: LocaleSEOMap = {};
  for (const loc of LOCALES) {
    const label = CATEGORY_NAMES[slug][loc];
    const t = CAT_TEXT[loc];
    const title = loc === "ru" ? `${label} ${t.titleSuffix}` : loc === "zh" || loc === "ja" ? `${t.titleSuffix}${label}` : `${label} ${t.titleSuffix}`;
    map[loc] = {
      seoTitle: `${title} | Asia Night Life`,
      seoDescription: t.desc(label),
      seoKeywords: [label],
      heroTitle: label,
      heroSubtitle: t.subtitle,
      intro: t.intro(label),
      faqs: [],
    };
  }
  CATEGORY_TEXT_OVERRIDES[slug] = map;
}

type CityText = { seoTitle: string; seoDescription: string; heroTitle: string; heroSubtitle: string; intro: string };

export const PHNOM_PENH_OVERRIDES: LocaleSEOMap = {
  vi: { seoTitle: "Ăn Chơi Phnom Penh – KTV, Khách sạn & Club tại Campuchia | Asia Night Life", seoDescription: "Khám phá nightlife Phnom Penh, Campuchia: khách sạn, KTV và club đã xác minh, đặt chỗ qua concierge WhatsApp 24/7 của Asia Night Life.", seoKeywords: ["nightlife phnom penh", "ktv phnom penh", "campuchia nightlife"], heroTitle: "Ăn Chơi Phnom Penh", heroSubtitle: "Ven sông • Tổ hợp giải trí • KTV", intro: "Phnom Penh có lounge ven sông, tổ hợp giải trí và KTV tại trung tâm Campuchia. Đặt chỗ tại các địa điểm đã xác minh cùng Asia Night Life.", faqs: [] },
  zh: { seoTitle: "金边夜生活 – 柬埔寨KTV、酒店与夜店 | Asia Night Life", seoDescription: "探索柬埔寨金边夜生活：认证酒店、KTV包厢与夜店，通过Asia Night Life 24/7 WhatsApp礼宾预订。", seoKeywords: ["金边夜生活", "金边KTV", "柬埔寨夜生活"], heroTitle: "金边夜生活", heroSubtitle: "河畔 • 综合娱乐度假村 • KTV", intro: "金边位于柬埔寨中心，拥有河畔酒廊、综合娱乐度假村和KTV。通过Asia Night Life预订认证场所。", faqs: [] },
  ko: { seoTitle: "프놈펜 나이트라이프 – 캄보디아 KTV·호텔·클럽 | Asia Night Life", seoDescription: "캄보디아 프놈펜 나이트라이프 안내: 검증된 호텔, KTV, 클럽을 Asia Night Life 24시간 WhatsApp 컨시어지로 예약하세요.", seoKeywords: ["프놈펜 나이트라이프", "프놈펜 KTV", "캄보디아 나이트라이프"], heroTitle: "프놈펜 나이트라이프", heroSubtitle: "리버사이드 • 복합 리조트 • KTV", intro: "캄보디아의 중심 프놈펜에는 리버사이드 라운지, 복합 엔터테인먼트 리조트, KTV가 있습니다. Asia Night Life에서 검증된 장소를 예약하세요.", faqs: [] },
  ja: { seoTitle: "プノンペンのナイトライフ – カンボジアのKTV・ホテル・クラブ | Asia Night Life", seoDescription: "カンボジア・プノンペンのナイトライフ案内。認証済みホテル、KTV、クラブをAsia Night Lifeの24時間WhatsAppコンシェルジュで予約できます。", seoKeywords: ["プノンペン ナイトライフ", "プノンペン KTV", "カンボジア ナイトライフ"], heroTitle: "プノンペン・ナイトライフ", heroSubtitle: "リバーサイド • 統合型リゾート • KTV", intro: "カンボジアの中心都市プノンペンには、リバーサイドのラウンジ、統合型エンターテインメントリゾート、KTVがあります。Asia Night Lifeで認証済みの店舗を予約できます。", faqs: [] },
  th: { seoTitle: "ไนท์ไลฟ์พนมเปญ – KTV โรงแรม และคลับในกัมพูชา | Asia Night Life", seoDescription: "สำรวจไนท์ไลฟ์พนมเปญ ประเทศกัมพูชา: โรงแรม KTV และคลับที่ตรวจสอบแล้ว จองผ่านคอนเซียร์จ WhatsApp 24 ชั่วโมงของ Asia Night Life", seoKeywords: ["ไนท์ไลฟ์ พนมเปญ", "KTV พนมเปญ", "ไนท์ไลฟ์ กัมพูชา"], heroTitle: "ไนท์ไลฟ์พนมเปญ", heroSubtitle: "ริมแม่น้ำ • รีสอร์ตบันเทิงครบวงจร • KTV", intro: "พนมเปญ ใจกลางประเทศกัมพูชา มีเลานจ์ริมแม่น้ำ รีสอร์ตบันเทิงครบวงจร และ KTV จองสถานที่ที่ตรวจสอบแล้วกับ Asia Night Life", faqs: [] },
  id: { seoTitle: "Nightlife Phnom Penh – KTV, Hotel & Klub di Kamboja | Asia Night Life", seoDescription: "Jelajahi nightlife Phnom Penh, Kamboja: hotel, KTV, dan klub terverifikasi dengan booking concierge WhatsApp 24/7 dari Asia Night Life.", seoKeywords: ["nightlife phnom penh", "ktv phnom penh", "nightlife kamboja"], heroTitle: "Nightlife Phnom Penh", heroSubtitle: "Tepi Sungai • Resor Hiburan • KTV", intro: "Phnom Penh menawarkan lounge tepi sungai, resor hiburan, dan KTV di jantung Kamboja. Booking tempat terverifikasi bersama Asia Night Life.", faqs: [] },
  ru: { seoTitle: "Ночная жизнь Пномпеня – KTV, отели и клубы Камбоджи | Asia Night Life", seoDescription: "Ночная жизнь Пномпеня (Камбоджа): проверенные отели, KTV и клубы, бронирование через консьержа Asia Night Life в WhatsApp 24/7.", seoKeywords: ["ночная жизнь Пномпень", "KTV Пномпень", "ночная жизнь Камбоджа"], heroTitle: "Ночная жизнь Пномпеня", heroSubtitle: "Набережная • Развлекательные комплексы • KTV", intro: "В Пномпене, столице Камбоджи, есть лаунжи на набережной, развлекательные комплексы и KTV. Бронируйте проверенные заведения вместе с Asia Night Life.", faqs: [] },
} satisfies Record<L, CityText & { seoKeywords: string[]; faqs: [] }>;
