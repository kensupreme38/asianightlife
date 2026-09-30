import type { LocalizedPageSEO } from "./types";
import type { LocaleSEOMap } from "./types";

function bundle(partial: Omit<LocalizedPageSEO, "faqs"> & { faqs?: LocalizedPageSEO["faqs"] }): LocalizedPageSEO {
  return { faqs: [], ...partial };
}

/** zh / th / id / ja / ko / ru SEO for all countries — SG & VN are richest */
export const INTL_COUNTRY_SEO: Record<string, LocaleSEOMap> = {
  Singapore: {
    zh: bundle({
      seoTitle: "新加坡夜生活2026 – 顶级KTV、俱乐部、VIP包厢预订 | Asia Night Life",
      seoDescription:
        "预订新加坡已验证KTV、夜店、Live House和VIP包厢。克拉码头、乌节路。WhatsApp礼宾24/7。",
      seoKeywords: ["新加坡夜生活", "新加坡KTV", "新加坡俱乐部", "克拉码头酒吧", "乌节路KTV"],
      heroTitle: "新加坡夜生活",
      heroSubtitle: "KTV • 俱乐部 • Live House • VIP包厢",
      intro:
        "新加坡是东南亚顶级夜生活中心——从乌节路KTV到克拉码头俱乐部。浏览已验证场所，WhatsApp即时预订。",
      faqs: [
        {
          question: "如何预订新加坡KTV？",
          answer: "选择场所，填写日期和人数，通过WhatsApp确认。礼宾24/7支持中文和英文。",
        },
        {
          question: "去新加坡酒吧需要带什么证件？",
          answer: "携带护照或身份证原件。大多数场所要求18岁以上。建议Smart Casual着装。",
        },
      ],
    }),
    th: bundle({
      seoTitle: "ไนท์ไลฟ์สิงคโปร์ 2026 – KTV คลับ VIP | Asia Night Life",
      seoDescription:
        "จอง KTV คลับ Live House และ VIP lounge ที่ verified ในสิงคโปร์ Clarke Quay Orchard ผ่าน WhatsApp 24/7",
      seoKeywords: ["ไนท์ไลฟ์สิงคโปร์", "ktv สิงคโปร์", "คลับสิงคโปร์", "clarke quay"],
      heroTitle: "ไนท์ไลฟ์สิงคโปร์",
      heroSubtitle: "KTV • คลับ • Live House • VIP",
      intro: "สิงคโปร์เป็นศูนย์กลางไนท์ไลฟ์ระดับพรีเมียมของเอเชียตะวันออกเฉียงใต้ จองผ่าน Asia Night Life",
    }),
    id: bundle({
      seoTitle: "Nightlife Singapura 2026 – KTV, Klub & VIP | Asia Night Life",
      seoDescription:
        "Pesan KTV, klub, live house dan VIP lounge terverifikasi di Singapura. Clarke Quay, Orchard. WhatsApp 24/7.",
      seoKeywords: ["nightlife singapura", "ktv singapura", "klub singapura", "booking ktv singapore"],
      heroTitle: "Nightlife Singapura",
      heroSubtitle: "KTV • Klub • Live House • VIP Lounge",
      intro: "Singapura adalah pusat nightlife premium Asia Tenggara. Pesan venue terverifikasi via WhatsApp.",
    }),
    ja: bundle({
      seoTitle: "シンガポールナイトライフ2026 – KTV・クラブ・VIP予約 | Asia Night Life",
      seoDescription:
        "シンガポールの認証済みKTV、クラブ、ライブハウス、VIPラウンジを予約。クラークキー、オーチャード。WhatsApp 24時間。",
      seoKeywords: ["シンガポール ナイトライフ", "シンガポール KTV", "クラークキー クラブ"],
      heroTitle: "シンガポール・ナイトライフ",
      heroSubtitle: "KTV • クラブ • ライブハウス • VIP",
      intro: "シンガポールは東南アジア屈指のナイトライフ都市。認証済み店舗をWhatsAppで即予約。",
    }),
    ko: bundle({
      seoTitle: "싱가포르 나이트라이프 2026 – KTV·클럽·VIP 예약 | Asia Night Life",
      seoDescription:
        "싱가포르 인증 KTV, 클럽, 라이브 하우스, VIP 라운지 예약. 클라크키, 오차드. WhatsApp 24/7.",
      seoKeywords: ["싱가포르 나이트라이프", "싱가포르 KTV", "싱가포르 클럽", "클라크키"],
      heroTitle: "싱가포르 나이트라이프",
      heroSubtitle: "KTV • 클럽 • 라이브 하우스 • VIP",
      intro: "싱가포르는 동남아 프리미엄 나이트라이프 허브입니다. WhatsApp으로 즉시 예약하세요.",
    }),
    ru: bundle({
      seoTitle: "Ночная жизнь Сингапура 2026 – KTV, клубы, VIP | Asia Night Life",
      seoDescription:
        "Бронируйте проверенные KTV, клубы и VIP-лаунжи в Сингапуре. Clarke Quay, Orchard. WhatsApp 24/7.",
      seoKeywords: ["ночная жизнь сингапур", "ktv сингапур", "клубы сингапур"],
      heroTitle: "Ночная жизнь Сингапура",
      heroSubtitle: "KTV • Клубы • Live House • VIP",
      intro: "Сингапур — премиальный ночной хаб Юго-Восточной Азии. Бронируйте через WhatsApp.",
    }),
  },
  Vietnam: {
    zh: bundle({
      seoTitle: "越南夜生活2026 – 胡志明市、河内KTV预订 | Asia Night Life",
      seoDescription:
        "探索越南夜生活——胡志明市、河内及更多。预订已验证KTV、Live House和VIP包厢。WhatsApp礼宾24/7。",
      seoKeywords: ["越南夜生活", "胡志明市KTV", "河内夜生活", "西贡KTV"],
      heroTitle: "越南夜生活",
      heroSubtitle: "西贡 • 河内 • 沿海城市 • KTV",
      intro: "从胡志明市第一郡到河内老城区，越南拥有充满活力的KTV和屋顶酒吧。在此预订已验证场所。",
      faqs: [
        {
          question: "越南哪个城市夜生活最丰富？",
          answer: "胡志明市和河内选择最多。岘港、芽庄也在快速发展。",
        },
      ],
    }),
    th: bundle({
      seoTitle: "ไนท์ไลฟ์เวียดนาม 2026 – HCMC ฮานอย KTV | Asia Night Life",
      seoDescription: "จอง KTV live house และ VIP lounge ที่ verified ในเวียดนาม ไซ่ง่อน ฮานอย WhatsApp 24/7",
      seoKeywords: ["ไนท์ไลฟ์เวียดนาม", "ktv ไซ่ง่อน", "ฮานอย ไนท์ไลฟ์"],
      heroTitle: "ไนท์ไลฟ์เวียดนาม",
      heroSubtitle: "ไซ่ง่อน • ฮานอย • KTV",
      intro: "เวียดนามมีไนท์ไลฟ์ที่คึกคักตั้งแต่เขต 1 ไปจนถึงเมืองเก่าฮานอย",
    }),
    id: bundle({
      seoTitle: "Nightlife Vietnam 2026 – HCMC, Hanoi KTV | Asia Night Life",
      seoDescription:
        "Pesan KTV, live house dan VIP lounge terverifikasi di Vietnam. Saigon, Hanoi. WhatsApp 24/7.",
      seoKeywords: ["nightlife vietnam", "ktv saigon", "hanoi nightlife"],
      heroTitle: "Nightlife Vietnam",
      heroSubtitle: "Saigon • Hanoi • Kota Pesisir • KTV",
      intro: "Dari District 1 Saigon hingga Old Quarter Hanoi — temukan venue terverifikasi di sini.",
    }),
    ja: bundle({
      seoTitle: "ベトナム・ナイトライフ2026 – ホーチミン・ハノイKTV | Asia Night Life",
      seoDescription:
        "ベトナムの認証済みKTV、ライブハウス、VIPラウンジを予約。サイゴン、ハノイ。WhatsApp 24時間。",
      seoKeywords: ["ベトナム ナイトライフ", "ホーチミン KTV", "ハノイ ナイトライフ"],
      heroTitle: "ベトナム・ナイトライフ",
      heroSubtitle: "サイゴン • ハノイ • KTV",
      intro: "サイゴン第1区からハノイ旧市街まで、活気あるナイトライフを予約。",
    }),
    ko: bundle({
      seoTitle: "베트남 나이트라이프 2026 – 호치민·하노이 KTV | Asia Night Life",
      seoDescription:
        "베트남 인증 KTV, 라이브 하우스, VIP 라운지 예약. 사이공, 하노이. WhatsApp 24/7.",
      seoKeywords: ["베트남 나이트라이프", "사이공 KTV", "하노이 클럽"],
      heroTitle: "베트남 나이트라이프",
      heroSubtitle: "사이공 • 하노이 • KTV",
      intro: "사이공 1군부터 하노이 구시가지까지, 검증된 베트남 나이트라이프를 예약하세요.",
    }),
    ru: bundle({
      seoTitle: "Ночная жизнь Вьетнама 2026 – Хошимин, Ханой KTV | Asia Night Life",
      seoDescription:
        "Бронируйте проверенные KTV и клубы во Вьетнаме. Сайгон, Ханой. WhatsApp 24/7.",
      seoKeywords: ["ночная жизнь вьетнам", "ktv сайгон", "ханой nightlife"],
      heroTitle: "Ночная жизнь Вьетнама",
      heroSubtitle: "Сайгон • Ханой • KTV",
      intro: "От Сайгона до Ханоя — яркая ночная жизнь Вьетнама с проверенными площадками.",
    }),
  },
  Thailand: {
    zh: bundle({
      seoTitle: "泰国夜生活2026 – 曼谷俱乐部与KTV | Asia Night Life",
      seoDescription: "预订曼谷Sukhumvit、RCA俱乐部和KTV。探索芭提雅、普吉、清迈夜生活。",
      seoKeywords: ["泰国夜生活", "曼谷俱乐部", "曼谷KTV"],
      heroTitle: "泰国夜生活",
      heroSubtitle: "曼谷 • 芭提雅 • 普吉 • 清迈",
      intro: "泰国夜生活从曼谷世界级俱乐部到海滩派对，预订已验证场所。",
    }),
    th: bundle({
      seoTitle: "ไนท์ไลฟ์ไทย 2026 – คลับกรุงเทพ KTV | Asia Night Life",
      seoDescription: "จองคลับ KTV และสกายบาร์ในกรุงเทพ สุขุมวิท RCA พัทยา ภูเก็ต เชียงใหม่",
      seoKeywords: ["ไนท์ไลฟ์ไทย", "คลับกรุงเทพ", "ktv กรุงเทพ", "rca"],
      heroTitle: "ไนท์ไลฟ์ประเทศไทย",
      heroSubtitle: "กรุงเทพ • พัทยา • ภูเก็ต • เชียงใหม่",
      intro: "ไนท์ไลฟ์ไทยตั้งแต่คลับระดับโลกในกรุงเทพไปจนถึง KTV พรีเมียม จองผ่าน WhatsApp",
      faqs: [
        {
          question: "ย่านไหนน่าไปที่สุดในกรุงเทพ?",
          answer: "สุขุมวิท (ซอย 11) ทองหล่อ/เอกมัย และ RCA เป็นย่านหลัก",
        },
      ],
    }),
    id: bundle({
      seoTitle: "Nightlife Thailand 2026 – Klub Bangkok & KTV | Asia Night Life",
      seoDescription: "Pesan klub dan KTV Bangkok, Pattaya, Phuket. Venue terverifikasi via WhatsApp.",
      seoKeywords: ["nightlife thailand", "klub bangkok", "ktv bangkok"],
      heroTitle: "Nightlife Thailand",
      heroSubtitle: "Bangkok • Pattaya • Phuket • Chiang Mai",
      intro: "Klub kelas dunia di Bangkok dan KTV premium — pesan dengan percaya diri.",
    }),
    ja: bundle({
      seoTitle: "タイ・ナイトライフ2026 – バンコククラブ・KTV | Asia Night Life",
      seoDescription: "バンコク、パタヤ、プーケットのクラブとKTVを予約。WhatsApp対応。",
      seoKeywords: ["タイ ナイトライフ", "バンコク クラブ", "バンコク KTV"],
      heroTitle: "タイ・ナイトライフ",
      heroSubtitle: "バンコク • パタヤ • プーケット • チェンマイ",
      intro: "スカイバーからRCAのクラブまで、認証済み店舗を予約。",
    }),
    ko: bundle({
      seoTitle: "태국 나이트라이프 2026 – 방콕 클럽·KTV | Asia Night Life",
      seoDescription: "방콕, 파타야, 푸켓 클럽 및 KTV 예약. WhatsApp 24/7.",
      seoKeywords: ["태국 나이트라이프", "방콕 클럽", "방콕 KTV"],
      heroTitle: "태국 나이트라이프",
      heroSubtitle: "방콕 • 파타야 • 푸켓 • 치앙마이",
      intro: "방콕 세계적 클럽부터 프리미엄 KTV까지 예약하세요.",
    }),
    ru: bundle({
      seoTitle: "Ночная жизнь Таиланда 2026 – клубы Бангкока | Asia Night Life",
      seoDescription: "Бронируйте клубы и KTV в Бангкоке, Паттайе, Пхукете. WhatsApp 24/7.",
      seoKeywords: ["ночная жизнь таиланд", "клубы бангкок", "ktv бангкок"],
      heroTitle: "Ночная жизнь Таиланда",
      heroSubtitle: "Бангкок • Паттайя • Пхукет • Чиангмай",
      intro: "От клубов Сукхумвита до пляжных вечеринок — проверенные площадки Таиланда.",
    }),
  },
  Malaysia: {
    zh: bundle({
      seoTitle: "马来西亚夜生活2026 – 吉隆坡、新山KTV | Asia Night Life",
      seoDescription: "探索吉隆坡、槟城、新山夜生活。已验证KTV和俱乐部，WhatsApp预订。",
      seoKeywords: ["马来西亚夜生活", "吉隆坡KTV", "新山夜生活"],
      heroTitle: "马来西亚夜生活",
      heroSubtitle: "吉隆坡 • 槟城 • 新山 • 东马",
      intro: "吉隆坡都市夜生活与新山跨境娱乐，一站式预订。",
    }),
    th: bundle({
      seoTitle: "ไนท์ไลฟ์มาเลเซีย 2026 – KL จอร์ฮ์ KTV | Asia Night Life",
      seoDescription: "จอง KTV และคลับในกัวลาลัมเปอร์ ปีนัง จอร์ฮ์บาหรู",
      seoKeywords: ["ไนท์ไลฟ์มาเลเซีย", "ktv กัวลาลัมเปอร์", "คลับ kl"],
      heroTitle: "ไนท์ไลฟ์มาเลเซีย",
      heroSubtitle: "KL • ปีนัง • จอร์ฮ์ • มาเลเซียตะวันออก",
      intro: "KTV ยอดนิยมใน KL และ JB — จองผ่าน WhatsApp",
    }),
    id: bundle({
      seoTitle: "Nightlife Malaysia 2026 – KL, Johor KTV | Asia Night Life",
      seoDescription: "Jelajahi nightlife Kuala Lumpur, Penang, Johor Bahru. Pesan via WhatsApp.",
      seoKeywords: ["nightlife malaysia", "ktv kuala lumpur", "klub kl"],
      heroTitle: "Nightlife Malaysia",
      heroSubtitle: "Kuala Lumpur • Penang • Johor • Malaysia Timur",
      intro: "Nightlife kosmopolitan KL dan hiburan lintas batas di Johor Bahru.",
    }),
    ja: bundle({
      seoTitle: "マレーシア・ナイトライフ2026 – KL・ジョホールKTV | Asia Night Life",
      seoDescription: "クアラルンプール、ペナン、ジョホールバルのナイトライフを予約。",
      seoKeywords: ["マレーシア ナイトライフ", "クアラルンプール KTV"],
      heroTitle: "マレーシア・ナイトライフ",
      heroSubtitle: "KL • ペナン • ジョホール",
      intro: "KLのクラブとJBのKTV — 認証済み店舗を予約。",
    }),
    ko: bundle({
      seoTitle: "말레이시아 나이트라이프 2026 – KL·조호바루 KTV | Asia Night Life",
      seoDescription: "쿠알라룸푸르, 조호바루 KTV 및 클럽 예약. WhatsApp 24/7.",
      seoKeywords: ["말레이시아 나이트라이프", "쿠알라룸푸르 KTV"],
      heroTitle: "말레이시아 나이트라이프",
      heroSubtitle: "KL • 조호바루 • 동말레이시아",
      intro: "KL과 싱가포르 인근 조호바루의 나이트라이프를 예약하세요.",
    }),
    ru: bundle({
      seoTitle: "Ночная жизнь Малайзии 2026 – KTV в KL | Asia Night Life",
      seoDescription: "Бронируйте KTV и клубы в Куала-Лумпуре, Джохор-Бару. WhatsApp 24/7.",
      seoKeywords: ["ночная жизнь малайзия", "ktv куала лумпур"],
      heroTitle: "Ночная жизнь Малайзии",
      heroSubtitle: "KL • Пенанг • Джохор",
      intro: "Космополитичная ночная жизнь KL и развлечения у границы с Сингапуром.",
    }),
  },
  Indonesia: {
    zh: bundle({ seoTitle: "印度尼西亚夜生活 – 雅加达俱乐部 | Asia Night Life", seoDescription: "探索雅加达及周边夜生活、KTV和娱乐场所。", seoKeywords: ["印尼夜生活", "雅加达俱乐部"], heroTitle: "印度尼西亚夜生活", heroSubtitle: "雅加达 • 巴厘岛 • 泗水", intro: "印尼夜生活以雅加达大型俱乐部为中心，更多认证场所持续上线。" }),
    th: bundle({ seoTitle: "ไนท์ไลฟ์อินโดนีเซีย – จาการ์ตา | Asia Night Life", seoDescription: "ค้นพบไนท์ไลฟ์ จาการ์ตา KTV และสถานบันเทิง", seoKeywords: ["ไนท์ไลฟ์อินโดนีเซีย", "คลับจาการ์ตา"], heroTitle: "ไนท์ไลฟ์อินโดนีเซีย", heroSubtitle: "จาการ์ตา • บาหลี", intro: "ฉากไนท์ไลฟ์อินโดนีเซียกำลังขยายบนแพลตฟอร์ม" }),
    id: bundle({ seoTitle: "Nightlife Indonesia 2026 – Jakarta & Bali | Asia Night Life", seoDescription: "Temukan klub, KTV, dan venue hiburan terverifikasi di Indonesia.", seoKeywords: ["nightlife indonesia", "klub jakarta", "ktv jakarta"], heroTitle: "Nightlife Indonesia", heroSubtitle: "Jakarta • Bali • Surabaya", intro: "Klub megah Jakarta dan distrik hiburan — listing terus bertambah." }),
    ja: bundle({ seoTitle: "インドネシア・ナイトライフ – ジャカルタ | Asia Night Life", seoDescription: "ジャカルタのクラブとKTVを探索。認証店舗を予約。", seoKeywords: ["インドネシア ナイトライフ", "ジャカルタ クラブ"], heroTitle: "インドネシア・ナイトライフ", heroSubtitle: "ジャカルタ • バリ", intro: "ジャカルタを中心に認証店舗が拡大中。" }),
    ko: bundle({ seoTitle: "인도네시아 나이트라이프 – 자카르타 | Asia Night Life", seoDescription: "자카르타 클럽 및 KTV 예약.", seoKeywords: ["인도네시아 나이트라이프", "자카르타 클럽"], heroTitle: "인도네시아 나이트라이프", heroSubtitle: "자카르타 • 발리", intro: "자카르타 메가 클럽 중심의 나이트라이프." }),
    ru: bundle({ seoTitle: "Ночная жизнь Индонезии – Джакарта | Asia Night Life", seoDescription: "Клубы и KTV в Джакарте и других городах.", seoKeywords: ["ночная жизнь индонезия", "клубы джакарта"], heroTitle: "Ночная жизнь Индонезии", heroSubtitle: "Джакарта • Бали", intro: "Растущая ночная сцена Индонезии на Asia Night Life." }),
  },
  Cambodia: {
    zh: bundle({ seoTitle: "柬埔寨夜生活 – 金边场所 | Asia Night Life", seoDescription: "探索柬埔寨金边及周边KTV和娱乐场所。", seoKeywords: ["柬埔寨夜生活", "金边KTV"], heroTitle: "柬埔寨夜生活", heroSubtitle: "金边 • 暹粒", intro: "金边河畔酒吧和KTV正在发展，浏览认证场所。" }),
    th: bundle({ seoTitle: "ไนท์ไลฟ์กัมพูชา – พนมเปญ | Asia Night Life", seoDescription: "KTV และบาร์ริมแม่น้ำในพนมเปญ", seoKeywords: ["ไนท์ไลฟ์กัมพูชา", "ktv พนมเปญ"], heroTitle: "ไนท์ไลฟ์กัมพูชา", heroSubtitle: "พนมเปญ • เสียมราฐ", intro: "ฉากไนท์ไลฟ์ที่กำลังเติบโตในกัมพูชา" }),
    id: bundle({ seoTitle: "Nightlife Kamboja – Phnom Penh | Asia Night Life", seoDescription: "Jelajahi KTV dan venue hiburan di Kamboja.", seoKeywords: ["nightlife kamboja", "ktv phnom penh"], heroTitle: "Nightlife Kamboja", heroSubtitle: "Phnom Penh • Siem Reap", intro: "Scene nightlife berkembang di Phnom Penh." }),
    ja: bundle({ seoTitle: "カンボジア・ナイトライフ – プノンペン | Asia Night Life", seoDescription: "プノンペンのKTVとバーを探索。", seoKeywords: ["カンボジア ナイトライフ"], heroTitle: "カンボジア・ナイトライフ", heroSubtitle: "プノンペン • シェムリアップ", intro: "プノンペンで成長中のナイトライフ。" }),
    ko: bundle({ seoTitle: "캄보디아 나이트라이프 – 프놈펜 | Asia Night Life", seoDescription: "프놈펜 KTV 및 엔터테인먼트 예약.", seoKeywords: ["캄보디아 나이트라이프"], heroTitle: "캄보디아 나이트라이프", heroSubtitle: "프놈펜 • 시엠립", intro: "성장하는 캄보디아 나이트라이프." }),
    ru: bundle({ seoTitle: "Ночная жизнь Камбоджи – Пномпень | Asia Night Life", seoDescription: "KTV и бары в Пномпене.", seoKeywords: ["ночная жизнь камбоджа"], heroTitle: "Ночная жизнь Камбоджи", heroSubtitle: "Пномпень • Сиемреап", intro: "Развивающаяся ночная сцена Камбоджи." }),
  },
  Japan: {
    zh: bundle({ seoTitle: "日本夜生活 – 东京俱乐部与KTV | Asia Night Life", seoDescription: "探索东京、大阪夜生活、KTV和高级酒廊。", seoKeywords: ["日本夜生活", "东京俱乐部", "东京KTV"], heroTitle: "日本夜生活", heroSubtitle: "东京 • 大阪", intro: "从霓虹东京到高端卡拉OK，认证场所持续扩展。" }),
    th: bundle({ seoTitle: "ไนท์ไลฟ์ญี่ปุ่น – โตเกียว | Asia Night Life", seoDescription: "คลับและคาราโอเกะในโตเกียว โอซากา", seoKeywords: ["ไนท์ไลฟ์ญี่ปุ่น", "คลับโตเกียว"], heroTitle: "ไนท์ไลฟ์ญี่ปุ่น", heroSubtitle: "โตเกียว • โอซากา", intro: "วัฒนธรรมคลับและคาราโอเกะระดับพรีเมียม" }),
    id: bundle({ seoTitle: "Nightlife Jepang – Tokyo & Osaka | Asia Night Life", seoDescription: "Klub, KTV, dan lounge premium di Jepang.", seoKeywords: ["nightlife jepang", "klub tokyo"], heroTitle: "Nightlife Jepang", heroSubtitle: "Tokyo • Osaka", intro: "Dari distrik neon Tokyo hingga karaoke premium." }),
    ja: bundle({ seoTitle: "日本のナイトライフ2026 – 東京クラブ・KTV | Asia Night Life", seoDescription: "東京・大阪の認証済みクラブ、カラオケ、ラウンジを予約。", seoKeywords: ["日本 ナイトライフ", "東京 クラブ", "東京 カラオケ"], heroTitle: "日本のナイトライフ", heroSubtitle: "東京 • 大阪 • 歓楽街", intro: "ネオン輝く東京からプレミアムカラオケまで、認証店舗を予約。" }),
    ko: bundle({ seoTitle: "일본 나이트라이프 – 도쿄·오사카 | Asia Night Life", seoDescription: "도쿄, 오사카 클럽 및 노래방 예약.", seoKeywords: ["일본 나이트라이프", "도쿄 클럽"], heroTitle: "일본 나이트라이프", heroSubtitle: "도쿄 • 오사카", intro: "도쿄 네온 거리부터 프리미엄 노래방까지." }),
    ru: bundle({ seoTitle: "Ночная жизнь Японии – Токио | Asia Night Life", seoDescription: "Клубы и караоке в Токио и Осаке.", seoKeywords: ["ночная жизнь япония", "клубы токио"], heroTitle: "Ночная жизнь Японии", heroSubtitle: "Токио • Осака", intro: "От неонового Токио до премиум-караоке." }),
  },
  Macao: {
    zh: bundle({ seoTitle: "澳门夜生活 – 赌场与娱乐 | Asia Night Life", seoDescription: "探索澳门赌场度假村、俱乐部和娱乐场所。", seoKeywords: ["澳门夜生活", "澳门俱乐部"], heroTitle: "澳门夜生活", heroSubtitle: "路氹 • 澳门半岛", intro: "澳门融合世界级赌场与夜生活俱乐部。" }),
    th: bundle({ seoTitle: "ไนท์ไลฟ์มาเก๊า – คาสิโน | Asia Night Life", seoDescription: "คลับและสถานบันเทิงในมาเก๊า", seoKeywords: ["ไนท์ไลฟ์มาเก๊า"], heroTitle: "ไนท์ไลฟ์มาเก๊า", heroSubtitle: "Cotai • คาบสมุทร", intro: "รีสอร์ตคาสิโนและคลับในมาเก๊า" }),
    id: bundle({ seoTitle: "Nightlife Makau – Kasino & Hiburan | Asia Night Life", seoDescription: "Klub dan venue hiburan di Makau.", seoKeywords: ["nightlife makau"], heroTitle: "Nightlife Makau", heroSubtitle: "Cotai • Semenanjung", intro: "Kasino kelas dunia dan klub di Makau." }),
    ja: bundle({ seoTitle: "マカオ・ナイトライフ – カジノ＆クラブ | Asia Night Life", seoDescription: "マカオのカジノリゾートとクラブを探索。", seoKeywords: ["マカオ ナイトライフ"], heroTitle: "マカオ・ナイトライフ", heroSubtitle: "コタイ • 半島", intro: "カジノとクラブが融合するマカオの夜。" }),
    ko: bundle({ seoTitle: "마카오 나이트라이프 – 카지노 | Asia Night Life", seoDescription: "마카오 카지노 리조트 및 클럽.", seoKeywords: ["마카오 나이트라이프"], heroTitle: "마카오 나이트라이프", heroSubtitle: "코타이 • 반도", intro: "세계적 카지노와 클럽이 있는 마카오." }),
    ru: bundle({ seoTitle: "Ночная жизнь Макао – казино | Asia Night Life", seoDescription: "Клубы и развлечения в Макао.", seoKeywords: ["ночная жизнь макао"], heroTitle: "Ночная жизнь Макао", heroSubtitle: "Котай • Полуостров", intro: "Казино и клубы Макао." }),
  },
  Philippines: {
    zh: bundle({ seoTitle: "菲律宾夜生活 – 马尼拉 | Asia Night Life", seoDescription: "探索马尼拉、宿务KTV和俱乐部。", seoKeywords: ["菲律宾夜生活", "马尼拉俱乐部"], heroTitle: "菲律宾夜生活", heroSubtitle: "马尼拉 • 宿务", intro: "马尼拉都市夜生活中心，宿务等城市快速发展。" }),
    th: bundle({ seoTitle: "ไนท์ไลฟ์ฟิลิปปินส์ – มะนิลา | Asia Night Life", seoDescription: "คลับและ KTV ในมะนิลา เซบู", seoKeywords: ["ไนท์ไลฟ์ฟิลิปปินส์"], heroTitle: "ไนท์ไลฟ์ฟิลิปปินส์", heroSubtitle: "มะนิลา • เซบู", intro: "ไนท์ไลฟ์มหานครในฟิลิปปินส์" }),
    id: bundle({ seoTitle: "Nightlife Filipina – Manila | Asia Night Life", seoDescription: "KTV dan klub di Manila, Cebu.", seoKeywords: ["nightlife filipina", "klub manila"], heroTitle: "Nightlife Filipina", heroSubtitle: "Manila • Cebu", intro: "Scene metro Manila yang vibrant." }),
    ja: bundle({ seoTitle: "フィリピン・ナイトライフ – マニラ | Asia Night Life", seoDescription: "マニラ、セブのクラブとKTV。", seoKeywords: ["フィリピン ナイトライフ"], heroTitle: "フィリピン・ナイトライフ", heroSubtitle: "マニラ • セブ", intro: "マニラを中心に活気あるナイトライフ。" }),
    ko: bundle({ seoTitle: "필리핀 나이트라이프 – 마닐라 | Asia Night Life", seoDescription: "마닐라, 세부 클럽 및 KTV.", seoKeywords: ["필리핀 나이트라이프"], heroTitle: "필리핀 나이트라이프", heroSubtitle: "마닐라 • 세부", intro: "마닐라 중심의 활기찬 나이트라이프." }),
    ru: bundle({ seoTitle: "Ночная жизнь Филиппин – Манила | Asia Night Life", seoDescription: "KTV и клубы в Маниле и Себу.", seoKeywords: ["ночная жизнь филиппины"], heroTitle: "Ночная жизнь Филиппин", heroSubtitle: "Манила • Себу", intro: "Яркая ночная жизнь метро Манилы." }),
  },
  "South Korea": {
    zh: bundle({ seoTitle: "韩国夜生活 – 首尔俱乐部与KTV | Asia Night Life", seoDescription: "探索首尔江南、弘大俱乐部和练歌房。", seoKeywords: ["韩国夜生活", "首尔俱乐部", "首尔KTV"], heroTitle: "韩国夜生活", heroSubtitle: "首尔 • 江南 • 弘大", intro: "首尔高端酒廊、弘大俱乐部和练歌房文化。" }),
    th: bundle({ seoTitle: "ไนท์ไลฟ์เกาหลี – โซล | Asia Night Life", seoDescription: "คลับและ 노래방ในโซล กังนัม ฮงแด", seoKeywords: ["ไนท์ไลฟ์เกาหลี", "คลับโซล"], heroTitle: "ไนท์ไลฟ์เกาหลี", heroSubtitle: "โซล • กังนัม • ฮงแด", intro: "คลับและ 노래방พรีเมียมในโซล" }),
    id: bundle({ seoTitle: "Nightlife Korea Selatan – Seoul | Asia Night Life", seoDescription: "Klub dan noraebang (KTV) di Seoul.", seoKeywords: ["nightlife korea", "klub seoul"], heroTitle: "Nightlife Korea Selatan", heroSubtitle: "Seoul • Gangnam • Hongdae", intro: "Lounge Gangnam dan klub Hongdae di Seoul." }),
    ja: bundle({ seoTitle: "韓国・ナイトライフ – ソウル | Asia Night Life", seoDescription: "ソウルのクラブとカラオケ（ノレバン）を予約。", seoKeywords: ["韓国 ナイトライフ", "ソウル クラブ"], heroTitle: "韓国・ナイトライフ", heroSubtitle: "ソウル • カンナム • ホンデ", intro: "江南ラウンジから弘大クラブまで。" }),
    ko: bundle({ seoTitle: "한국 나이트라이프 2026 – 서울 클럽·노래방 | Asia Night Life", seoDescription: "서울 강남, 홍대 클럽 및 노래방 예약. WhatsApp 24/7.", seoKeywords: ["한국 나이트라이프", "서울 클럽", "서울 노래방", "강남 클럽"], heroTitle: "한국 나이트라이프", heroSubtitle: "서울 • 강남 • 홍대", intro: "강남 라운지부터 홍대 클럽까지 인증된 한국 나이트라이프를 예약하세요.", faqs: [{ question: "서울에서 클럽 예약은 어떻게 하나요?", answer: "WhatsApp 컨시어지로 날짜, 인원, 선호 지역을 알려주시면 24/7 지원합니다." }] }),
    ru: bundle({ seoTitle: "Ночная жизнь Кореи – Сеул | Asia Night Life", seoDescription: "Клубы и караоке (noraebang) в Сеуле.", seoKeywords: ["ночная жизнь корея", "клубы сеул"], heroTitle: "Ночная жизнь Южной Кореи", heroSubtitle: "Сеул • Каннам • Хондэ", intro: "Лаунжи Каннама и клубы Хондэ в Сеуле." }),
  },
  Taiwan: {
    zh: bundle({ seoTitle: "台湾夜生活2026 – 台北俱乐部与KTV | Asia Night Life", seoDescription: "探索台北夜生活、KTV、俱乐部和夜市。WhatsApp预订。", seoKeywords: ["台湾夜生活", "台北俱乐部", "台北KTV", "信义区酒吧"], heroTitle: "台湾夜生活", heroSubtitle: "台北 • 信义 • 夜市", intro: "台北屋顶酒吧、KTV和传奇夜市，一站式预订认证场所。", faqs: [{ question: "如何预订台北KTV？", answer: "选择场所后通过WhatsApp确认，礼宾支持中文服务。" }] }),
    th: bundle({ seoTitle: "ไนท์ไลฟ์ไต้หวัน – ไทเป | Asia Night Life", seoDescription: "KTV คลับ และไนท์มาร์เก็ตในไทเป", seoKeywords: ["ไนท์ไลฟ์ไต้หวัน"], heroTitle: "ไนท์ไลฟ์ไต้หวัน", heroSubtitle: "ไทเป • ซินยี่", intro: "บาร์ดาดฟ้าและ KTV ในไทเป" }),
    id: bundle({ seoTitle: "Nightlife Taiwan – Taipei | Asia Night Life", seoDescription: "KTV, klub, dan night market di Taipei.", seoKeywords: ["nightlife taiwan", "klub taipei"], heroTitle: "Nightlife Taiwan", heroSubtitle: "Taipei • Xinyi", intro: "Rooftop bar dan KTV di Taipei." }),
    ja: bundle({ seoTitle: "台湾・ナイトライフ – 台北 | Asia Night Life", seoDescription: "台北のクラブ、KTV、ナイトマーケットを予約。", seoKeywords: ["台湾 ナイトライフ", "台北 クラブ"], heroTitle: "台湾・ナイトライフ", heroSubtitle: "台北 • 信義", intro: "台北のルーフトップバーとKTVを探索。" }),
    ko: bundle({ seoTitle: "대만 나이트라이프 – 타이베이 | Asia Night Life", seoDescription: "타이베이 KTV, 클럽, 나이트마켓 예약.", seoKeywords: ["대만 나이트라이프", "타이베이 클럽"], heroTitle: "대만 나이트라이프", heroSubtitle: "타이베이 • 신이", intro: "타이베이 루프탑 바와 KTV." }),
    ru: bundle({ seoTitle: "Ночная жизнь Тайваня – Тайбэй | Asia Night Life", seoDescription: "KTV, клубы и ночные рынки в Тайбэе.", seoKeywords: ["ночная жизнь тайвань"], heroTitle: "Ночная жизнь Тайваня", heroSubtitle: "Тайбэй • Синьи", intro: "Крыши-бары и KTV Тайбэя." }),
  },
};
