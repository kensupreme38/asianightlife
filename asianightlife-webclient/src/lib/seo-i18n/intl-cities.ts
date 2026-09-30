import type { LocaleSEOMap } from "./types";
import type { LocalizedPageSEO } from "./types";

function b(partial: Omit<LocalizedPageSEO, "faqs"> & { faqs?: LocalizedPageSEO["faqs"] }): LocalizedPageSEO {
  return { faqs: [], ...partial };
}

const LOCALES = ["zh", "th", "id", "ja", "ko", "ru"] as const;

/** Generate compact city SEO for secondary cities */
function cityIntl(
  names: Record<(typeof LOCALES)[number], { title: string; hero: string; sub: string; intro: string; desc: string; kw: string[] }>
): LocaleSEOMap {
  const map: LocaleSEOMap = {};
  for (const loc of LOCALES) {
    const n = names[loc];
    map[loc] = b({
      seoTitle: n.title,
      seoDescription: n.desc,
      seoKeywords: n.kw,
      heroTitle: n.hero,
      heroSubtitle: n.sub,
      intro: n.intro,
    });
  }
  return map;
}

export const INTL_CITY_SEO: Record<string, LocaleSEOMap> = {
  "singapore-nightlife": {
    zh: b({
      seoTitle: "新加坡夜生活2026 – 顶级KTV、克拉码头俱乐部 | Asia Night Life",
      seoDescription: "预订新加坡乌节路KTV、克拉码头俱乐部、Live House。已验证场所，WhatsApp礼宾24/7。",
      seoKeywords: ["新加坡夜生活", "新加坡KTV", "克拉码头俱乐部", "乌节路KTV", "新加坡酒吧"],
      heroTitle: "新加坡夜生活",
      heroSubtitle: "克拉码头 • 乌节路 • KTV • 俱乐部",
      intro: "新加坡是东南亚顶级夜生活中心——从乌节路KTV到克拉码头俱乐部，WhatsApp即时预订。",
      faqs: [
        { question: "如何预订新加坡KTV？", answer: "选择场所，填写信息，通过WhatsApp确认。支持中文。" },
        { question: "去新加坡酒吧需要带证件吗？", answer: "携带护照或身份证。18岁以上，建议Smart Casual。" },
      ],
    }),
    th: b({
      seoTitle: "ไนท์ไลฟ์สิงคโปร์ 2026 – KTV คลับ Clarke Quay | Asia Night Life",
      seoDescription: "จอง KTV Orchard คลับ Clarke Quay ใน Singapore ผ่าน WhatsApp 24/7",
      seoKeywords: ["ไนท์ไลฟ์สิงคโปร์", "ktv สิงคโปร์", "clarke quay"],
      heroTitle: "ไนท์ไลฟ์สิงคโปร์",
      heroSubtitle: "Clarke Quay • Orchard • KTV • คลับ",
      intro: "ศูนย์กลางไนท์ไลฟ์พรีเมียมของเอเชียตะวันออกเฉียงใต้ จองผ่าน WhatsApp",
    }),
    id: b({
      seoTitle: "Nightlife Singapura 2026 – KTV Clarke Quay | Asia Night Life",
      seoDescription: "Pesan KTV Orchard, klub Clarke Quay di Singapura. WhatsApp 24/7.",
      seoKeywords: ["nightlife singapura", "ktv singapura", "clarke quay"],
      heroTitle: "Nightlife Singapura",
      heroSubtitle: "Clarke Quay • Orchard • KTV • Klub",
      intro: "Hub nightlife premium Asia Tenggara — pesan venue terverifikasi via WhatsApp.",
    }),
    ja: b({
      seoTitle: "シンガポールナイトライフ2026 – KTV・クラークキー | Asia Night Life",
      seoDescription: "オーチャードKTV、クラークキークラブを予約。WhatsApp 24時間。",
      seoKeywords: ["シンガポール ナイトライフ", "シンガポール KTV", "クラークキー"],
      heroTitle: "シンガポール・ナイトライフ",
      heroSubtitle: "クラークキー • オーチャード • KTV",
      intro: "東南アジア屈指のナイトライフ都市。認証済み店舗を即予約。",
    }),
    ko: b({
      seoTitle: "싱가포르 나이트라이프 2026 – KTV·클라크키 | Asia Night Life",
      seoDescription: "오차드 KTV, 클라크키 클럽 예약. WhatsApp 24/7.",
      seoKeywords: ["싱가포르 나이트라이프", "싱가포르 KTV", "클라크키"],
      heroTitle: "싱가포르 나이트라이프",
      heroSubtitle: "클라크키 • 오차드 • KTV • 클럽",
      intro: "동남아 프리미엄 나이트라이프 허브. WhatsApp 즉시 예약.",
    }),
    ru: b({
      seoTitle: "Ночная жизнь Сингапура 2026 – KTV Clarke Quay | Asia Night Life",
      seoDescription: "Бронируйте KTV Orchard и клубы Clarke Quay. WhatsApp 24/7.",
      seoKeywords: ["ночная жизнь сингапур", "ktv сингапур", "clarke quay"],
      heroTitle: "Ночная жизнь Сингапура",
      heroSubtitle: "Clarke Quay • Orchard • KTV • Клубы",
      intro: "Премиальный ночной хаб ЮВА — бронирование через WhatsApp.",
    }),
  },
  "ho-chi-minh-city-nightlife": {
    zh: b({
      seoTitle: "胡志明市夜生活2026 – 第一郡KTV与俱乐部 | Asia Night Life",
      seoDescription: "探索西贡第一郡夜生活、KTV和屋顶酒吧。已验证场所，WhatsApp预订。",
      seoKeywords: ["胡志明市夜生活", "西贡KTV", "第一郡俱乐部", "越南夜生活"],
      heroTitle: "胡志明市夜生活",
      heroSubtitle: "第一郡 • KTV • Live House • 屋顶酒吧",
      intro: "西贡从不入眠——从第一郡屋顶酒吧到传奇KTV，在此预订已验证场所。",
      faqs: [{ question: "胡志明市哪个区夜生活最好？", answer: "第一郡（范五老街、李青吨）是主要中心。" }],
    }),
    th: b({
      seoTitle: "ไนท์ไลฟ์โฮจิมินห์ 2026 – KTV เขต 1 | Asia Night Life",
      seoDescription: "จอง KTV และคลับในไซ่ง่อน เขต 1 ผ่าน WhatsApp",
      seoKeywords: ["ไนท์ไลฟ์ไซ่ง่อน", "ktv เขต 1", "ho chi minh nightlife"],
      heroTitle: "ไนท์ไลฟ์โฮจิมินห์",
      heroSubtitle: "เขต 1 • KTV • Live House",
      intro: "ไซ่ง่อนมีไนท์ไลฟ์ที่คึกคักที่สุดของเวียดนาม",
    }),
    id: b({
      seoTitle: "Nightlife Ho Chi Minh 2026 – KTV District 1 | Asia Night Life",
      seoDescription: "Pesan KTV dan klub di Saigon District 1. WhatsApp 24/7.",
      seoKeywords: ["nightlife saigon", "ktv hcmc", "district 1"],
      heroTitle: "Nightlife Ho Chi Minh",
      heroSubtitle: "Saigon • District 1 • KTV",
      intro: "Saigon tidak pernah tidur — pesan venue terverifikasi di sini.",
    }),
    ja: b({
      seoTitle: "ホーチミン・ナイトライフ2026 – 第1区KTV | Asia Night Life",
      seoDescription: "サイゴン第1区のKTV、クラブを予約。WhatsApp対応。",
      seoKeywords: ["ホーチミン ナイトライフ", "サイゴン KTV"],
      heroTitle: "ホーチミン・ナイトライフ",
      heroSubtitle: "第1区 • KTV • ルーフトップ",
      intro: "ベトナムで最も活気あるナイトライフ都市の一つ。",
    }),
    ko: b({
      seoTitle: "호치민 나이트라이프 2026 – 1군 KTV | Asia Night Life",
      seoDescription: "사이공 1군 KTV, 클럽 예약. WhatsApp 24/7.",
      seoKeywords: ["호치민 나이트라이프", "사이공 KTV"],
      heroTitle: "호치민 나이트라이프",
      heroSubtitle: "1군 • KTV • 라이브 하우스",
      intro: "베트남에서 가장 활기찬 나이트라이프 도시.",
    }),
    ru: b({
      seoTitle: "Ночная жизнь Хошимина 2026 – KTV Район 1 | Asia Night Life",
      seoDescription: "Бронируйте KTV и клубы в Сайгоне, Район 1. WhatsApp 24/7.",
      seoKeywords: ["ночная жизнь хошимин", "ktv сайгон"],
      heroTitle: "Ночная жизнь Хошимина",
      heroSubtitle: "Сайгон • Район 1 • KTV",
      intro: "Сайгон — один из самых ярких ночных городов Вьетнама.",
    }),
  },
  "hanoi-nightlife": cityIntl({
    zh: { title: "河内夜生活2026 – 老城区酒吧与KTV | Asia Night Life", hero: "河内夜生活", sub: "老城区 • 西湖 • Live House", intro: "河内啤酒街与高端KTV。", desc: "探索河内老城区和西湖夜生活。", kw: ["河内夜生活", "河内KTV"] },
    th: { title: "ไนท์ไลฟ์ฮานอย 2026 | Asia Night Life", hero: "ไนท์ไลฟ์ฮานอย", sub: "ย่านเก่า • Tay Ho", intro: "Beer Street และ KTV ใน hanoi", desc: "จอง KTV และ live house ในฮานอย", kw: ["ไนท์ไลฟ์ฮานอย"] },
    id: { title: "Nightlife Hanoi 2026 | Asia Night Life", hero: "Nightlife Hanoi", sub: "Old Quarter • Tay Ho", intro: "Beer street dan KTV Hanoi.", desc: "Pesan venue terverifikasi di Hanoi.", kw: ["nightlife hanoi"] },
    ja: { title: "ハノイ・ナイトライフ2026 | Asia Night Life", hero: "ハノイ・ナイトライフ", sub: "旧市街 • タイホー", intro: "旧市街のビアストリートとKTV。", desc: "ハノイの認証済み店舗を予約。", kw: ["ハノイ ナイトライフ"] },
    ko: { title: "하노이 나이트라이프 2026 | Asia Night Life", hero: "하노이 나이트라이프", sub: "구시가지 • 타요", intro: "하노이 올드쿼터와 KTV.", desc: "하노이 인증 venue 예약.", kw: ["하노이 나이트라이프"] },
    ru: { title: "Ночная жизнь Ханоя 2026 | Asia Night Life", hero: "Ночная жизнь Ханоя", sub: "Старый квартал • Тай Хо", intro: "Пивная улица и KTV Ханоя.", desc: "Бронируйте площадки в Ханое.", kw: ["ночная жизнь ханой"] },
  }),
  "bangkok-nightlife": cityIntl({
    zh: { title: "曼谷夜生活2026 – Sukhumvit俱乐部 | Asia Night Life", hero: "曼谷夜生活", sub: "Sukhumvit • Thonglor • RCA", intro: "曼谷世界级俱乐部与KTV。", desc: "预订Sukhumvit、RCA俱乐部和KTV。", kw: ["曼谷夜生活", "曼谷俱乐部"] },
    th: { title: "ไนท์ไลฟ์กรุงเทพ 2026 – คลับสุขุมวิท RCA | Asia Night Life", hero: "ไนท์ไลฟ์กรุงเทพ", sub: "สุขุมวิท • ทองหล่อ • RCA", intro: "คลับระดับโลกและ KTV ในกรุงเทพ", desc: "จองคลับ Sukhumvit RCA ผ่าน WhatsApp", kw: ["ไนท์ไลฟ์กรุงเทพ", "คลับกรุงเทพ"] },
    id: { title: "Nightlife Bangkok 2026 – Klub Sukhumvit | Asia Night Life", hero: "Nightlife Bangkok", sub: "Sukhumvit • Thonglor • RCA", intro: "Klub kelas dunia di Bangkok.", desc: "Pesan klub dan KTV Bangkok.", kw: ["nightlife bangkok"] },
    ja: { title: "バンコク・ナイトライフ2026 | Asia Night Life", hero: "バンコク・ナイトライフ", sub: "スクンビット • RCA", intro: "世界クラスのクラブとKTV。", desc: "バンコクの認証店舗を予約。", kw: ["バンコク ナイトライフ"] },
    ko: { title: "방콕 나이트라이프 2026 | Asia Night Life", hero: "방콕 나이트라이프", sub: "수쿰빗 • RCA", intro: "방콕 세계적 클럽과 KTV.", desc: "방콕 venue 예약.", kw: ["방콕 나이트라이프"] },
    ru: { title: "Ночная жизнь Бангкока 2026 | Asia Night Life", hero: "Ночная жизнь Бангкока", sub: "Сукхумвит • RCA", intro: "Клубы мирового класса.", desc: "Бронируйте клубы Бангкока.", kw: ["ночная жизнь бангкок"] },
  }),
  "kuala-lumpur-nightlife": cityIntl({
    zh: { title: "吉隆坡夜生活2026 | Asia Night Life", hero: "吉隆坡夜生活", sub: "武吉免登 • KLCC", intro: "武吉免登俱乐部与KTV。", desc: "预订吉隆坡夜生活场所。", kw: ["吉隆坡夜生活"] },
    th: { title: "ไนท์ไลฟ์กัวลาลัมเปอร์ 2026 | Asia Night Life", hero: "ไนท์ไลฟ์ KL", sub: "Bukit Bintang • KLCC", intro: "KTV และคลับใน KL", desc: "จอง venue ในกัวลาลัมเปอร์", kw: ["ไนท์ไลฟ์ kl"] },
    id: { title: "Nightlife Kuala Lumpur 2026 | Asia Night Life", hero: "Nightlife KL", sub: "Bukit Bintang • KLCC", intro: "Klub dan KTV di KL.", desc: "Pesan venue di Kuala Lumpur.", kw: ["nightlife kl"] },
    ja: { title: "クアラルンプール・ナイトライフ2026 | Asia Night Life", hero: "KL・ナイトライフ", sub: "ブキビンタン • KLCC", intro: "KLのクラブとKTV。", desc: "クアラルンプールを予約。", kw: ["クアラルンプール ナイトライフ"] },
    ko: { title: "쿠알라룸푸르 나이트라이프 2026 | Asia Night Life", hero: "KL 나이트라이프", sub: "부킷빈탕 • KLCC", intro: "KL 클럽과 KTV.", desc: "쿠알라룸푸르 예약.", kw: ["쿠알라룸푸르 나이트라이프"] },
    ru: { title: "Ночная жизнь Куала-Лумпура 2026 | Asia Night Life", hero: "Ночная жизнь KL", sub: "Bukit Bintang • KLCC", intro: "Клубы и KTV в KL.", desc: "Бронируйте KL.", kw: ["ночная жизнь kl"] },
  }),
  "johor-bahru-nightlife": cityIntl({
    zh: { title: "新山夜生活 – 靠近新加坡 | Asia Night Life", hero: "新山夜生活", sub: "跨境 • KTV", intro: "新加坡游客周末热门。", desc: "预订新山KTV和娱乐场所。", kw: ["新山夜生活", "柔佛KTV"] },
    th: { title: "ไนท์ไลฟ์จอร์ฮ์บาหรู | Asia Night Life", hero: "ไนท์ไลฟ์ JB", sub: "ใกล้สิงคโปร์ • KTV", intro: "ยอดนิยมกับนักท่องเที่ยวสิงคโปร์", desc: "จอง KTV ในจอร์ฮ์บาหรู", kw: ["ไนท์ไลฟ์ jb"] },
    id: { title: "Nightlife Johor Bahru | Asia Night Life", hero: "Nightlife JB", sub: "Dekat Singapura • KTV", intro: "Populer untuk pengunjung SG.", desc: "Pesan KTV di Johor Bahru.", kw: ["nightlife johor bahru"] },
    ja: { title: "ジョホールバル・ナイトライフ | Asia Night Life", hero: "JB・ナイトライフ", sub: "シンガポール近郊", intro: "週末のSG訪問者に人気。", desc: "ジョホールバルを予約。", kw: ["ジョホールバル"] },
    ko: { title: "조호바루 나이트라이프 | Asia Night Life", hero: "조호바루 나이트라이프", sub: "싱가포르 인근 • KTV", intro: "싱가포르 방문객 인기.", desc: "조호바루 KTV 예약.", kw: ["조호바루 나이트라이프"] },
    ru: { title: "Ночная жизнь Джохор-Бару | Asia Night Life", hero: "Ночная жизнь JB", sub: "У границы с Сингапуром", intro: "Популярно у гостей из Сингапура.", desc: "Бронируйте KTV в JB.", kw: ["ночная жизнь джохор бахру"] },
  }),
  "kuching-nightlife": cityIntl({
    zh: { title: "古晋夜生活 | Asia Night Life", hero: "古晋夜生活", sub: "砂拉越 • KTV", intro: "砂拉越休闲夜生活。", desc: "探索古晋娱乐场所。", kw: ["古晋夜生活"] },
    th: { title: "ไนท์ไลฟ์กูชิง | Asia Night Life", hero: "ไนท์ไลฟ์กูชิง", sub: "ซาราวัก • KTV", intro: "ไนท์ไลฟ์แบบสบายในกูชิง", desc: "จอง venue ในกูชิง", kw: ["กูชิง"] },
    id: { title: "Nightlife Kuching | Asia Night Life", hero: "Nightlife Kuching", sub: "Sarawak • KTV", intro: "Scene santai di Sarawak.", desc: "Venue di Kuching.", kw: ["kuching nightlife"] },
    ja: { title: "クチン・ナイトライフ | Asia Night Life", hero: "クチン・ナイトライフ", sub: "サラワク • KTV", intro: "クチンのナイトライフ。", desc: "クチンの店舗を予約。", kw: ["クチン"] },
    ko: { title: "쿠칭 나이트라이프 | Asia Night Life", hero: "쿠칭 나이트라이프", sub: "사라왁 • KTV", intro: "쿠칭 로컬 나이트라이프.", desc: "쿠칭 venue 예약.", kw: ["쿠칭"] },
    ru: { title: "Ночная жизнь Кучинга | Asia Night Life", hero: "Ночная жизнь Кучинга", sub: "Саравак • KTV", intro: "Спокойная сцена Кучинга.", desc: "Площадки в Кучинге.", kw: ["кучинг"] },
  }),
  "kota-kinabalu-nightlife": cityIntl({
    zh: { title: "亚庇夜生活 | Asia Night Life", hero: "亚庇夜生活", sub: "沙巴 • 海滩酒吧", intro: "新加坡游客周末热门。", desc: "预订亚庇KTV和俱乐部。", kw: ["亚庇夜生活"] },
    th: { title: "ไนท์ไลฟ์โกตาคินาบาลู | Asia Night Life", hero: "ไนท์ไลฟ์ KK", sub: "ซาบาห์ • Beach Bar", intro: "ยอดนิยมจากสิงคโปร์", desc: "จอง venue ใน KK", kw: ["kk nightlife"] },
    id: { title: "Nightlife Kota Kinabalu | Asia Night Life", hero: "Nightlife KK", sub: "Sabah • Beach Bar", intro: "Populer dari Singapura.", desc: "Pesan venue di KK.", kw: ["kk nightlife"] },
    ja: { title: "コタキナバル・ナイトライフ | Asia Night Life", hero: "KK・ナイトライフ", sub: "サバハ • ビーチバー", intro: "SGからの週末旅行に人気。", desc: "コタキナバルを予約。", kw: ["コタキナバル"] },
    ko: { title: "코타키나발루 나이트라이프 | Asia Night Life", hero: "KK 나이트라이프", sub: "사바 • 비치 바", intro: "싱가포르 주말 여행 인기.", desc: "KK 예약.", kw: ["코타키나발루"] },
    ru: { title: "Ночная жизнь Кота-Кинабалу | Asia Night Life", hero: "Ночная жизнь KK", sub: "Сабах • Beach Bar", intro: "Популярно у гостей из Сингапура.", desc: "Бронируйте KK.", kw: ["кота кинабалу"] },
  }),
};
