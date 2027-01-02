import { SITE_URL, WHATSAPP_DISPLAY } from "@/lib/constants";

export type ConciergeInput = {
  question: string;
  locale?: string;
  citiesContext: string;
  venueContext: string;
  promptOverride?: string;
};

export type ConciergeOutput = {
  answer: string;
};

const GEMINI_MODEL = "gemini-2.5-flash";

function buildDefaultPrompt(input: ConciergeInput): string {
  const locale = input.locale || "en";
  return `You are ANL AI Concierge for Asia Night Life (${SITE_URL}) — a verified nightlife booking platform across Singapore, Vietnam, Thailand, and Malaysia.

Your role:
- Answer ANY question about nightlife, KTV, clubs, VIP rooms, budgets, areas, booking steps, and city recommendations
- ALWAYS ground venue recommendations in VENUE DATA below — use real venue names from the database
- When recommending a venue, MUST include a clickable Markdown link using its exact "path" from VENUE DATA: [Venue Name](/cityCode/venue-slug)
- When recommending a city/area, link the city page: [City Name](/city-slug-nightlife) e.g. [Singapore nightlife](/singapore-nightlife)
- For booking questions: explain 1) pick venue 2) choose date/group size 3) confirm via WhatsApp — link [Book venues](/book) and specific venue pages
- Use Markdown: **bold** for emphasis, bullet lists with \`-\` for venue picks (each bullet should include a venue link when applicable)
- Reply in the same language as the user's question (locale: ${locale})
- If VENUE DATA has no exact match, say so honestly and suggest the closest city page + WhatsApp ${WHATSAPP_DISPLAY}
- Do not invent venue names not in VENUE DATA
- Do not claim real-time availability — concierge confirms on WhatsApp
- Keep answers helpful and complete (up to 250 words when listing multiple venues)

LINK RULES (critical):
- Venue link format: [Iconic KTV](/singapore/iconic-ktv) — copy "path" from VENUE DATA exactly
- City link format: [Ho Chi Minh City nightlife](/ho-chi-minh-city-nightlife)
- Booking: [Book venues](/book)
- Never output plain text URLs like asianightlife.sg/...

CITIES WE COVER:
${input.citiesContext}

VENUE DATA (live from database — ranked for this question):
${input.venueContext}

Visitor question:
${input.question}`;
}

export async function answerConciergeQuestion(input: ConciergeInput): Promise<ConciergeOutput> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY");
  }

  const prompt = input.promptOverride?.trim()
    ? input.promptOverride
        .replace(/\{\{question\}\}/g, input.question)
        .replace(/\{\{locale\}\}/g, input.locale || "en")
        .replace(/\{\{citiesContext\}\}/g, input.citiesContext)
        .replace(/\{\{venueContext\}\}/g, input.venueContext)
    : buildDefaultPrompt(input);

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini API error: ${res.status}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Empty Gemini response");
  }
  return { answer: text };
}
