export interface StaticPageSEO {
  title: string;
  description: string;
  keywords: string;
}

const STATIC_PAGES_EN: Record<string, StaticPageSEO> = {
  book: {
    title: "Book Nightlife Singapore & Vietnam — WhatsApp Concierge | Asia Night Life",
    description:
      "4-step booking: choose Singapore, Vietnam or SEA city, pick a venue, set date and group size, confirm via WhatsApp concierge 24/7.",
    keywords:
      "book ktv singapore, book club vietnam, nightlife booking, whatsapp booking singapore, saigon ktv booking",
  },
  guides: {
    title: "Nightlife Guides — Singapore, Vietnam, Thailand & Malaysia | Asia Night Life",
    description:
      "KTV guides, Singapore Clarke Quay tips, Saigon District 1 nightlife, VIP booking advice and glossary for Southeast Asia.",
    keywords:
      "singapore ktv guide, vietnam nightlife guide, saigon nightlife tips, singapore club guide",
  },
  blog: {
    title: "Nightlife Blog — Singapore & Vietnam Tips | Asia Night Life",
    description:
      "Expert nightlife guides, Singapore and Vietnam venue reviews, booking advice across Southeast Asia.",
    keywords:
      "singapore nightlife blog, vietnam nightlife tips, asia night life blog, clarke quay guide",
  },
  trips: {
    title: "Nightlife Trip Ideas — Singapore, Vietnam & SEA | Asia Night Life",
    description:
      "Curated nightlife trips: Singapore weekends, Vietnam bachelor parties, Bangkok and Malaysia getaways.",
    keywords: "singapore nightlife trip, vietnam trip, singapore to hcmc nightlife",
  },
};

const LOCALE_STATIC: Record<string, Record<string, StaticPageSEO>> = {
  vi: {
    book: {
      title: "Đặt Bàn Nightlife Singapore & Việt Nam | Asia Night Life",
      description:
        "Đặt bàn 4 bước: chọn Singapore, Sài Gòn, Hà Nội hoặc thành phố khác, chọn venue, xác nhận WhatsApp concierge 24/7.",
      keywords:
        "đặt bàn ktv singapore, đặt club singapore, đặt ktv sài gòn, đặt bàn nightlife việt nam",
    },
    guides: {
      title: "Cẩm Nang Nightlife Singapore & Việt Nam | Asia Night Life",
      description:
        "Hướng dẫn KTV Singapore, kinh nghiệm đi bar Clarke Quay, ăn chơi Sài Gòn Quận 1, Hà Nội Phố Cổ.",
      keywords:
        "kinh nghiệm đi bar singapore, cẩm nang ktv singapore, ăn chơi sài gòn, hướng dẫn nightlife việt nam",
    },
    blog: {
      title: "Blog Nightlife Singapore & Việt Nam | Asia Night Life",
      description:
        "Review địa điểm, kinh nghiệm đi club Singapore, ăn chơi Sài Gòn và mẹo đặt bàn khắp Đông Nam Á.",
      keywords:
        "blog nightlife singapore, kinh nghiệm đi club singapore, review bar singapore, ăn chơi sài gòn",
    },
    trips: {
      title: "Chuyến Ăn Chơi Singapore & Việt Nam | Asia Night Life",
      description:
        "Lịch trình ăn chơi đêm Singapore, Sài Gòn, Hà Nội, Bangkok và Malaysia.",
      keywords: "chuyến đi singapore, ăn chơi sài gòn, du lịch singapore nightlife",
    },
  },
  zh: {
    book: {
      title: "预订新加坡越南夜生活 — WhatsApp礼宾 | Asia Night Life",
      description: "四步预订：选择新加坡、胡志明市或东南亚城市，选场所，WhatsApp确认。",
      keywords: "新加坡KTV预订, 越南夜生活预订, 西贡KTV, 新加坡俱乐部",
    },
    guides: {
      title: "夜生活指南 — 新加坡与越南 | Asia Night Life",
      description: "新加坡克拉码头、乌节路KTV指南，胡志明市第一郡夜生活攻略。",
      keywords: "新加坡夜生活指南, 越南夜生活, 西贡攻略, 克拉码头",
    },
    blog: {
      title: "夜生活博客 — 新加坡与越南 | Asia Night Life",
      description: "新加坡和越南场所评测、预订技巧与东南亚夜生活资讯。",
      keywords: "新加坡夜生活博客, 越南夜生活, 新加坡KTV",
    },
    trips: {
      title: "夜生活旅行 — 新加坡与越南 | Asia Night Life",
      description: "新加坡周末、越南派对之旅及东南亚夜生活行程。",
      keywords: "新加坡夜生活旅行, 越南旅行, 东南亚夜生活",
    },
  },
  th: {
    book: {
      title: "จองไนท์ไลฟ์สิงคโปร์และเวียดนาม | Asia Night Life",
      description: "จอง KTV และคลับในสิงคโปร์ เวียดนาม ผ่าน WhatsApp 24/7",
      keywords: "จอง ktv สิงคโปร์, ไนท์ไลฟ์เวียดนาม, จองคลับ",
    },
    guides: {
      title: "คู่มือไนท์ไลฟ์เอเชียตะวันออกเฉียงใต้ | Asia Night Life",
      description: "คู่มือ KTV สิงคโปร์ เวียดนาม ไทย มาเลเซีย",
      keywords: "คู่มือไนท์ไลฟ์, ktv สิงคโปร์",
    },
    blog: { title: "บล็อกไนท์ไลฟ์เอเชีย | Asia Night Life", description: "เคล็ดลับและรีวิวไนท์ไลฟ์", keywords: "บล็อกไนท์ไลฟ์" },
    trips: { title: "ทริปไนท์ไลฟ์เอเชีย | Asia Night Life", description: "แผนทริปไนท์ไลฟ์", keywords: "ทริปไนท์ไลฟ์" },
  },
  id: {
    book: {
      title: "Pesan Nightlife Singapura & Vietnam | Asia Night Life",
      description: "Pesan KTV dan klub di Singapura, Vietnam via WhatsApp 24/7.",
      keywords: "booking ktv singapura, nightlife vietnam",
    },
    guides: {
      title: "Panduan Nightlife Asia Tenggara | Asia Night Life",
      description: "Panduan KTV Singapura, Vietnam, Thailand, Malaysia.",
      keywords: "panduan nightlife, ktv singapura",
    },
    blog: { title: "Blog Nightlife Asia | Asia Night Life", description: "Tips dan review nightlife.", keywords: "blog nightlife" },
    trips: { title: "Trip Nightlife Asia | Asia Night Life", description: "Itinerary nightlife.", keywords: "trip nightlife" },
  },
  ja: {
    book: {
      title: "シンガポール・ベトナムナイトライフ予約 | Asia Night Life",
      description: "シンガポール、ホーチミンのKTV・クラブをWhatsAppで予約。",
      keywords: "シンガポール KTV 予約, ベトナム ナイトライフ",
    },
    guides: {
      title: "ナイトライフガイド — シンガポールとベトナム | Asia Night Life",
      description: "クラークキー、サイゴン第1区のナイトライフガイド。",
      keywords: "シンガポール ナイトライフ ガイド, ベトナム",
    },
    blog: { title: "ナイトライフブログ | Asia Night Life", description: "東南アジアのナイトライフ情報。", keywords: "ナイトライフ ブログ" },
    trips: { title: "ナイトライフ旅行 | Asia Night Life", description: "東南アジアの旅行プラン。", keywords: "ナイトライフ 旅行" },
  },
  ko: {
    book: {
      title: "싱가포르·베트남 나이트라이프 예약 | Asia Night Life",
      description: "싱가포르, 호치민 KTV·클럽 WhatsApp 예약 24/7.",
      keywords: "싱가포르 KTV 예약, 베트남 나이트라이프",
    },
    guides: {
      title: "나이트라이프 가이드 — 싱가포르 & 베트남 | Asia Night Life",
      description: "클라크키, 사이공 1군 나이트라이프 가이드.",
      keywords: "싱가포르 나이트라이프 가이드, 베트남",
    },
    blog: { title: "나이트라이프 블로그 | Asia Night Life", description: "동남아 나이트라이프 팁.", keywords: "나이트라이프 블로그" },
    trips: { title: "나이트라이프 여행 | Asia Night Life", description: "동남아 여행 코스.", keywords: "나이트라이프 여행" },
  },
  ru: {
    book: {
      title: "Бронирование nightlife Сингапур и Вьетнам | Asia Night Life",
      description: "Бронируйте KTV и клубы в Сингапуре и Вьетнаме через WhatsApp 24/7.",
      keywords: "бронирование ktv сингапур, nightlife вьетнам",
    },
    guides: {
      title: "Гиды по nightlife — Сингапур и Вьетнам | Asia Night Life",
      description: "Гиды по KTV Сингапура, Сайгона и Ханоя.",
      keywords: "гид nightlife сингапур, вьетнам",
    },
    blog: { title: "Блог nightlife Азии | Asia Night Life", description: "Обзоры и советы.", keywords: "блог nightlife" },
    trips: { title: "Поездки nightlife | Asia Night Life", description: "Маршруты по ЮВА.", keywords: "поездки nightlife" },
  },
};

export function getStaticPageSEO(page: string, locale: string): StaticPageSEO {
  const localized = LOCALE_STATIC[locale]?.[page];
  if (localized) return localized;
  return STATIC_PAGES_EN[page] ?? STATIC_PAGES_EN.book;
}
