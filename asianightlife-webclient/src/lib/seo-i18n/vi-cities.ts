import type { LocaleSEOMap } from "./types";

/** Vietnamese SEO bundles keyed by city slug */
export const CITY_SEO_VI: LocaleSEOMap = {
  vi: {
    seoTitle: "Top 10+ Quán Bar & Club Singapore Đỉnh Nhất 2026 | Đặt Bàn Asia Night Life",
    seoDescription:
      "Khám phá quán bar nổi tiếng ở Singapore, club Clarke Quay, KTV Orchard. So sánh giá, đọc review và đặt bàn qua WhatsApp concierge 24/7.",
    seoKeywords: [
      "quán bar nổi tiếng ở singapore",
      "club đỉnh nhất clarke quay",
      "đi quẩy ở singapore chỗ nào vui",
      "đặt bàn ktv singapore",
      "ktv singapore giá rẻ",
    ],
    heroTitle: "Ăn Chơi Đêm Singapore",
    heroSubtitle: "KTV • Club • Live House • VIP Lounge",
    intro:
      "Singapore là thủ phủ nightlife hàng đầu Đông Nam Á — từ KTV Orchard đến club Clarke Quay. Asia Night Life kết nối bạn với địa điểm đã xác minh, giá minh bạch và đặt bàn WhatsApp tức thì.",
    faqs: [
      {
        question: "Đặt bàn KTV ở Singapore như thế nào?",
        answer:
          "Chọn địa điểm trên trang này, điền ngày, giờ và số người, sau đó xác nhận qua WhatsApp. Concierge hỗ trợ 24/7 bằng tiếng Việt và tiếng Anh.",
      },
      {
        question: "Giá KTV trung bình ở Singapore là bao nhiêu?",
        answer:
          "Hầu hết session KTV từ SGD 300–900+ tùy phòng, gói đồ uống và khung giờ. Mỗi địa điểm hiển thị giá tham khảo rõ ràng.",
      },
      {
        question: "Đi bar ở Singapore cần mang giấy tờ gì?",
        answer:
          "Mang hộ chiếu hoặc CMND/CCCD gốc. Hầu hết club và bar yêu cầu trên 18 tuổi. Dress code smart casual — không dép, không áo ba lỗ với nam giới.",
      },
      {
        question: "Có cần đặt trước không?",
        answer:
          "Cuối tuần và ngày lễ đông khách. Nên đặt trước ít nhất 24 giờ để đảm bảo phòng VIP.",
      },
    ],
  },
};

export const CITY_SEO_TRANSLATIONS: Record<string, LocaleSEOMap> = {
  "singapore-nightlife": CITY_SEO_VI,
  "ho-chi-minh-city-nightlife": {
    vi: {
      seoTitle: "Ăn Chơi Sài Gòn 2026 – KTV & Club Quận 1 Đỉnh Nhất | Asia Night Life",
      seoDescription:
        "Khám phá nightlife Sài Gòn Quận 1, KTV District 1, live house và VIP lounge. Đặt bàn đã xác minh, giá rõ ràng, concierge WhatsApp 24/7.",
      seoKeywords: [
        "ăn chơi sài gòn",
        "ktv quận 1",
        "club sài gòn",
        "đi quẩy hcm chỗ nào",
        "karaoke sài gòn giá rẻ",
      ],
      heroTitle: "Ăn Chơi Sài Gòn",
      heroSubtitle: "Quận 1 • KTV • Live House • Rooftop Bar",
      intro:
        "Sài Gòn không ngủ — từ bar rooftop Quận 1 đến KTV huyền thoại. HCMC là một trong những nightlife sôi động nhất Việt Nam. Đặt bàn an tâm qua Asia Night Life.",
      faqs: [
        {
          question: "Khu nào ăn chơi đêm tốt nhất ở Sài Gòn?",
          answer:
            "Quận 1 (Bùi Viện, Lê Thánh Tôn) là trung tâm chính. Quận 3 và Quận 5 (Chợ Lớn) cũng có nhiều KTV chất lượng.",
        },
        {
          question: "Khách du lịch có đặt KTV ở Việt Nam được không?",
          answer:
            "Có. Concierge hỗ trợ khách quốc tế chọn địa điểm, tư vấn giá và xác nhận qua WhatsApp bằng tiếng Anh và tiếng Việt.",
        },
        {
          question: "KTV ở Sài Gòn giá bao nhiêu?",
          answer:
            "Thường từ 2–5 triệu VND+ tùy hạng địa điểm và gói. Xem chi tiết từng venue trên trang.",
        },
      ],
    },
  },
  "bangkok-nightlife": {
    vi: {
      seoTitle: "Club Bangkok Đỉnh Nhất 2026 – Sukhumvit & RCA | Asia Night Life",
      seoDescription:
        "Đặt club, KTV và sky bar Bangkok tại Sukhumvit, Thonglor, RCA. Địa điểm xác minh, giá công khai, đặt bàn WhatsApp.",
      seoKeywords: [
        "club bangkok",
        "ăn chơi bangkok",
        "sukhumvit club",
        "ktv bangkok",
        "rca bangkok đi quẩy",
      ],
      heroTitle: "Ăn Chơi Bangkok",
      heroSubtitle: "Sukhumvit • Thonglor • RCA • Sky Bar",
      intro:
        "Bangkok có club đẳng cấp thế giới trên Sukhumvit, lounge Thonglor và khu RCA sôi động. Tìm và đặt địa điểm tốt nhất với Asia Night Life.",
      faqs: [
        {
          question: "Khu club nào tốt nhất ở Bangkok?",
          answer: "Sukhumvit (Soi 11), Thonglor/Ekkamai và RCA là 3 khu hàng đầu, mỗi khu một vibe khác nhau.",
        },
        {
          question: "Dress code club Bangkok là gì?",
          answer:
            "Smart casual — không dép, không áo không tay với nam. Xem chi tiết từng club trên trang listing.",
        },
        {
          question: "Có đặt bàn VIP trước được không?",
          answer: "Có. Dùng form đặt bàn hoặc WhatsApp concierge để giữ bàn VIP kèm gói rượu.",
        },
      ],
    },
  },
  "kuala-lumpur-nightlife": {
    vi: {
      seoTitle: "Ăn Chơi Kuala Lumpur 2026 – KTV & Club Bukit Bintang | Asia Night Life",
      seoDescription:
        "Khám phá nightlife KL — club Bukit Bintang, KTV cao cấp và rooftop bar. Đặt địa điểm xác minh tại Kuala Lumpur.",
      seoKeywords: ["ăn chơi kuala lumpur", "ktv kl", "club bukit bintang", "nightlife malaysia"],
      heroTitle: "Ăn Chơi Kuala Lumpur",
      heroSubtitle: "Bukit Bintang • KLCC • KTV Lounge",
      intro:
        "KL kết hợp văn hóa nightlife Malay, Hoa và quốc tế. Từ club Bukit Bintang đến KTV cao cấp — Asia Night Life giúp bạn đặt chỗ nhanh.",
      faqs: [
        {
          question: "Khu nightlife chính ở KL ở đâu?",
          answer: "Bukit Bintang và Changkat là hai phố nightlife chính, mở cửa đến khuya.",
        },
        {
          question: "Địa điểm KL có nhận thẻ không?",
          answer: "Hầu hết KTV và club cao cấp nhận thẻ. Một số venue nhỏ chỉ tiền mặt — hỏi concierge nếu cần.",
        },
      ],
    },
  },
  "johor-bahru-nightlife": {
    vi: {
      seoTitle: "Ăn Chơi Johor Bahru – KTV Gần Singapore 2026 | Asia Night Life",
      seoDescription:
        "Hướng dẫn nightlife JB cho khách Singapore. Đặt KTV và giải trí Johor Bahru, qua cửa khẩu thuận tiện.",
      seoKeywords: ["ăn chơi johor bahru", "ktv jb", "jb gần singapore", "đi jb từ singapore"],
      heroTitle: "Ăn Chơi Johor Bahru",
      heroSubtitle: "Qua Biên Giới • KTV • Giải Trí",
      intro:
        "Chỉ cách Singapore một cây cầu, JB có nightlife giá tốt, đông khách cuối tuần. Duyệt địa điểm xác minh và đặt qua WhatsApp.",
      faqs: [
        {
          question: "JB có phổ biến với người Singapore không?",
          answer: "Có — nhiều khách Singapore sang JB cuối tuần vì giá KTV và giải trí cạnh tranh hơn.",
        },
        {
          question: "Đi địa điểm JB bằng gì?",
          answer: "Hầu hết đi Grab từ CIQ/Checkpoint. Concierge gợi ý venue gần vị trí của bạn.",
        },
      ],
    },
  },
  "hanoi-nightlife": {
    vi: {
      seoTitle: "Ăn Chơi Hà Nội 2026 – Bar Phố Cổ & KTV | Asia Night Life",
      seoDescription:
        "Khám phá nightlife Hà Nội từ Phố Cổ đến Tây Hồ. Đặt KTV, live house và lounge đã xác minh.",
      seoKeywords: ["ăn chơi hà nội", "ktv hà nội", "bar phố cổ", "nightlife hanoi"],
      heroTitle: "Ăn Chơi Hà Nội",
      heroSubtitle: "Phố Cổ • Tây Hồ • Live House",
      intro:
        "Hà Nội có beer street Phố Cổ đặc trưng và KTV lounge cao cấp. Khám phá và đặt bàn qua Asia Night Life.",
      faqs: [
        {
          question: "Người Hà Nội đi chơi đêm ở đâu?",
          answer: "Tạ Hiện (Beer Street) ở Phố Cổ rất nổi tiếng. KTV và venue cao cấp tập trung Ba Đình, Tây Hồ.",
        },
      ],
    },
  },
  "kuching-nightlife": {
    vi: {
      seoTitle: "Ăn Chơi Kuching – Giải Trí Sarawak | Asia Night Life",
      seoDescription: "Khám phá nightlife Kuching, Sarawak. Đặt KTV và lounge đã xác minh.",
      seoKeywords: ["ăn chơi kuching", "ktv kuching", "sarawak nightlife"],
      heroTitle: "Ăn Chơi Kuching",
      heroSubtitle: "Sarawak • KTV • Giải Trí Địa Phương",
      intro: "Kuching có nightlife thư thái với KTV lounge và bar địa phương. Khám phá Sarawak qua Asia Night Life.",
      faqs: [
        {
          question: "Kuching có nightlife gì?",
          answer: "Một số KTV lounge và bar phổ biến với dân địa phương và khách du lịch khám phá Sarawak.",
        },
      ],
    },
  },
  "kota-kinabalu-nightlife": {
    vi: {
      seoTitle: "Ăn Chơi Kota Kinabalu – Sabah 2026 | Asia Night Life",
      seoDescription:
        "Đặt nightlife Kota Kinabalu — KTV, club và beach bar Sabah. Phổ biến với khách Singapore.",
      seoKeywords: ["ăn chơi kota kinabalu", "ktv kk", "sabah nightlife"],
      heroTitle: "Ăn Chơi Kota Kinabalu",
      heroSubtitle: "Sabah • Beach Bar • KTV",
      intro:
        "KK kết hợp vibe đảo với nightlife sôi động. Phổ biến với khách Singapore bay cuối tuần — KTV và club đang phát triển.",
      faqs: [
        {
          question: "KK có phổ biến cho chuyến cuối tuần từ Singapore?",
          answer: "Có — bay ngắn từ Singapore, kết hợp biển và ăn chơi đêm.",
        },
      ],
    },
  },
};
