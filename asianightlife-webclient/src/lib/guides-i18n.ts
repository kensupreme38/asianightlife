import { GUIDE_TRANSLATIONS_PHASE2 } from "./guides-i18n-phase2";
export type LocalizedGuideOverride = {
  title: string;
  description: string;
  keywords: string[];
  readTime?: string;
  content: string;
};

const GUIDE_TRANSLATIONS: Record<string, Record<string, LocalizedGuideOverride>> = {
  "singapore-ktv-guide": {
    vi: {
      title: "Hướng dẫn KTV Singapore 2027 – Khu vực, Đặt phòng & Chi phí",
      description:
        "Tổng hợp các quán KTV tại Singapore theo khu vực (Orchard, Selegie, Bugis, Farrer Park), cách đặt phòng qua WhatsApp và lưu ý phí dịch vụ 10% + 9% GST.",
      keywords: [
        "ktv singapore",
        "hướng dẫn ktv singapore 2027",
        "đặt phòng ktv singapore",
        "karaoke singapore",
        "nightlife singapore",
      ],
      readTime: "8 phút",
      content: `## Hướng dẫn đi KTV tại Singapore 2027

Bạn đang tìm quán KTV ở Singapore cho nhóm bạn, tiệc sinh nhật hay tiếp khách? Hãy bắt đầu từ việc xác định số lượng khách, chọn khu vực thuận tiện di chuyển và hỏi rõ tổng chi phí trước khi xác nhận đặt phòng. Hướng dẫn này tổng hợp danh sách các quán KTV tại Singapore trên Asia Night Life theo từng khu vực, cách đặt phòng nhanh qua WhatsApp và cách tính phí dịch vụ 10% cùng thuế 9% GST.

KTV (Karaoke Television) là mô hình karaoke phòng riêng với hệ thống âm thanh và màn hình lớn. Các địa điểm Singapore trên Asia Night Life thuộc nhóm KTV giải trí buổi tối (nightlife KTV), có phòng riêng nhiều kích cỡ và các gói đồ uống theo buổi. Nếu nhóm bạn chỉ cần phòng hát thuần túy hoặc đi cùng gia đình, hãy ghi rõ nhu cầu khi nhắn đặt chỗ hoặc xem thêm bài [KTV Singapore tốt nhất 2027](/vi/blog/best-ktv-singapore-2026).

<!--SG_VENUES-->

### Tanjong Pagar, Clarke Quay và các khu vực khác

Nếu nhóm bạn muốn gặp nhau tại **Tanjong Pagar**, Clarke Quay, Boat Quay hoặc khu vực khác ở Singapore, hãy ghi rõ khu vực ưu tiên khi gửi yêu cầu đặt bàn. Đội ngũ concierge 24/7 sẽ kiểm tra các quán phù hợp và còn phòng trống gần nhất.

## Cách chọn quán KTV phù hợp tại Singapore

- **Vị trí di chuyển:** So sánh địa chỉ theo khu vực (Orchard, Selegie, Bugis, Farrer Park, Jurong) để chọn điểm hẹn tiện đường nhất cho cả nhóm.
- **Số lượng khách (pax):** Báo chính xác số người tham gia để quán sắp xếp đúng hạng phòng (phòng S, M, L hoặc phòng VIP).
- **Mục đích buổi tối:** Cho biết bạn đi chơi nhóm bạn, tổ chức sinh nhật hay tiếp đối tác, cũng như các yêu cầu riêng về đồ uống.
- **Chi tiết gói phòng:** Hỏi rõ thời lượng sử dụng phòng, danh sách đồ uống đi kèm và các khoản phụ thu như đĩa trái cây (nếu có).
- **Mức chi tiêu tối thiểu (minimum spend):** Xác nhận xem phòng có yêu cầu mức chi tiêu tối thiểu theo tháp bia/chai rượu hay không.
- **Khung giờ hoạt động:** Xem giờ mở cửa trên trang từng quán và chốt khung giờ đến trước khi đi.

## Cách đặt phòng KTV Singapore qua WhatsApp

1. **Chọn quán yêu thích:** Mở trang chi tiết từ danh sách trên hoặc duyệt [Nightlife Singapore](/vi/singapore-nightlife).
2. **Gửi yêu cầu đặt chỗ:** Nhắn trực tiếp [WhatsApp +65 8591 8191](https://wa.me/6585918191) hoặc dùng [trang đặt bàn](/vi/book) để chọn thành phố, tên quán, ngày giờ và số người. Bạn cũng có thể liên hệ Telegram @asianightlifeanl.
3. **Nhận báo giá và kiểm tra phòng:** Concierge kiểm tra tình trạng phòng trống và gửi lại thông tin hạng phòng cùng mức giá tham khảo.
4. **Xác nhận bằng tin nhắn:** Kiểm tra kỹ các điều khoản trước khi chốt. Đặt chỗ chỉ có hiệu lực khi concierge hoặc quán xác nhận rõ ràng qua tin nhắn.
5. **Đến quán và xuất trình xác nhận:** Giữ tin nhắn xác nhận WhatsApp để đưa nhân viên lễ tân khi tới quán.

## Hiểu về phí dịch vụ 10% và 9% GST tại Singapore

Tại Singapore, phần lớn bảng giá niêm yết ở KTV, nhà hàng và bar sử dụng ký hiệu \`++\`:
- **Phí dịch vụ (Service Charge):** thường là **10%**.
- **Thuế hàng hóa & dịch vụ (GST):** **9%** (tính trên tổng tiền sau khi cộng phí dịch vụ).
- **Ví dụ:** Một hóa đơn gốc S$300++ sẽ thành S$300 + S$30 (10%) = S$330, sau đó cộng 9% GST (S$29,70) = **S$359,70** tổng thanh toán.

Luôn hỏi rõ báo giá đã bao gồm \`++\` hay chưa và các khoản phụ thu (nếu có) trước khi xác nhận để tránh bất ngờ khi thanh toán.`,
    },
    zh: {
      title: "新加坡KTV攻略2027 – 分区指南、WhatsApp预订与费用说明",
      description:
        "按区域整理新加坡KTV场所（乌节路、实利基、武吉士、花拉公园），详解WhatsApp预订流程以及10%服务费与9%消费税（GST）计算方式。",
      keywords: [
        "新加坡KTV攻略",
        "新加坡KTV推荐2027",
        "新加坡KTV预订",
        "乌节路KTV",
        "新加坡夜生活",
      ],
      readTime: "8 分钟",
      content: `## 新加坡KTV攻略（2027年版）

计划在新加坡预订KTV？建议先确定同行人数、选择交通方便的区域，并在确认预订前问清完整费用明细。本指南按区域整理 Asia Night Life 收录的新加坡KTV场所，介绍通过 WhatsApp 预订的标准流程，并说明新加坡常见的10%服务费与9%消费税（GST）如何影响最终账单。

KTV（Karaoke Television）是指独立私人包厢卡拉OK。Asia Night Life 收录的新加坡场所主要为夜生活型KTV，提供不同规格的私人包厢与酒水套餐。如果您的同行成员包含家庭或未成年人，或仅需纯唱歌包厢，请在咨询时提前说明，并参考[2027新加坡最佳KTV对比指南](/zh/blog/best-ktv-singapore-2026)。

<!--SG_VENUES-->

### 丹戎巴葛、克拉码头及其他区域

如果您希望安排在**丹戎巴葛（Tanjong Pagar）**、克拉码头（Clarke Quay）、驳船码头（Boat Quay）或新加坡其他片区，请在咨询时注明偏好的位置，我们的24/7中文礼宾团队会为您推荐就近且可预订的场所。

## 如何为团队挑选合适的新加坡KTV

- **地理位置：** 对比上方各区地址（乌节路、实利基、武吉士、花拉公园、裕廊），选择大家最方便到达的集合点。
- **同行人数：** 提供准确人数，方便礼宾为您匹配小房（S）、中房（M）、大房（L）或VIP包厢。
- **活动类型：** 说明是朋友聚会、生日派对还是商务招待，以及是否有特殊需求。
- **套餐内容：** 确认包厢使用时长、包含的酒水或软饮，以及果盘等是否单独计费。
- **最低消费（Minimum Spend）：** 提前确认包厢是否有最低消费要求以及计入低消的项目。
- **营业时间：** 在场所页面查看营业时间，并提前确认到店时段。

## 如何通过 WhatsApp 预订新加坡KTV

1. **挑选场所：** 从上方目录点击场所页面，或浏览[新加坡夜生活频道](/zh/singapore-nightlife)。
2. **发送咨询：** 直接通过 [WhatsApp +65 8591 8191](https://wa.me/6585918191) 联系 Asia Night Life，或在[在线预订页](/zh/book)填写城市、场所、日期、时间及人数；也可通过 Telegram @asianightlifeanl 联系。
3. **核对报价：** 礼宾核实空房后，将回复可选房型与当前套餐价格。
4. **书面确认：** 确认所有细节无误后再回复确认；部分场所高峰期可能需要定金。
5. **到店核验：** 到店时向接待人员出示 WhatsApp 确认信息即可。

## 新加坡 10% 服务费与 9% GST 消费税说明

新加坡多数KTV和夜生活场所的报价标注为 \`++\`：
- **服务费（Service Charge）：** 通常为 **10%**。
- **消费税（GST）：** **9%**（在加计服务费后的金额上计算）。
- **计算示例：** 若套餐原价为 S$300++，加10%服务费后为 S$330，再加9% GST（S$29.70），实际应付总额为 **S$359.70**。

预订前请务必确认报价是净价（Nett）还是未税价（++），以免结账时产生误解。`,
    },
    ko: {
      title: "싱가포르 KTV 가이드 2027 – 지역별 안내, 예약 방법 및 요금 정리",
      description:
        "오차드·셀레기·부기스·패러파크 등 싱가포르 지역별 KTV 목록과 WhatsApp 예약 절차, 10% 봉사료 및 9% GST 계산법을 한눈에 확인하세요.",
      keywords: [
        "싱가포르 KTV 가이드",
        "싱가포르 KTV 추천 2027",
        "싱가포르 KTV 예약",
        "오차드 KTV",
        "싱가포르 나이트라이프",
      ],
      readTime: "8분",
      content: `## 싱가포르 KTV 완벽 가이드 (2027)

싱가포르에서 KTV를 찾고 계신가요? 먼저 동행 인원을 정하고, 이동이 편리한 지역을 고른 뒤, 예약 확정 전에 총 예상 금액을 확인하는 것이 가장 안전합니다. 이 가이드에서는 Asia Night Life에 등록된 싱가포르 KTV를 지역별로 정리하고, WhatsApp 예약 절차와 싱가포르의 10% 봉사료 및 9% GST(부가가치세) 계산 방식을 안내합니다.

KTV(Karaoke Television)는 프라이빗 룸에서 노래와 주류를 즐기는 아시아식 노래방 라운지입니다. Asia Night Life에 소개된 싱가포르 매장은 성인 나이트라이프 KTV 중심으로, 다양한 크기의 룸과 주류 패키지를 제공합니다. 순수 노래방이나 가족 단위 방문이라면 [2027 싱가포르 베스트 KTV 비교](/ko/blog/best-ktv-singapore-2026) 글을 먼저 확인해 보세요.

<!--SG_VENUES-->

### 탄종파가, 클락키 및 기타 지역

**탄종파가(Tanjong Pagar)**, 클락키(Clarke Quay), 보트키(Boat Quay) 등 다른 지역에서 모임을 원하신다면 예약 문의 시 희망 지역을 알려주세요. 24시간 컨시어지가 가장 가까운 예약 가능 매장을 안내해 드립니다.

## 그룹에 맞는 싱가포르 KTV 고르는 법

- **위치:** 위 목록의 주소를 비교해 일행 모두가 이동하기 편한 지역을 선택하세요.
- **인원수(pax):** 정확한 인원을 알려주셔야 S/M/L 또는 VIP 룸을 알맞게 배정받을 수 있습니다.
- **모임 성격:** 친구 모임, 생일 파티, 비즈니스 접대 등 목적과 요청 사항을 미리 전달하세요.
- **패키지 구성:** 룸 이용 시간, 포함 주류, 과일 플래터 등 추가 비용 여부를 확인하세요.
- **최소 주문 금액(Minimum Spend):** 룸별 미니멈 스펜드 조건과 포함 항목을 사전에 체크하세요.
- **영업시간:** 각 매장 페이지에서 영업시간을 확인하고 방문 시간을 조율하세요.

## WhatsApp으로 싱가포르 KTV 예약하는 방법

1. **매장 선택:** 위 디렉터리나 [싱가포르 나이트라이프](/ko/singapore-nightlife) 페이지에서 매장을 선택합니다.
2. **문의 전송:** [WhatsApp +65 8591 8191](https://wa.me/6585918191)로 직접 메시지하거나 [예약 페이지](/ko/book)에서 도시·매장·날짜·시간·인원을 선택하세요. Telegram(@asianightlifeanl) 문의도 가능합니다.
3. **견적 확인:** 컨시어지가 빈 룸과 패키지 요금을 확인해 회신합니다.
4. **예약 확정:** 조건을 확인한 뒤 메시지로 확정합니다. 주말·성수기에는 예약금이 필요할 수 있습니다.
5. **방문 및 확인 제시:** 도착 후 매장 직원에게 WhatsApp 예약 확정 메시지를 보여주세요.

## 싱가포르 10% 봉사료와 9% GST 이해하기

싱가포르의 많은 KTV 및 나이트라이프 매장은 가격 뒤에 \`++\`를 표기합니다.
- **봉사료(Service Charge):** 보통 **10%**
- **GST(소비세):** **9%** (봉사료가 더해진 금액 기준)
- **예시:** S$300++ 패키지 → 봉사료 10%(S$30) 추가 = S$330 → GST 9%(S$29.70) 추가 = 최종 **S$359.70**

예약 확정 전 최종 금액이 \`Nett(세금 포함)\`인지 \`++\`인지 꼭 확인하시기 바랍니다.`,
    },
    ja: {
      title: "シンガポールKTVガイド2027 – エリア別一覧・予約方法・料金の仕組み",
      description:
        "オーチャード、セレギー、ブギスなどシンガポールのKTVをエリア別に紹介。WhatsApp予約手順と10%サービス料・9% GSTの計算方法をわかりやすく解説します。",
      keywords: [
        "シンガポール KTV ガイド",
        "シンガポール カラオケ 2027",
        "シンガポール KTV 予約",
        "オーチャード KTV",
        "シンガポール ナイトライフ",
      ],
      readTime: "8分",
      content: `## シンガポールKTVガイド（2027年版）

シンガポールでKTV（カラオケラウンジ）をお探しなら、まずは人数とアクセスしやすいエリアを決め、予約確定前に総額を確認するのがポイントです。本ガイドでは Asia Night Life 掲載のシンガポールKTVをエリア別にまとめ、WhatsAppでの予約手順、10%サービス料と9% GST（消費税）の計算方法を解説します。

KTV（Karaoke Television）は個室でカラオケとお酒を楽しめるラウンジです。Asia Night Life に掲載しているシンガポール店舗はナイトライフ向けKTVが中心で、少人数向けからVIPルームまで各種個室とドリンクプランを用意しています。ファミリー向けカラオケとの違いは[シンガポールおすすめKTV 2027](/ja/blog/best-ktv-singapore-2026)もあわせてご覧ください。

<!--SG_VENUES-->

### タンジョンパガー・クラークキー・その他エリア

**タンジョンパガー（Tanjong Pagar）**、クラークキー（Clarke Quay）、ボートキー（Boat Quay）など他エリアでの利用をご希望の場合は、お問い合わせ時にエリア名をお伝えください。24時間コンシェルジュが空席状況を確認いたします。

## グループに合うシンガポールKTVの選び方

- **立地：** オーチャード、セレギー、ブギス、ファラーパーク、ジュロンなど集合しやすい場所を選びましょう。
- **人数：** 正確な人数をお伝えいただくことで、S・M・L・VIPなど最適な個室をご案内できます。
- **利用シーン：** 友人同士、誕生日、ビジネス接待など目的やご希望を事前に共有してください。
- **プラン内容：** 利用時間、含まれるドリンク、フルーツ盛り合わせ等の追加料金の有無を確認しましょう。
- **ミニマムスペンド：** 個室ごとの最低利用金額と対象メニューを事前に確認しておくと安心です。

## WhatsAppでのシンガポールKTV予約手順

1. **店舗を選ぶ：** 上記一覧または[シンガポールナイトライフ](/ja/singapore-nightlife)から店舗ページを開きます。
2. **問い合わせを送る：** [WhatsApp（+65 8591 8191）](https://wa.me/6585918191)または[予約ページ](/ja/book)から日時・人数・店舗名を送信します（Telegram @asianightlifeanl も利用可）。
3. **見積もり確認：** コンシェルジュが空室状況と料金プランをご案内します。
4. **予約確定：** 内容を確認の上、メッセージで確定します。混雑日はデポジットが必要な場合があります。
5. **来店：** 到着時にスタッフへ WhatsApp の確定メッセージをご提示ください。

## 10%サービス料と9% GSTについて

シンガポールのKTVやバーでは \`++\` 表記が一般的です。
- **サービス料（Service Charge）：** 通常 **10%**
- **GST（消費税）：** **9%**（サービス料加算後の金額に対して課税）
- **計算例：** S$300++ の場合、10%加算で S$330、さらに9% GST（S$29.70）が加わり、合計 **S$359.70** となります。

予約前に \`Nett（税込総額）\` か \`++\` かを確認しておくことをおすすめします。`,
    },
    th: {
      title: "คู่มือ KTV สิงคโปร์ 2027 – โซนยอดนิยม วิธีจอง WhatsApp และค่าใช้จ่าย",
      description:
        "รวมร้าน KTV ในสิงคโปร์แยกตามย่าน (Orchard, Selegie, Bugis, Farrer Park) พร้อมวิธีจองผ่าน WhatsApp และวิธีคำนวณ Service Charge 10% + GST 9%",
      keywords: [
        "KTV สิงคโปร์",
        "คู่มือ KTV สิงคโปร์ 2027",
        "จอง KTV สิงคโปร์",
        "คาราโอเกะ สิงคโปร์",
        "ไนท์ไลฟ์ สิงคโปร์",
      ],
      readTime: "8 นาที",
      content: `## คู่มือเที่ยว KTV ในสิงคโปร์ 2027

กำลังมองหาร้าน KTV ในสิงคโปร์อยู่ใช่ไหม? แนะนำให้เริ่มจากกำหนดจำนวนคน เลือกย่านที่เดินทางสะดวก และสอบถามราคาสุทธิก่อนยืนยันการจอง คู่มือนี้รวบรวมร้าน KTV สิงคโปร์บน Asia Night Life แยกตามพื้นที่ อธิบายขั้นตอนการจองผ่าน WhatsApp และวิธีคำนวณค่าบริการ 10% กับภาษี GST 9%

KTV (Karaoke Television) คือห้องคาราโอเกะส่วนตัวพร้อมเครื่องเสียงและจอขนาดใหญ่ ร้านในสิงคโปร์บน Asia Night Life เน้นกลุ่มไนท์ไลฟ์ KTV ที่มีห้องหลายขนาดและแพ็กเกจเครื่องดื่ม หากต้องการเปรียบเทียบระหว่างคาราโอเกะครอบครัวกับไนท์ไลฟ์ KTV สามารถอ่านเพิ่มเติมที่ [รวม KTV สิงคโปร์ยอดนิยม 2027](/th/blog/best-ktv-singapore-2026)

<!--SG_VENUES-->

### Tanjong Pagar, Clarke Quay และย่านอื่น ๆ

หากกลุ่มของคุณสะดวกนัดพบแถว **Tanjong Pagar**, Clarke Quay, Boat Quay หรือย่านอื่นในสิงคโปร์ สามารถระบุย่านที่ต้องการตอนทักจองได้เลย ทีมคอนเซียร์จ 24 ชั่วโมงจะช่วยเช็กร้านและห้องว่างที่ใกล้ที่สุดให้

## วิธีเลือกร้าน KTV สิงคโปร์ให้เหมาะกับกลุ่ม

- **ทำเลที่ตั้ง:** เปรียบเทียบที่อยู่ย่าน Orchard, Selegie, Bugis, Farrer Park หรือ Jurong เพื่อความสะดวกในการเดินทาง
- **จำนวนลูกค้า:** แจ้งจำนวนคนให้ชัดเจนเพื่อจัดขนาดห้อง (S, M, L หรือ VIP) ให้พอดี
- **โอกาสในการเที่ยว:** แจ้งว่าเป็นปาร์ตี้เพื่อน วันเกิด หรือรับรองลูกค้า พร้อมความต้องการพิเศษ
- **รายละเอียดแพ็กเกจ:** ถามระยะเวลาใช้ห้อง เครื่องดื่มที่รวมในแพ็กเกจ และค่าใช้จ่ายเพิ่มเติม
- **ยอดใช้จ่ายขั้นต่ำ (Minimum Spend):** ตรวจสอบเงื่อนไขขั้นต่ำของห้องก่อนยืนยัน

## ขั้นตอนจอง KTV สิงคโปร์ผ่าน WhatsApp

1. **เลือกร้าน:** เปิดหน้าร้านจากรายการด้านบนหรือดูทั้งหมดที่ [ไนท์ไลฟ์สิงคโปร์](/th/singapore-nightlife)
2. **ส่งข้อความสอบถาม:** ทัก [WhatsApp +65 8591 8191](https://wa.me/6585918191) หรือใช้ [หน้าจอง](/th/book) เพื่อระบุเมือง ชื่อร้าน วันที่ เวลา และจำนวนคน (หรือติดต่อ Telegram @asianightlifeanl)
3. **ตรวจสอบใบเสนอราคา:** คอนเซียร์จจะเช็กห้องว่างและแจ้งประเภทห้องพร้อมราคา
4. **ยืนยันเป็นลายลักษณ์อักษร:** ตรวจสอบรายละเอียดก่อนยืนยัน บางร้านอาจขอเงินมัดจำในช่วงวันหยุด
5. **แสดงข้อความยืนยันเมื่อถึงร้าน:** แสดงแชต WhatsApp ยืนยันการจองกับพนักงานหน้าร้าน

## ทำความเข้าใจ Service Charge 10% และ GST 9% ในสิงคโปร์

ร้าน KTV และบาร์ในสิงคโปร์ส่วนใหญ่มักแสดงราคาแบบ \`++\`
- **Service Charge (ค่าบริการ):** โดยทั่วไป **10%**
- **GST (ภาษีสินค้าและบริการ):** **9%** (คิดจากยอดที่บวก Service Charge แล้ว)
- **ตัวอย่าง:** บิล S$300++ บวก 10% = S$330 จากนั้นบวก GST 9% (S$29.70) รวมจ่ายจริง **S$359.70**

ควรถามให้ชัดเจนก่อนยืนยันว่าราคาที่แจ้งเป็นราคาสุทธิ (Nett) หรือ \`++\` เพื่อวางแผนงบประมาณได้อย่างแม่นยำ`,
    },
    id: {
      title: "Panduan KTV Singapura 2027 – Area, Cara Booking WhatsApp & Biaya",
      description:
        "Daftar venue KTV Singapura per area (Orchard, Selegie, Bugis, Farrer Park), panduan booking via WhatsApp, serta cara menghitung service charge 10% dan 9% GST.",
      keywords: [
        "panduan ktv singapura",
        "ktv singapura 2027",
        "booking ktv singapura",
        "karaoke singapura",
        "nightlife singapura",
      ],
      readTime: "8 menit",
      content: `## Panduan KTV Singapura 2027

Sedang mencari KTV di Singapura? Mulailah dengan menentukan jumlah tamu, memilih area yang paling mudah dijangkau grup Anda, dan memastikan total harga sebelum konfirmasi. Panduan ini merangkum daftar KTV Singapura di Asia Night Life berdasarkan area, langkah booking melalui WhatsApp, serta penjelasan service charge 10% dan pajak GST 9%.

KTV (Karaoke Television) adalah ruang karaoke privat dengan sistem audio berkualitas. Venue Singapura di Asia Night Life berfokus pada nightlife KTV dengan berbagai ukuran ruangan dan paket minuman. Jika Anda ingin membandingkan karaoke keluarga dan nightlife KTV, baca juga [KTV Terbaik Singapura 2027](/id/blog/best-ktv-singapore-2026).

<!--SG_VENUES-->

### Tanjong Pagar, Clarke Quay, dan Area Lainnya

Jika Anda lebih suka berkumpul di **Tanjong Pagar**, Clarke Quay, Boat Quay, atau area lain di Singapura, sebutkan area tersebut saat mengirim pertanyaan booking. Tim concierge 24/7 kami akan mengecek venue terdekat yang tersedia.

## Cara Memilih KTV Singapura yang Tepat

- **Lokasi:** Bandingkan alamat di Orchard, Selegie, Bugis, Farrer Park, atau Jurong agar semua tamu mudah mencapai lokasi.
- **Jumlah tamu (pax):** Berikan jumlah pasti agar concierge dapat memilihkan tipe ruangan (S, M, L, atau VIP).
- **Jenis acara:** Sampaikan apakah untuk kumpul teman, ulang tahun, atau acara bisnis beserta preferensi khusus.
- **Isi paket:** Tanyakan durasi ruangan, minuman yang termasuk, dan apakah ada biaya tambahan seperti piring buah.
- **Minimum spend:** Pastikan apakah ada syarat pembelanjaan minimum untuk ruangan yang dipilih.

## Cara Booking KTV Singapura via WhatsApp

1. **Pilih venue:** Buka halaman venue dari direktori di atas atau jelajahi [Nightlife Singapura](/id/singapore-nightlife).
2. **Kirim pertanyaan:** Hubungi [WhatsApp +65 8591 8191](https://wa.me/6585918191) atau gunakan [halaman booking](/id/book) untuk memilih kota, venue, tanggal, jam, dan jumlah tamu (tersedia juga Telegram @asianightlifeanl).
3. **Tinjau penawaran:** Concierge mengecek ketersediaan ruangan dan mengirim detail tipe ruangan serta kisaran paket.
4. **Konfirmasi tertulis:** Periksa rincian sebelum menyetujui. Beberapa venue mungkin memerlukan deposit pada jam sibuk.
5. **Tunjukkan konfirmasi saat tiba:** Simpan pesan WhatsApp untuk ditunjukkan kepada staf resepsionis.

## Memahami Service Charge 10% dan 9% GST di Singapura

Sebagian besar harga KTV dan lounge di Singapura menggunakan tanda \`++\`:
- **Service Charge:** umumnya **10%**.
- **GST (Pajak Barang & Jasa):** **9%** (dihitung setelah ditambah service charge).
- **Contoh:** Tagihan S$300++ menjadi S$330 setelah +10% service charge, lalu +9% GST (S$29,70) = total **S$359,70**.

Selalu tanyakan apakah harga yang diberikan sudah \`Nett\` atau masih \`++\` sebelum konfirmasi.`,
    },
    ru: {
      title: "Гид по KTV в Сингапуре 2027 – Районы, бронирование и налоги",
      description:
        "Подборка KTV-клубов Сингапура по районам (Orchard, Selegie, Bugis, Farrer Park), пошаговое бронирование через WhatsApp и расчёт 10% сервиса и 9% GST.",
      keywords: [
        "KTV Сингапур гид",
        "караоке Сингапур 2027",
        "бронирование KTV Сингапур",
        "ночная жизнь Сингапур",
      ],
      readTime: "8 мин",
      content: `## Гид по KTV в Сингапуре (2027)

Планируете посетить KTV в Сингапуре? Определите состав компании, выберите удобный район и заранее уточните полную стоимость до подтверждения брони. В этом гиде собраны заведения Сингапура на Asia Night Life по районам, описана процедура бронирования через WhatsApp и объясняется, как сервисный сбор 10% и налог GST 9% влияют на итоговый счёт.

KTV (Karaoke Television) — это формат караоке с приватными залами и профессиональной акустикой. На Asia Night Life представлены вечерние и ночные KTV-лаунжи с залами разной вместимости и пакетными предложениями. О разнице между семейным караоке и ночными KTV читайте в статье [Лучшие KTV Сингапура 2027](/ru/blog/best-ktv-singapore-2026).

<!--SG_VENUES-->

### Танджонг-Пагар, Кларк-Ки и другие районы

Если вы хотите встретиться в **Tanjong Pagar**, Clarke Quay, Boat Quay или другом районе Сингапура, укажите это в запросе — наш круглосуточный консьерж подберёт ближайшие доступные варианты.

## Как выбрать подходящий KTV в Сингапуре

- **Расположение:** сравните адреса в районах Orchard, Selegie, Bugis, Farrer Park и Jurong.
- **Количество гостей:** укажите точное число человек для подбора зала (S, M, L или VIP).
- **Формат вечера:** сообщите, планируется ли дружеская встреча, день рождения или деловой ужин.
- **Состав пакета:** уточните длительность аренды зала, включённые напитки и возможные доплаты.
- **Минимальный депозит (Minimum Spend):** заранее проверьте требования по минимальному заказу.

## Как забронировать KTV через WhatsApp

1. **Выберите заведение** из каталога выше или в разделе [Ночная жизнь Сингапура](/ru/singapore-nightlife).
2. **Отправьте запрос** в [WhatsApp +65 8591 8191](https://wa.me/6585918191) или через [страницу бронирования](/ru/book), указав дату, время и количество гостей (также доступен Telegram @asianightlifeanl).
3. **Получите расчёт:** консьерж проверит наличие залов и пришлёт доступные пакеты.
4. **Подтвердите бронь:** проверьте условия перед письменным подтверждением. В пиковые дни может потребоваться депозит.
5. **Покажите подтверждение на входе:** предъявите сообщение WhatsApp администратору заведения.

## Сервисный сбор 10% и налог GST 9%

В Сингапуре цены в KTV и барах часто указываются с пометкой \`++\`:
- **Сервисный сбор (Service Charge):** обычно **10%**.
- **Налог GST:** **9%** (начисляется на сумму с учётом сервисного сбора).
- **Пример:** счёт S$300++ + 10% (S$30) = S$330 + 9% GST (S$29,70) = **S$359,70** к оплате.

Всегда уточняйте до бронирования, указана ли итоговая цена (Nett) или цена \`++\`.`,
    },
  },
};

export function getLocalizedGuideOverride(
  slug: string,
  locale: string
): LocalizedGuideOverride | null {
  if (locale === "en") return null;
  return GUIDE_TRANSLATIONS[slug]?.[locale] ?? GUIDE_TRANSLATIONS_PHASE2[slug]?.[locale] ?? null;
}

export function getGuideAvailableLocales(slug: string): string[] {
  const map = GUIDE_TRANSLATIONS[slug] ?? GUIDE_TRANSLATIONS_PHASE2[slug];
  if (!map) return ["en"];
  return ["en", ...Object.keys(map)];
}
