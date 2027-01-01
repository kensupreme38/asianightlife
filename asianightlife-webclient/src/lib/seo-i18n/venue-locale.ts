import { hasIndicativePrice } from "@/lib/venue-schema";

type VenueSEOParams = {
  name: string;
  category: string;
  cityName: string;
  country: string;
  price?: string | null;
  description?: string | null;
};

type VenueSEOResult = { title: string; description: string; keywords: string };

const SHORT_CATEGORY: Record<string, string> = {
  "Nightclub / clubbing": "Nightclub",
  "Live house / Beer club": "Live House",
  "Lounge / Speakeasy bar": "Lounge",
  Restaurants: "Restaurant",
};

function shortCategory(cat: string): string {
  return SHORT_CATEGORY[cat] ?? cat;
}

/** Build a clean, non-truncated title in "Name – Category in City" form (<= 60 chars when possible). */
function buildVenueTitle(name: string, category: string, cityName: string, prep = "in"): string {
  const cat = shortCategory(category);
  const base = `${name} – ${cat} ${prep} ${cityName}`;
  const withBrand = `${base} | Asia Night Life`;
  if (withBrand.length <= 60) return withBrand;
  if (base.length <= 60) return base;
  const noPrep = `${name} – ${cat}, ${cityName}`;
  if (noPrep.length <= 60) return noPrep;
  return `${name} – ${cityName}`;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function plainText(value: string): string {
  return value
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/?[a-z][^>]*>/gi, " ")
    .replace(/(\*\*|__)(.+?)\1/g, "$2")
    .replace(/(^|[^\p{L}\p{N}])_([^_\n]+)_(?=$|[^\p{L}\p{N}])/gu, "$1$2")
    .replace(/[*\x60]/g, "")
    .replace(/~~/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isAbbreviation(text: string): boolean {
  return /(?:^|[\s(])(?:TP|T\.P|Q|P|St|Mr|Mrs|Ms|Dr|No|Nr|Jr|Sr|vs|approx|Blvd|Ave|Mt|e\.g|i\.e)\.$/i.test(text);
}

function truncateMetaDescription(text: string, maxLen = 160): string {
  if (text.length <= maxLen) return text;

  let sentenceEnd = -1;
  const sentences = /[.!?]+(?:["'”’)](?=\s|$))?(?=\s|$)|[。！？]/g;
  let match: RegExpExecArray | null;
  while ((match = sentences.exec(text)) !== null) {
    const end = match.index + match[0].length;
    if (end > maxLen) break;
    if (isAbbreviation(text.slice(0, end))) continue;
    if (end >= 110) sentenceEnd = end;
  }
  if (sentenceEnd > 0) return text.slice(0, sentenceEnd).trim();

  // Leave room for the ellipsis and cut only between complete words.
  const limit = maxLen - 1;
  let cut = limit;
  if (!/\s/.test(text.charAt(cut))) {
    const lastSpace = text.slice(0, limit).match(/\s(?=\S*$)/);
    cut = lastSpace?.index ?? -1;
  }
  if (cut <= 0) {
    // Chinese and Thai descriptions may not separate words with spaces.
    const segments = new Intl.Segmenter(undefined, { granularity: "word" }).segment(text);
    cut = 0;
    for (const segment of segments) {
      const end = segment.index + segment.segment.length;
      if (end > limit) break;
      cut = end;
    }
  }

  let result = text.slice(0, cut).trim();
  // Do not leave an unfinished parenthetical or quoted phrase.
  const open = result.lastIndexOf("(");
  if (open > result.lastIndexOf(")") && open >= 60) {
    result = result.slice(0, open).trim();
  }
  const quotePairs: [RegExp, RegExp][] = [
    [/(?:^|\s)'(?=\S)/g, /(?<=\S)'(?=$|[\s.,!?,;:])/g],
    [/(?:^|\s)[“"](?=\S)/g, /(?<=\S|[.,!?])[”"](?=$|[\s.,!?,;:])/g],
  ];
  for (const [opening, closing] of quotePairs) {
    const starts = Array.from(result.matchAll(opening));
    const ends = Array.from(result.matchAll(closing));
    if (starts.length > ends.length) {
      const last = starts[starts.length - 1].index ?? -1;
      if (last >= 60) result = result.slice(0, last).trim();
    }
  }

  const dangling =
    /(?:[\s,;:–—-]+|\s+(?:and|or|the|a|an|of|to|in|at|with|for|from|by|on|as|its|your|who|which|where|when|while|that|&|và|của|với|tại|các|những|là|để|cho))$/iu;
  let previous = "";
  while (result !== previous) {
    previous = result;
    result = result.replace(dangling, "").trim();
  }
  result = result.replace(/[\s,;:.!?–—\-(/&]+$/g, "").trim();
  return result + "…";
}

function joinDescriptionParts(parts: string[]): string {
  let result = "";
  for (const part of parts) {
    const value = part.trim();
    if (!value) continue;
    if (!result) result = value;
    else if (/[.!?。！？]["'”’)]?$/.test(result)) result += " " + value;
    else result = result.replace(/[,;:–—-]+$/, "") + ". " + value;
  }
  return result.replace(/\s+/g, " ").trim();
}

function removeLeadingDuplicates(text: string, names: string[]): string {
  let result = text.trim();
  for (let i = 0; i < 8; i++) {
    const before = result;
    result = result
      .replace(/^(?:\([^()]{1,80}\)|（[^（）]{1,80}）|\[[^\[\]]{1,80}\])\s*[:：,|–—-]?\s*/, "")
      .replace(/^(?:[-–—•·*+]|#{1,6})\s+/, "")
      .replace(
        /^(?:about(?:\s+(?:the\s+venue|us))?|description|overview|introduction|venue\s+features|highlights|giới\s+thiệu|mô\s+tả)\s*[:：–—-]\s*/i,
        ""
      )
      .trim();

    for (const name of names) {
      if (!name) continue;
      const escaped = name.split(/\s+/).map(escapeRegex).join("\\s+");

      // Plain-text introductory label: "About <Venue>: <Venue> is ..."
      const about = result.match(
        new RegExp("^about\\s+" + escaped + "(?=$|[\\s:：,|–—(-])", "iu")
      );
      if (about) {
        result = result
          .slice(about[0].length)
          .replace(/^\s*(?:\([^()]*\)|（[^（）]*）)/, "")
          .replace(/^\s*[:：,|–—-]?\s*/, "")
          .trim();
      }

      // Repeated venue name: "Fyou KTV Fyou KTV ..." or "Fyou KTV: Fyou KTV ..."
      const repeated = new RegExp(
        "^" +
          escaped +
          "(?:\\s*\\([^()]*\\))?\\s*[:：,|–—-]?\\s+(?=" +
          escaped +
          "(?=$|[\\s.,:：;!?()（）|–—-]))",
        "iu"
      );
      result = result.replace(repeated, "").trim();
    }
    if (result === before) break;
  }
  return result;
}

/** Build a plain-text meta description from the venue's markdown description. */
function cleanVenueDescription(raw: string | null | undefined, venueName: string): string {
  if (!raw) return "";

  const lines = raw.replace(/\r\n?/g, "\n").replace(/\\n/g, "\n").split("\n");
  const intro: string[] = [];
  const extra: { section: string; text: string }[] = [];
  const candidateNames = new Set<string>();

  const addName = (value: string) => {
    const name = plainText(value).replace(/[:：]\s*$/, "").trim();
    if (!name) return;
    candidateNames.add(name);
    const withoutParen = name.replace(/\s*[（(][^()（）]*[)）]\s*$/u, "").trim();
    if (withoutParen) candidateNames.add(withoutParen);
    const branch = name.split(/\s+[-–—]\s+/)[0].trim();
    if (branch) candidateNames.add(branch);
  };
  addName(venueName || "");

  let section = "";
  let reachedSection = false;
  for (const originalLine of lines) {
    let line = originalLine.trim().replace(/^(?:>\s*)+/, "");
    if (!line || /^(?:-{3,}|\*{3,}|_{3,}|={3,})$/.test(line)) continue;

    const heading = line.match(/^#{1,6}\s+(.*?)\s*#*$/);
    const boldHeading = line.match(/^(?:\*\*|__)(.+?)(?:\*\*|__)[:：]?$/);
    const isBoldHeading =
      boldHeading &&
      !reachedSection &&
      /^(?:\*\*|__)(?:about|giới\s+thiệu|venue\s+features|highlights)\b[^*_]*?(?:\*\*|__)[:：]?$/i.test(line);
    if (heading || isBoldHeading) {
      const title = plainText((heading ? heading[1] : boldHeading![1]) || "").replace(
        /[:：]\s*$/,
        ""
      );
      if (/^(?:about|giới\s+thiệu)(?=$|[\s:：-])/i.test(title)) {
        addName(title.replace(/^(?:about|giới\s+thiệu)\s*[:：-]?\s*/i, ""));
        continue;
      }
      section = title;
      reachedSection = true;
      continue;
    }

    if (!reachedSection && !intro.length && /^(?:about|giới\s+thiệu)\s+[^.!?]+$/i.test(line)) {
      const plain = plainText(line);
      // Treat this as a standalone heading only when more content follows.
      if (lines.slice(lines.indexOf(originalLine) + 1).some((next) => next.trim())) {
        addName(plain.replace(/^(?:about|giới\s+thiệu)\s*/i, ""));
        continue;
      }
    }

    const bullet = line.match(/^(?:[-+*•▪◦●–—]|\d{1,2}[.)])\s+(.*)$/);
    const isList = Boolean(bullet);
    if (bullet) line = bullet[1].trim();

    // Remove structural labels such as "**Modern Design**: ..." and keep their values.
    const label =
      line.match(/^(?:\*\*|__)([^:：]+?)[:：](?:\*\*|__)\s*(.+)$/) ||
      line.match(/^(?:\*\*|__)(.+?)(?:\*\*|__)\s*[:：]\s*(.+)$/);
    if (label) {
      line = label[2];
    } else {
      line = line.replace(
        /^(?:description|overview|introduction|about(?:\s+the\s+venue)?|venue\s+features|highlights|features|giới\s+thiệu|mô\s+tả)\s*[:：]\s*/i,
        ""
      );
      if (isList) line = line.replace(/^([^:：]{1,60})[:：]\s+(.+)$/u, "$2");
    }

    const text = plainText(line);
    if (!text || /^(?:N|\d+)\+\s*Rating$/i.test(text)) continue;

    if (!reachedSection) intro.push(text);
    else extra.push({ section, text });
  }

  // Some descriptions begin with a standalone address/tagline before the actual prose.
  if (intro.length > 1) {
    const first = intro[0];
    const dashes = first.split(/\s+[-–—]\s+/);
    if (dashes.length >= 3 && (/\d/.test(dashes[1]) || !/[.!?。！？]$/.test(first))) {
      intro.shift();
    }
  }

  const names = Array.from(candidateNames).sort((a, b) => b.length - a.length);
  let cleaned = removeLeadingDuplicates(joinDescriptionParts(intro), names);

  // Keep a complete introduction as written. Supplement only very short introductions
  // with descriptive highlights; otherwise fall back to the localized venue summary.
  if (cleaned.length < 70) {
    const usable = extra.filter(
      (item) =>
        /^(?:venue features|highlights|features(?: & amenities)?|amenities|description|overview)$/i.test(
          item.section
        ) && /\p{L}/u.test(item.text)
    );
    for (const item of usable) {
      let value = item.text;
      if (!/[.!?。！？]$/.test(value)) value = value.replace(/[\s,;:–—-]+$/, "") + ".";
      const candidate = removeLeadingDuplicates(
        joinDescriptionParts(cleaned ? [cleaned, value] : [value]),
        names
      );
      if (candidate.length > 160 && cleaned.length >= 30) break;
      cleaned = candidate;
      if (cleaned.length >= 100) break;
    }
  }

  cleaned = removeLeadingDuplicates(cleaned.replace(/\s+/g, " ").trim(), names);
  if (cleaned.length < 30) return "";
  return truncateMetaDescription(cleaned, 160);
}

const LOCALIZED_CATEGORY: Record<string, Record<string, string>> = {
  en: {
    KTV: "KTV",
    "Nightclub / clubbing": "Nightclub",
    "Live house / Beer club": "Live House",
    "Lounge / Speakeasy bar": "Lounge Bar",
    Pub: "Pub",
    "Sky Bar": "Sky Bar",
    Hotel: "Hotel",
    Restaurants: "Restaurant",
    "Darts Bar / Bistro": "Bistro & Bar",
  },
  vi: {
    KTV: "KTV Karaoke",
    "Nightclub / clubbing": "Nightclub",
    "Live house / Beer club": "Live House & Beer Club",
    "Lounge / Speakeasy bar": "Lounge Bar",
    Pub: "Quán Pub",
    "Sky Bar": "Sky Bar",
    Hotel: "Khách sạn",
    Restaurants: "Nhà hàng",
    "Darts Bar / Bistro": "Bistro & Bar",
  },
  zh: {
    KTV: "KTV",
    "Nightclub / clubbing": "夜店",
    "Live house / Beer club": "Live House酒吧",
    "Lounge / Speakeasy bar": "酒廊酒吧",
    Pub: "酒吧",
    "Sky Bar": "高空酒吧",
    Hotel: "酒店",
    Restaurants: "餐厅",
    "Darts Bar / Bistro": "餐吧",
  },
  ko: {
    KTV: "KTV·가라오케",
    "Nightclub / clubbing": "나이트클럽",
    "Live house / Beer club": "라이브 하우스",
    "Lounge / Speakeasy bar": "라운지 바",
    Pub: "펍",
    "Sky Bar": "스카이 바",
    Hotel: "호텔",
    Restaurants: "레스토랑",
    "Darts Bar / Bistro": "비스트로 바",
  },
  ja: {
    KTV: "KTV・カラオケ",
    "Nightclub / clubbing": "ナイトクラブ",
    "Live house / Beer club": "ライブハウス",
    "Lounge / Speakeasy bar": "ラウンジバー",
    Pub: "パブ",
    "Sky Bar": "スカイバー",
    Hotel: "ホテル",
    Restaurants: "レストラン",
    "Darts Bar / Bistro": "ビストロバー",
  },
  th: {
    KTV: "KTV คาราโอเกะ",
    "Nightclub / clubbing": "ไนท์คลับ",
    "Live house / Beer club": "ไลฟ์เฮาส์",
    "Lounge / Speakeasy bar": "เลานจ์บาร์",
    Pub: "ผับ",
    "Sky Bar": "สกายบาร์",
    Hotel: "โรงแรม",
    Restaurants: "ร้านอาหาร",
    "Darts Bar / Bistro": "บิสโทรบาร์",
  },
  id: {
    KTV: "KTV Karaoke",
    "Nightclub / clubbing": "Klub Malam",
    "Live house / Beer club": "Live House",
    "Lounge / Speakeasy bar": "Lounge Bar",
    Pub: "Pub",
    "Sky Bar": "Sky Bar",
    Hotel: "Hotel",
    Restaurants: "Restoran",
    "Darts Bar / Bistro": "Bistro & Bar",
  },
  ru: {
    KTV: "KTV караоке",
    "Nightclub / clubbing": "Ночной клуб",
    "Live house / Beer club": "Лайв-хаус",
    "Lounge / Speakeasy bar": "Лаунж-бар",
    Pub: "Паб",
    "Sky Bar": "Скай-бар",
    Hotel: "Отель",
    Restaurants: "Ресторан",
    "Darts Bar / Bistro": "Бистро-бар",
  },
};

const LOCALIZED_CITY: Record<string, Record<string, string>> = {
  zh: {
    Singapore: "新加坡",
    "Kuala Lumpur": "吉隆坡",
    "Johor Bahru": "新山",
    Bangkok: "曼谷",
    "Ho Chi Minh City": "胡志明市",
    Hanoi: "河内",
    "Da Nang": "岘港",
    "Phnom Penh": "金边",
  },
  ko: {
    Singapore: "싱가포르",
    "Kuala Lumpur": "쿠알라룸푸르",
    "Johor Bahru": "조호르바루",
    Bangkok: "방콕",
    "Ho Chi Minh City": "호치민",
    Hanoi: "하노이",
    "Da Nang": "다낭",
    "Phnom Penh": "프놈펜",
  },
  ja: {
    Singapore: "シンガポール",
    "Kuala Lumpur": "クアラルンプール",
    "Johor Bahru": "ジョホールバル",
    Bangkok: "バンコク",
    "Ho Chi Minh City": "ホーチミン",
    Hanoi: "ハノイ",
    "Da Nang": "ダナン",
    "Phnom Penh": "プノンペン",
  },
  th: {
    Singapore: "สิงคโปร์",
    "Kuala Lumpur": "กัวลาลัมเปอร์",
    "Johor Bahru": "ยะโฮร์บาห์รู",
    Bangkok: "กรุงเทพฯ",
    "Ho Chi Minh City": "โฮจิมินห์",
    Hanoi: "ฮานอย",
    "Da Nang": "ดานัง",
    "Phnom Penh": "พนมเปญ",
  },
  id: {
    Singapore: "Singapura",
    "Kuala Lumpur": "Kuala Lumpur",
    "Johor Bahru": "Johor Bahru",
    Bangkok: "Bangkok",
    "Ho Chi Minh City": "Ho Chi Minh City",
    Hanoi: "Hanoi",
    "Da Nang": "Da Nang",
    "Phnom Penh": "Phnom Penh",
  },
  ru: {
    Singapore: "Сингапур",
    "Kuala Lumpur": "Куала-Лумпур",
    "Johor Bahru": "Джохор-Бару",
    Bangkok: "Бангкок",
    "Ho Chi Minh City": "Хошимин",
    Hanoi: "Ханой",
    "Da Nang": "Дананг",
    "Phnom Penh": "Пномпень",
  },
  vi: {
    Singapore: "Singapore",
    "Kuala Lumpur": "Kuala Lumpur",
    "Johor Bahru": "Johor Bahru",
    Bangkok: "Bangkok",
    "Ho Chi Minh City": "TP.HCM",
    Hanoi: "Hà Nội",
    "Da Nang": "Đà Nẵng",
    "Phnom Penh": "Phnom Penh",
  },
};

function locCategory(locale: string, category: string): string {
  return LOCALIZED_CATEGORY[locale]?.[category] ?? shortCategory(category);
}

function locCity(locale: string, cityName: string): string {
  return LOCALIZED_CITY[locale]?.[cityName] ?? cityName;
}

function fitTitle(candidates: string[], maxLen = 62): string {
  for (const c of candidates) {
    if (c.length <= maxLen) return c;
  }
  return candidates[candidates.length - 1];
}

const VENUE_TEMPLATES: Record<string, (p: VenueSEOParams) => VenueSEOResult> = {
  en: (p) => {
    const pricePart = hasIndicativePrice(p.price) ? `From ${p.price}. ` : "";
    const desc =
      cleanVenueDescription(p.description, p.name) ||
      `Book ${p.name} — ${shortCategory(p.category)} in ${p.cityName}. ${pricePart}Reserve via 24/7 WhatsApp concierge at Asia Night Life.`;
    return {
      title: buildVenueTitle(p.name, p.category, p.cityName, "in"),
      description: desc,
      keywords: [p.name, shortCategory(p.category), `${p.cityName} ${shortCategory(p.category)}`, `${p.cityName} nightlife`, "booking"].join(", "),
    };
  },
  vi: (p) => {
    const cat = locCategory("vi", p.category);
    const city = locCity("vi", p.cityName);
    const pricePart = hasIndicativePrice(p.price) ? `Giá tham khảo từ ${p.price}. ` : "";
    const desc =
      cleanVenueDescription(p.description, p.name) ||
      `Đặt bàn ${p.name} — ${cat} tại ${city}. ${pricePart}Xem địa chỉ, giờ mở cửa và đặt chỗ nhanh qua WhatsApp 24/7 tại Asia Night Life.`;
    return {
      title: fitTitle([
        `${p.name} – ${cat} tại ${city} | Asia Night Life`,
        `${p.name} – ${cat} ${city} | Asia Night Life`,
        `${p.name} – ${cat} tại ${city}`,
        `${p.name} – ${city}`,
      ]),
      description: desc,
      keywords: [p.name, `${cat} ${city}`, `đặt bàn ${p.name}`, `nightlife ${city}`, "đặt phòng karaoke"].join(", "),
    };
  },
  zh: (p) => {
    const cat = locCategory("zh", p.category);
    const city = locCity("zh", p.cityName);
    const pricePart = hasIndicativePrice(p.price) ? `参考价格${p.price}起。` : "";
    const desc =
      cleanVenueDescription(p.description, p.name) ||
      `预订${p.name}——${city}${cat}。${pricePart}查看地址、营业时间并通过Asia Night Life 24/7 WhatsApp礼宾快速订房。`;
    return {
      title: fitTitle([
        `${p.name} – ${city}${cat}预订与攻略 | Asia Night Life`,
        `${p.name} – ${city}${cat}预订 | Asia Night Life`,
        `${p.name} – ${city}${cat}`,
        `${p.name} – ${city}`,
      ]),
      description: desc,
      keywords: [p.name, `${city}${cat}`, `${city}夜生活`, `${p.name}预订`, "WhatsApp订房"].join(", "),
    };
  },
  ko: (p) => {
    const cat = locCategory("ko", p.category);
    const city = locCity("ko", p.cityName);
    const pricePart = hasIndicativePrice(p.price) ? `${p.price}부터. ` : "";
    const desc =
      cleanVenueDescription(p.description, p.name) ||
      `${city} ${p.name}(${cat}) 위치, 영업시간 안내 및 예약. ${pricePart}Asia Night Life 24시간 WhatsApp 컨시어지로 간편 예약.`;
    return {
      title: fitTitle([
        `${p.name} – ${city} ${cat} 예약·안내 | Asia Night Life`,
        `${p.name} – ${city} ${cat} 예약 | Asia Night Life`,
        `${p.name} – ${city} ${cat}`,
        `${p.name} – ${city}`,
      ]),
      description: desc,
      keywords: [p.name, `${city} ${cat}`, `${city} 나이트라이프`, `${p.name} 예약`, "왓츠앱 예약"].join(", "),
    };
  },
  ja: (p) => {
    const cat = locCategory("ja", p.category);
    const city = locCity("ja", p.cityName);
    const pricePart = hasIndicativePrice(p.price) ? `料金目安${p.price}〜。` : "";
    const desc =
      cleanVenueDescription(p.description, p.name) ||
      `${city}の${p.name}（${cat}）の営業時間・アクセス・予約案内。${pricePart}Asia Night Life 24時間WhatsAppコンシェルジュ対応。`;
    return {
      title: fitTitle([
        `${p.name} – ${city}の${cat}予約・案内 | Asia Night Life`,
        `${p.name} – ${city}${cat}予約 | Asia Night Life`,
        `${p.name} – ${city}の${cat}`,
        `${p.name} – ${city}`,
      ]),
      description: desc,
      keywords: [p.name, `${city} ${cat}`, `${city} ナイトライフ`, `${p.name} 予約`, "WhatsApp予約"].join(", "),
    };
  },
  th: (p) => {
    const cat = locCategory("th", p.category);
    const city = locCity("th", p.cityName);
    const pricePart = hasIndicativePrice(p.price) ? `เริ่มต้น ${p.price} ` : "";
    const desc =
      cleanVenueDescription(p.description, p.name) ||
      `จองโต๊ะ ${p.name} — ${cat} ใน${city} ${pricePart}ดูที่อยู่ เวลาเปิดปิด และจองด่วนผ่าน WhatsApp 24 ชั่วโมงกับ Asia Night Life`;
    return {
      title: fitTitle([
        `${p.name} – ${cat} ${city} จองโต๊ะ | Asia Night Life`,
        `${p.name} – ${cat} ${city} | Asia Night Life`,
        `${p.name} – ${cat} ${city}`,
        `${p.name} – ${city}`,
      ]),
      description: desc,
      keywords: [p.name, `${cat} ${city}`, `ไนท์ไลฟ์ ${city}`, `จองโต๊ะ ${p.name}`, "จองผ่าน WhatsApp"].join(", "),
    };
  },
  id: (p) => {
    const cat = locCategory("id", p.category);
    const city = locCity("id", p.cityName);
    const pricePart = hasIndicativePrice(p.price) ? `Mulai ${p.price}. ` : "";
    const desc =
      cleanVenueDescription(p.description, p.name) ||
      `Booking ${p.name} — ${cat} di ${city}. ${pricePart}Cek alamat, jam buka, dan reservasi cepat via WhatsApp 24/7 di Asia Night Life.`;
    return {
      title: fitTitle([
        `${p.name} – ${cat} di ${city} | Asia Night Life`,
        `${p.name} – ${cat} ${city} | Asia Night Life`,
        `${p.name} – ${cat} di ${city}`,
        `${p.name} – ${city}`,
      ]),
      description: desc,
      keywords: [p.name, `${cat} ${city}`, `nightlife ${city}`, `booking ${p.name}`, "reservasi WhatsApp"].join(", "),
    };
  },
  ru: (p) => {
    const cat = locCategory("ru", p.category);
    const city = locCity("ru", p.cityName);
    const pricePart = hasIndicativePrice(p.price) ? `От ${p.price}. ` : "";
    const desc =
      cleanVenueDescription(p.description, p.name) ||
      `Бронирование ${p.name} — ${cat}, ${city}. ${pricePart}Адрес, часы работы и быстрое бронирование через WhatsApp 24/7 в Asia Night Life.`;
    return {
      title: fitTitle([
        `${p.name} – ${cat}, ${city} | Asia Night Life`,
        `${p.name} – ${cat}, ${city}`,
        `${p.name} – ${city}`,
      ]),
      description: desc,
      keywords: [p.name, `${cat} ${city}`, `ночная жизнь ${city}`, `бронирование ${p.name}`, "WhatsApp"].join(", "),
    };
  },
};

export function venueSEOForLocale(locale: string, params: VenueSEOParams): VenueSEOResult {
  const fn = VENUE_TEMPLATES[locale] ?? VENUE_TEMPLATES.en;
  return fn(params);
}
