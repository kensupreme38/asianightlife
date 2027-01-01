export interface GuideArticle {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  category: "basics" | "city-guide" | "how-to" | "glossary";
  readTime: string;
  content: string;
  relatedCitySlug?: string;
}

export const GUIDES: GuideArticle[] = [
  {
    slug: "what-is-a-ktv",
    title: "What is a KTV?",
    description:
      "Everything you need to know about KTV karaoke lounges in Southeast Asia — how they work, pricing, etiquette and what to expect on your first visit.",
    keywords: ["what is ktv", "ktv meaning", "karaoke lounge asia", "ktv explained"],
    category: "basics",
    readTime: "5 min",
    content: `## What is a KTV?

KTV (Karaoke Television) lounges are private-room karaoke venues popular across East and Southeast Asia. Unlike Western-style open-mic karaoke bars, KTVs offer **private rooms** with premium sound systems, comfortable seating, and hostess service.

## How KTV Works

1. **Book a room** — Choose room size based on your group (small 4–6, medium 8–12, large 15+)
2. **Select a package** — Usually includes room time + drinks/fruit platter
3. **Enjoy** — Sing, drink, and socialise in your private space
4. **Pay** — Settlement at end of session; card or cash depending on venue

## KTV vs Club

| KTV | Club |
|-----|------|
| Private rooms | Open dance floor |
| Hostess service | DJ + bottle service |
| Conversation-friendly | High energy |
| Typical 3–6 hours | Arrive late, stay until close |

## Pricing Overview

- **Singapore**: SGD 300–900+ per session
- **Vietnam**: VND 2–8 million+ per session
- **Thailand**: THB 3,000–15,000+ per session
- **Malaysia**: MYR 200–800+ per session

Prices vary by venue tier, day of week, and package inclusions.

## First-Timer Tips

- Book through a trusted platform like Asia Night Life for verified venues
- Arrive on time — popular rooms get snapped up on weekends
- Ask about happy hour packages for better value
- Dress smart casual at premium venues`,
  },
  {
    slug: "singapore-ktv-guide",
    title: "Singapore KTV Guide 2027",
    description:
      "Find Singapore KTV venues by area, learn how to book via WhatsApp, and understand 10% service charge and 9% GST before confirming.",
    keywords: ["singapore ktv guide", "best ktv singapore", "ktv booking singapore 2027"],
    category: "city-guide",
    readTime: "8 min",
    relatedCitySlug: "singapore-nightlife",
    content: `## Singapore KTV Guide

Looking for a KTV in Singapore? Start by deciding who is coming, choose an area that works for the group, and ask for the full price before you confirm. This guide lists the Singapore venues on Asia Night Life by area, explains how to book through WhatsApp, and shows how a 10% service charge and GST affect the final bill.

KTV means Karaoke Television: you and your group sing in a private room. The Singapore venues listed on Asia Night Life are nightlife KTV listings, and some offer hostess service or bottle packages. If you only want to sing, mention this when you make an enquiry. If you are going out with family or children, read about [family karaoke and nightlife KTV lounges](/blog/best-ktv-singapore-2026) before choosing a venue.

<!--SG_VENUES-->

### Tanjong Pagar, Clarke Quay and Other Areas

If you would prefer to meet in **Tanjong Pagar**, Clarke Quay, Boat Quay or another part of Singapore, mention that area in your booking enquiry. The concierge can check which available venue would be convenient for your group.

## How to Choose a Singapore KTV for Your Group

- **Location:** Compare the addresses above and choose a meeting point that everyone can reach.
- **Group size:** Give the exact number of guests so the concierge can check for a suitable room.
- **Type of evening:** Say whether you are planning a night with friends, a birthday celebration or a business gathering. Mention any preferences, such as no alcohol or no hostess service.
- **Package inclusions:** Ask how long the room is reserved, which drinks are included, and whether fruit platters or other items cost extra.
- **Minimum spend:** Ask whether the venue has a minimum spend for your room or session and which purchases count towards it.
- **Timing:** Check the venue page for its listed hours, then confirm your session time when booking.

Read [what a KTV is](/guides/what-is-a-ktv) if this is your first visit. The [nightlife glossary](/guides/nightlife-terms-glossary) explains terms such as "pax" and "minimum spend".

## How to Book a Singapore KTV via WhatsApp

1. **Choose a venue.** Open its page from the directory above, or browse [Singapore nightlife](/singapore-nightlife).
2. **Send an enquiry.** Contact Asia Night Life directly on [WhatsApp at +65 8591 8191](https://wa.me/6585918191), or use the [booking page](/book) to select the city, venue, date, time and group size. The booking page prepares a WhatsApp message with these details; you still need to send that message in WhatsApp. You can also contact the team on Telegram at @asianightlifeanl.
3. **Review the quote.** The concierge checks availability and replies with the room type and package price.
4. **Confirm in writing.** Check the details before approving the quote. A booking is confirmed only when the concierge or the venue explicitly confirms it in writing. The venue may require a deposit.
5. **Arrive and show your confirmation.** Keep the WhatsApp message and show it to the venue staff when you arrive.

### What to Include in Your WhatsApp Message

Include the city, venue name, date, time, number of guests, optional budget and preferred language. For example:

> Hi, I'd like to book Supreme KTV in Singapore on Friday at 9pm for 6 pax. Please send the available packages and the total price including service charge and GST.

This is a message template; replace the venue, date, time and group size with your own plans. Sending an enquiry does not itself reserve a room.

Asia Night Life is a booking intermediary: the venue provides the service, and the concierge coordinates the booking. Payment methods, deposits and cancellation terms vary by venue. Read the [booking policy](/booking-policy) before paying a deposit.

## Singapore KTV Charges: 10% Service Charge and GST

Many Singapore KTV listings on Asia Night Life show a **10% service charge**. Not every venue lists the same charges, so check the individual venue before you confirm.

- **Service charge** is a fee added by the venue. A 10% service charge is 10% of the amount on which the venue applies it.
- **GST (Goods and Services Tax)** is Singapore's consumption tax. The current rate is **9%** and applies to taxable supplies by GST-registered businesses.
- When both charges are added separately, GST is calculated on the amount **after** the service charge has been added. The [Inland Revenue Authority of Singapore (IRAS)](https://www.iras.gov.sg/taxes/goods-services-tax-%28gst%29/specific-business-sectors/hotel-and-food-beverage) explains that a service charge forms part of the price and is subject to GST.

### Illustrative Calculation

The following example comes from IRAS guidance for hotels and food and beverage businesses. **It only illustrates the calculation; it is not a KTV package price or a quote from a venue.**

| Bill item | Amount |
|-----------|--------|
| Base amount | S$100.00 |
| Service charge (10% of S$100.00) | S$10.00 |
| Subtotal | S$110.00 |
| GST (9% of S$110.00) | S$9.90 |
| **Total** | **S$119.90** |

In this case, the total is the base amount × 1.10 × 1.09, which is **19.9% more** than the base amount. Adding 10% and 9% together gives 19%, which understates the total because GST also applies to the service charge.

Some quotes already include one or both charges. Before confirming, ask:

- Is the quoted price the final amount payable?
- Which service charge does this venue apply, and are service charge and GST included?
- Is there a minimum spend, and does it include or exclude these charges?
- How will fruit, extra drinks or additional room time be charged?
- Is a deposit required, and how is it applied to the final bill?

Ask the concierge for the total in writing for your date and group.

## Before You Go

- Double-check the venue name, building, floor and unit number, especially when several venues share a building.
- Bring identification in case the venue asks for it, and follow its age restrictions and house rules.
- Ask in advance about the dress code and any charge for extending your session.
- If you need to change or cancel, contact the concierge as early as possible.
- Plan how you will get home after your session.

Browse [all Singapore nightlife venues](/singapore-nightlife), read the [first-time visitor guide](/guides/first-time-visitor-guide), or use the [contact page](/contact) for more ways to reach the team.`,
  },
  {
    slug: "vietnam-nightlife-guide",
    title: "Vietnam Nightlife Guide",
    description:
      "Complete Vietnam nightlife guide covering HCMC, Hanoi, pricing, districts, and booking tips for international visitors.",
    keywords: ["vietnam nightlife guide", "vietnam ktv", "saigon nightlife", "hanoi bars"],
    category: "city-guide",
    readTime: "10 min",
    relatedCitySlug: "ho-chi-minh-city-nightlife",
    content: `## Vietnam Nightlife Overview

Vietnam offers some of Southeast Asia's most vibrant and affordable nightlife, with **Ho Chi Minh City** and **Hanoi** as the two main hubs.

## Ho Chi Minh City (Saigon)

- **District 1** — Main tourist nightlife zone (Bui Vien, Le Thanh Ton)
- **District 3** — Local-favourite KTV lounges
- **District 5** — Chinatown with unique live house options

[Explore HCMC venues →](/ho-chi-minh-city-nightlife)

## Hanoi

- **Old Quarter** — Iconic beer street (Ta Hien)
- **Tay Ho** — Upscale bars and lounges
- **Ba Dinh** — Premium KTV options

[Explore Hanoi venues →](/hanoi-nightlife)

## What to Expect

- KTV is the dominant nightlife format for groups
- Live houses feature Vietnamese pop and EDM
- Prices are significantly lower than Singapore
- English-speaking concierge recommended for first-timers`,
  },
  {
    slug: "thailand-nightlife-guide",
    title: "Thailand Nightlife Guide",
    description:
      "Bangkok nightlife guide — Sukhumvit clubs, RCA, KTV pricing, dress codes and booking tips.",
    keywords: ["thailand nightlife", "bangkok nightlife guide", "sukhumvit clubs"],
    category: "city-guide",
    readTime: "9 min",
    relatedCitySlug: "bangkok-nightlife",
    content: `## Thailand Nightlife Guide

Bangkok is one of Asia's top nightlife destinations with world-renowned clubs, rooftop bars, and a growing KTV scene.

## Key Areas

| Area | Vibe | Best For |
|------|------|----------|
| Sukhumvit (Soi 11) | International clubs | Clubbing |
| Thonglor/Ekkamai | Trendy, upscale | Lounge & clubs |
| RCA | Party zone | Young crowd, EDM |
| Silom | Mixed | LGBTQ+ friendly |

[Browse Bangkok venues →](/bangkok-nightlife)

## Dress Code

Most upscale venues require **smart casual**. Avoid flip-flops, shorts, and sleeveless shirts for men at premium clubs.

## Booking Tips

- VIP table reservations strongly recommended on weekends
- Use Asia Night Life WhatsApp concierge for bottle service packages
- Peak hours: 11 PM – 2 AM`,
  },
  {
    slug: "how-vip-room-booking-works",
    title: "How VIP Room Booking Works",
    description:
      "Step-by-step guide to booking VIP rooms at KTVs and clubs across Southeast Asia — packages, deposits, and confirmation process.",
    keywords: ["vip room booking", "ktv vip room", "how to book vip room"],
    category: "how-to",
    readTime: "6 min",
    content: `## How VIP Room Booking Works

VIP rooms at KTVs and clubs offer premium privacy, larger space, and enhanced service. Here's how booking works through Asia Night Life.

## Step-by-Step Process

### 1. Choose Your Venue
Browse our verified listings filtered by city and category. Each venue page shows pricing, hours, and photos.

### 2. Select Date & Time
Weekend slots (Friday–Saturday) fill fastest. Book at least 24 hours ahead for guaranteed availability.

### 3. Specify Group Size
Room size depends on headcount:
- **Small room**: 4–6 guests
- **Medium room**: 8–12 guests
- **VIP/Large room**: 15+ guests

### 4. WhatsApp Confirmation
Submit your booking request and our concierge confirms within 15–30 minutes with:
- Room availability
- Package options and pricing
- Venue address and directions

### 5. Arrive & Enjoy
Show your confirmation message at the venue. Settlement is typically at end of session.

## Package Types

- **Happy Hour** — Discounted rates before 8 PM
- **Standard** — Room + basic drinks/fruit
- **Premium** — Room + bottle packages
- **All-Night** — Extended hours with fixed pricing`,
  },
  {
    slug: "nightlife-terms-glossary",
    title: "Nightlife Terms & Acronyms",
    description:
      "Glossary of KTV, club and nightlife terms used across Singapore, Vietnam, Thailand and Malaysia.",
    keywords: ["nightlife terms", "ktv acronyms", "nightlife glossary"],
    category: "glossary",
    readTime: "4 min",
    content: `## Nightlife Terms & Acronyms

| Term | Meaning |
|------|---------|
| **KTV** | Karaoke Television — private room karaoke lounge |
| **VIP Room** | Premium private room with enhanced amenities |
| **Hostess** | Venue staff who accompany guests in KTV rooms |
| **Bottle Service** | Pre-ordered bottles delivered to your table/room |
| **Happy Hour** | Discounted pricing during early hours (typically before 8 PM) |
| **Minimum Spend** | Required spending amount for table/room reservation |
| **RCA** | Royal City Avenue — Bangkok's famous club zone |
| **District 1** | HCMC's central nightlife district |
| **Pax** | Number of people in your group |
| **Comp** | Complimentary (free items included in package) |
| **NAW** | Nightlife Asia Wiki — industry reference platform |
| **ANL** | Asia Night Life — this booking platform |`,
  },
  {
    slug: "first-time-visitor-guide",
    title: "First Time Visitor Guide",
    description:
      "First timer's guide to Southeast Asia nightlife — etiquette, safety, booking tips and what to expect at KTVs and clubs.",
    keywords: ["first time ktv", "nightlife first timer", "asia nightlife tips"],
    category: "how-to",
    readTime: "7 min",
    content: `## First Time Visitor Guide

Visiting KTVs and clubs in Southeast Asia for the first time? This guide covers everything you need to know.

## Before You Go

- **Book through a verified platform** — Avoid walk-in surprises with pricing
- **Bring ID** — Some venues require identification
- **Set a budget** — Decide your spending limit before arriving
- **Dress appropriately** — Smart casual for most premium venues

## At the Venue

1. Arrive on time for your reservation
2. Show your WhatsApp confirmation to staff
3. Choose your package with the mamasan/host
4. Enjoy your session — rooms are private and comfortable
5. Settle the bill before leaving

## Safety Tips

- Use official booking channels (Asia Night Life WhatsApp/Telegram)
- Keep valuables secure
- Drink responsibly
- Use Grab/taxi for transport after midnight

## Getting Help

Our concierge is available 24/7:
- **WhatsApp**: +65 8591 8191
- **Telegram**: @asianightlifeanl`,
  },
];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export const GUIDE_SLUGS = GUIDES.map((g) => g.slug);
