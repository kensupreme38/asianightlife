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

const VENUE_TEMPLATES: Record<string, (p: VenueSEOParams) => VenueSEOResult> = {
  en: (p) => {
    const pricePart = hasIndicativePrice(p.price) ? `From ${p.price}. ` : "";
    const desc =
      cleanVenueDescription(p.description, p.name) ||
      `Book ${p.name} — ${shortCategory(p.category)} in ${p.cityName}. ${pricePart}Reserve via 24/7 WhatsApp concierge at Asia Night Life.`;
    return {
      title: buildVenueTitle(p.name, p.category, p.cityName, "in"),
      description: desc,
      keywords: [p.name, p.category, p.cityName, p.country, "booking", "nightlife"].join(", "),
    };
  },
  vi: (p) => {
    const pricePart = hasIndicativePrice(p.price) ? `Giá từ ${p.price}. ` : "";
    const desc =
      cleanVenueDescription(p.description, p.name) ||
      `Đặt bàn ${p.name} — ${shortCategory(p.category)} tại ${p.cityName}, ${p.country}. ${pricePart}Concierge WhatsApp 24/7.`;
    return {
      title: buildVenueTitle(p.name, p.category, p.cityName, "tại"),
      description: desc,
      keywords: [p.name, p.category, p.cityName, p.country, "đặt bàn", "nightlife"].join(", "),
    };
  },
  zh: (p) => ({
    title: buildVenueTitle(p.name, p.category, p.cityName, "in"),
    description:
      cleanVenueDescription(p.description, p.name) ||
      `预订${p.name}——${p.cityName}${shortCategory(p.category)}。${hasIndicativePrice(p.price) ? `价格从${p.price}起。` : ""}WhatsApp礼宾24/7。`,
    keywords: [p.name, p.category, p.cityName, p.country, "预订", "夜生活"].join(", "),
  }),
  th: (p) => ({
    title: buildVenueTitle(p.name, p.category, p.cityName, "in"),
    description:
      cleanVenueDescription(p.description, p.name) ||
      `จอง ${p.name} — ${shortCategory(p.category)} ใน ${p.cityName}${hasIndicativePrice(p.price) ? ` เริ่ม ${p.price}` : ""} ผ่าน WhatsApp 24/7`,
    keywords: [p.name, p.category, p.cityName, "จอง", "ไนท์ไลฟ์"].join(", "),
  }),
  id: (p) => ({
    title: buildVenueTitle(p.name, p.category, p.cityName, "di"),
    description:
      cleanVenueDescription(p.description, p.name) ||
      `Pesan ${p.name} — ${shortCategory(p.category)} di ${p.cityName}. ${hasIndicativePrice(p.price) ? `Dari ${p.price}. ` : ""}WhatsApp 24/7.`,
    keywords: [p.name, p.category, p.cityName, "booking", "nightlife"].join(", "),
  }),
  ja: (p) => ({
    title: buildVenueTitle(p.name, p.category, p.cityName, "in"),
    description:
      cleanVenueDescription(p.description, p.name) ||
      `${p.cityName}の${p.name}（${shortCategory(p.category)}）を予約。${hasIndicativePrice(p.price) ? `料金${p.price}〜。` : ""}WhatsApp 24時間。`,
    keywords: [p.name, p.category, p.cityName, "予約", "ナイトライフ"].join(", "),
  }),
  ko: (p) => ({
    title: buildVenueTitle(p.name, p.category, p.cityName, "in"),
    description:
      cleanVenueDescription(p.description, p.name) ||
      `${p.cityName} ${p.name} 예약. ${hasIndicativePrice(p.price) ? `${p.price}부터. ` : ""}WhatsApp 24/7.`,
    keywords: [p.name, p.category, p.cityName, "예약", "나이트라이프"].join(", "),
  }),
  ru: (p) => ({
    title: buildVenueTitle(p.name, p.category, p.cityName, "in"),
    description:
      cleanVenueDescription(p.description, p.name) ||
      `Бронируйте ${p.name} — ${shortCategory(p.category)} в ${p.cityName}. ${hasIndicativePrice(p.price) ? `От ${p.price}. ` : ""}WhatsApp 24/7.`,
    keywords: [p.name, p.category, p.cityName, "бронирование", "nightlife"].join(", "),
  }),
};

export function venueSEOForLocale(locale: string, params: VenueSEOParams): VenueSEOResult {
  const fn = VENUE_TEMPLATES[locale] ?? VENUE_TEMPLATES.en;
  return fn(params);
}
