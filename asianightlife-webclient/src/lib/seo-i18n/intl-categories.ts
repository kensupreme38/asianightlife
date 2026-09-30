import type { LocaleSEOMap } from "./types";
import type { LocalizedPageSEO } from "./types";

function b(p: Omit<LocalizedPageSEO, "faqs">): LocalizedPageSEO {
  return { ...p, faqs: [] };
}

type LocaleKey = "zh" | "th" | "id" | "ja" | "ko" | "ru";

const ktv: Record<LocaleKey, LocalizedPageSEO> = {
  zh: b({ seoTitle: "亚洲KTV卡拉OK预订2026 | Asia Night Life", seoDescription: "预订新加坡、越南、泰国、马来西亚KTV。比较价格，WhatsApp预订。", seoKeywords: ["亚洲KTV", "新加坡KTV", "越南KTV"], heroTitle: "KTV与卡拉OK", heroSubtitle: "包房 • VIP套餐 • WhatsApp预订", intro: "东南亚认证KTV，透明价格，24/7 WhatsApp礼宾。" }),
  th: b({ seoTitle: "KTV คาราโอเกะเอเชีย 2026 | Asia Night Life", seoDescription: "จอง KTV ในสิงคโปร์ เวียดนาม ไทย มาเลเซีย", seoKeywords: ["ktv เอเชีย", "ktv สิงคโปร์"], heroTitle: "KTV & คาราโอเกะ", heroSubtitle: "ห้องส่วนตัว • VIP • WhatsApp", intro: "KTV ที่ verified ทั่วเอเชียตะวันออกเฉียงใต้" }),
  id: b({ seoTitle: "KTV Asia 2026 – Pesan Karaoke | Asia Night Life", seoDescription: "Pesan KTV di Singapura, Vietnam, Thailand, Malaysia.", seoKeywords: ["ktv asia", "karaoke singapura"], heroTitle: "KTV & Karaoke", heroSubtitle: "Private room • VIP • WhatsApp", intro: "KTV terverifikasi di Asia Tenggara." }),
  ja: b({ seoTitle: "アジアKTV・カラオケ予約2026 | Asia Night Life", seoDescription: "シンガポール、ベトナム、タイ、マレーシアのKTVを予約。", seoKeywords: ["アジア KTV", "カラオケ"], heroTitle: "KTV & カラオケ", heroSubtitle: "個室 • VIP • WhatsApp", intro: "東南アジアの認証済みKTVラウンジ。" }),
  ko: b({ seoTitle: "아시아 KTV·노래방 예약 2026 | Asia Night Life", seoDescription: "싱가포르, 베트남, 태국, 말레이시아 KTV 예약.", seoKeywords: ["아시아 KTV", "싱가포르 KTV"], heroTitle: "KTV & 노래방", heroSubtitle: "프라이빗 룸 • VIP • WhatsApp", intro: "동남아 인증 KTV 라운지." }),
  ru: b({ seoTitle: "KTV Азии 2026 – бронирование караоке | Asia Night Life", seoDescription: "Бронируйте KTV в Сингапуре, Вьетнаме, Таиланде, Малайзии.", seoKeywords: ["ktv азия", "караоке сингапур"], heroTitle: "KTV и караоке", heroSubtitle: "Приватные комнаты • VIP • WhatsApp", intro: "Проверенные KTV по Юго-Восточной Азии." }),
};

const nightclub: Record<LocaleKey, LocalizedPageSEO> = {
  zh: b({ seoTitle: "亚洲夜店俱乐部预订2026 – VIP卡座 | Asia Night Life", seoDescription: "预订曼谷、新加坡、胡志明市夜店。VIP卡座，WhatsApp预订。", seoKeywords: ["亚洲夜店", "新加坡俱乐部", "曼谷夜店"], heroTitle: "夜店与俱乐部", heroSubtitle: "VIP卡座 • 酒水套餐 • 顶级DJ", intro: "从曼谷RCA到新加坡克拉码头——认证夜店，WhatsApp预订。" }),
  th: b({ seoTitle: "คลับไนท์คลับเอเชีย 2026 | Asia Night Life", seoDescription: "จองโต๊ะ VIP คลับกรุงเทพ สิงคโปร์", seoKeywords: ["คลับเอเชีย", "คลับกรุงเทพ"], heroTitle: "ไนท์คลับ", heroSubtitle: "VIP • Bottle service", intro: "คลับที่ verified ทั่วเอเชียตะวันออกเฉียงใต้" }),
  id: b({ seoTitle: "Klub Malam Asia 2026 – VIP Table | Asia Night Life", seoDescription: "Pesan meja VIP klub di Bangkok, Singapura, Vietnam.", seoKeywords: ["klub asia", "nightclub"], heroTitle: "Klub Malam", heroSubtitle: "Meja VIP • Bottle service", intro: "Klub terverifikasi di Asia Tenggara." }),
  ja: b({ seoTitle: "アジアナイトクラブ予約2026 | Asia Night Life", seoDescription: "バンコク、シンガポール、ホーチミンのクラブを予約。", seoKeywords: ["アジア クラブ", "ナイトクラブ"], heroTitle: "ナイトクラブ", heroSubtitle: "VIPテーブル • ボトルサービス", intro: "東南アジアの認証済みクラブ。" }),
  ko: b({ seoTitle: "아시아 나이트클럽 예약 2026 | Asia Night Life", seoDescription: "방콕, 싱가포르, 호치민 클럽 VIP 테이블 예약.", seoKeywords: ["아시아 클럽", "나이트클럽"], heroTitle: "나이트클럽", heroSubtitle: "VIP 테이블 • 보틀 서비스", intro: "동남아 인증 클럽." }),
  ru: b({ seoTitle: "Ночные клубы Азии 2026 | Asia Night Life", seoDescription: "VIP-столики в Бангкоке, Сингапуре, Хошимине.", seoKeywords: ["клубы азия", "nightclub"], heroTitle: "Ночные клубы", heroSubtitle: "VIP-столы • Bottle service", intro: "Проверенные клубы ЮВА." }),
};

function catAll(slug: string, names: Record<"zh" | "th" | "id" | "ja" | "ko" | "ru", string>): LocaleSEOMap {
  const map: LocaleSEOMap = {};
  for (const loc of ["zh", "th", "id", "ja", "ko", "ru"] as const) {
    const label = names[loc];
    map[loc] = b({
      seoTitle: `${label} | Asia Night Life`,
      seoDescription: `Browse verified ${label.toLowerCase()} venues across Southeast Asia. WhatsApp booking.`,
      seoKeywords: [label.toLowerCase(), "nightlife asia", "asia night life"],
      heroTitle: label,
      heroSubtitle: "Verified venues • WhatsApp booking",
      intro: `Discover ${label.toLowerCase()} across Singapore, Vietnam, Thailand and Malaysia on Asia Night Life.`,
    });
  }
  return map;
}

export const INTL_CATEGORY_SEO: Record<string, LocaleSEOMap> = {
  ktv: ktv,
  nightclub: nightclub,
  "live-house": catAll("live-house", { zh: "亚洲Live House与啤酒俱乐部", th: "Live House & Beer Club เอเชีย", id: "Live House Asia", ja: "アジア・ライブハウス", ko: "아시아 라이브 하우스", ru: "Live House Азии" }),
  pub: catAll("pub", { zh: "亚洲酒吧Pub", th: "Pub เอเชีย", id: "Pub Asia", ja: "アジア・パブ", ko: "아시아 펍", ru: "Пабы Азии" }),
  lounge: catAll("lounge", { zh: "亚洲酒廊与Speakeasy", th: "Lounge & Speakeasy เอเชีย", id: "Lounge Asia", ja: "アジア・ラウンジ", ko: "아시아 라운지", ru: "Лаунжи Азии" }),
  "sky-bar": catAll("sky-bar", { zh: "亚洲屋顶酒吧Sky Bar", th: "Sky Bar เอเชีย", id: "Sky Bar Asia", ja: "アジア・スカイバー", ko: "아시아 스카이 바", ru: "Sky Bar Азии" }),
  "night-market": catAll("night-market", { zh: "亚洲夜市", th: "ตลาดกลางคืนเอเชีย", id: "Pasar Malam Asia", ja: "アジア・ナイトマーケット", ko: "아시아 야시장", ru: "Ночные рынки Азии" }),
  spa: catAll("spa", { zh: "亚洲Spa温泉", th: "Spa & Onsen เอเชีย", id: "Spa Asia", ja: "アジア・スパ", ko: "아시아 스파", ru: "Спа Азии" }),
  massage: catAll("massage", { zh: "亚洲按摩会所", th: "นวดเอเชีย", id: "Massage Asia", ja: "アジア・マッサージ", ko: "아시아 마사지", ru: "Массаж Азии" }),
  hotel: catAll("hotel", { zh: "亚洲夜生活酒店", th: "โรงแรมไนท์ไลฟ์เอเชีย", id: "Hotel Nightlife Asia", ja: "アジア・ホテル", ko: "아시아 호텔", ru: "Отели Азии" }),
  restaurants: catAll("restaurants", { zh: "亚洲夜生活区餐厅", th: "ร้านอาหารไนท์ไลฟ์เอเชีย", id: "Restoran Asia", ja: "アジア・レストラン", ko: "아시아 레스토랑", ru: "Рестораны Азии" }),
  breakfast: catAll("breakfast", { zh: "亚洲早餐", th: "อาหารเช้าเอเชีย", id: "Sarapan Asia", ja: "アジア・朝食", ko: "아시아 조식", ru: "Завтраки Азии" }),
  supper: catAll("supper", { zh: "亚洲深夜宵夜", th: "สุปเปอร์หลังเที่ยงคืนเอเชีย", id: "Supper Asia", ja: "アジア・深夜食", ko: "아시아 심야 식사", ru: "Поздний ужин Азии" }),
};
