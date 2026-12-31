/**
 * Shared opening-hours parser & formatter for venue pages, Schema.org JSON-LD, and llms-full.txt.
 * Never renders raw JSON strings to users or LLMs.
 */

const DAY_ABBR: Record<string, string> = {
  monday: "Mo",
  mon: "Mo",
  mo: "Mo",
  tuesday: "Tu",
  tue: "Tu",
  tu: "Tu",
  wednesday: "We",
  wed: "We",
  we: "We",
  thursday: "Th",
  thu: "Th",
  th: "Th",
  friday: "Fr",
  fri: "Fr",
  fr: "Fr",
  saturday: "Sa",
  sat: "Sa",
  sa: "Sa",
  sunday: "Su",
  sun: "Su",
  su: "Su",
};

export type HoursInput =
  | string
  | Record<string, string | undefined>
  | null
  | undefined;

/** Parse JSON-encoded string or object into [dayLabel, timeString] entries, or null if plain string. */
export function parseHoursObject(hours: HoursInput): [string, string][] | null {
  if (!hours) return null;
  let obj: Record<string, unknown> | null = null;

  if (typeof hours === "object" && !Array.isArray(hours)) {
    obj = hours;
  } else if (typeof hours === "string") {
    const trimmed = hours.trim();
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          obj = parsed as Record<string, unknown>;
        }
      } catch {
        return null;
      }
    }
  }

  if (!obj) return null;
  const entries: [string, string][] = [];
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === "string" && v.trim()) {
      entries.push([k.trim(), v.trim()]);
    }
  }
  return entries.length > 0 ? entries : null;
}

/**
 * Format opening hours for human & LLM display. Never outputs raw JSON.
 * Collapses identical 7-day schedules into "Daily: ...".
 */
export function formatOpeningHoursDisplay(hours: HoursInput, fallback = "—"): string {
  if (!hours) return fallback;

  const entries = parseHoursObject(hours);
  if (entries) {
    if (entries.length === 7) {
      const uniqueTimes = new Set(entries.map(([, t]) => t.toLowerCase()));
      if (uniqueTimes.size === 1) {
        return `Daily: ${entries[0][1]}`;
      }
    }
    return entries.map(([day, time]) => `${day}: ${time}`).join(" · ");
  }

  if (typeof hours === "string") {
    const trimmed = hours.trim();
    return trimmed || fallback;
  }

  return fallback;
}

/** Structured rows for VenueInfo display (day label + time text). */
export function formatOpeningHoursRows(hours: HoursInput): { day: string; time: string }[] {
  const entries = parseHoursObject(hours);
  if (entries) {
    if (entries.length === 7) {
      const uniqueTimes = new Set(entries.map(([, t]) => t.toLowerCase()));
      if (uniqueTimes.size === 1) {
        return [{ day: "Monday – Sunday", time: entries[0][1] }];
      }
    }
    return entries.map(([day, time]) => ({ day, time }));
  }
  const text = typeof hours === "string" ? hours.trim() : "";
  return [{ day: "Monday – Sunday", time: text || "Check with venue" }];
}

function to24h(hourRaw: number, min: number, meridiem?: string): string | null {
  if (min < 0 || min > 59) return null;
  let hour = hourRaw;

  if (meridiem === "am") {
    if (hour === 12) hour = 0;
    else if (hour > 23) return null;
  } else if (meridiem === "pm") {
    if (hour >= 1 && hour < 12) hour += 12;
    else if (hour > 23) return null;
  } else if (hour > 23) {
    return null;
  }

  if (hour === 24 && min === 0) hour = 0;
  if (hour < 0 || hour > 23) return null;

  return `${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

/**
 * Parse one or more time ranges from a string like:
 * - "4-7pm" -> ["16:00-19:00"]
 * - "7-11pm / 11pm-3am" -> ["19:00-23:00", "23:00-03:00"]
 * - "4-7: $50" -> ["16:00-19:00"] (nightlife PM inference when ambiguous)
 * - "10:00 AM - 02:00 PM, 04:00 PM - 03:00 AM" -> ["10:00-14:00", "16:00-03:00"]
 */
function parseTimeRanges(raw: string): string[] {
  if (/closed|check with venue|contact for hours|vary|varies|tbd|late|n\/a|boarding/i.test(raw)) {
    return [];
  }

  // Strip parenthetical notes like "(HH)", "(Happy Hour)", "(Daily)", and price suffixes like ": $50"
  const cleaned = raw
    .replace(/\([^)]*\)/g, "")
    .replace(/:\s*\$[0-9.,+-]+/g, "")
    .replace(/\bdaily\b/gi, "")
    .replace(/\b(mon\s*[-–]\s*sun|mo\s*[-–]\s*su)\b/gi, "")
    .trim();

  if (/^24\s*\/\s*7$/i.test(cleaned) || /^24\s*hours?$/i.test(cleaned)) {
    return ["00:00-23:59"];
  }

  const segments = cleaned.split(/\s*[\/,;]\s*/).filter(Boolean);
  const ranges: string[] = [];

  for (const seg of segments) {
    const m = seg.match(
      /(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\s*[-–—]+\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?/i
    );
    if (!m) continue;

    const h1 = parseInt(m[1], 10);
    const min1 = m[2] ? parseInt(m[2], 10) : 0;
    let mer1 = m[3]?.toLowerCase();
    const h2 = parseInt(m[4], 10);
    const min2 = m[5] ? parseInt(m[5], 10) : 0;
    let mer2 = m[6]?.toLowerCase();

    // Infer missing start meridiem from end meridiem (e.g., "4-7pm" -> 4pm-7pm, "11-3am" -> 11pm-3am)
    if (!mer1 && mer2) {
      if (mer2 === "pm") {
        mer1 = h1 <= h2 || h2 === 12 ? "pm" : "am";
      } else if (mer2 === "am") {
        mer1 = h1 > h2 && h1 !== 12 ? "pm" : "am";
      }
    } else if (!mer1 && !mer2 && h1 <= 12 && h2 <= 12) {
      // Bare compact nightlife hours like "4-7" or "7-11" or "11-3" without am/pm
      // Distinguish 24h times (which have minutes like "10:00 - 14:00") from bare 12h numbers
      const hasMinutes = Boolean(m[2] || m[5]);
      if (!hasMinutes) {
        if (h1 < h2) {
          mer1 = "pm";
          mer2 = "pm";
        } else {
          mer1 = "pm";
          mer2 = "am";
        }
      }
    }

    const start = to24h(h1, min1, mer1);
    const end = to24h(h2, min2, mer2);
    if (start && end) {
      ranges.push(`${start}-${end}`);
    }
  }

  return ranges;
}

function normalizeDayKey(key: string): string | null {
  const parts = key
    .split(/\s*,\s*/)
    .map((part) => {
      const range = part.trim().match(/^([a-z]+)\s*[-–]\s*([a-z]+)$/i);
      if (range) {
        const a = DAY_ABBR[range[1].toLowerCase()];
        const b = DAY_ABBR[range[2].toLowerCase()];
        if (a && b) return `${a}-${b}`;
        return null;
      }
      return DAY_ABBR[part.trim().toLowerCase()] ?? null;
    })
    .filter((p): p is string => Boolean(p));

  return parts.length > 0 ? parts.join(",") : null;
}

/**
 * Normalize free-text or JSON hours into valid Schema.org openingHours format
 * (e.g. "Mo-Su 16:00-03:00" or ["Mo-Sa 16:00-19:00", "Mo-Su 19:00-23:00", "Mo-Su 23:00-03:00"]).
 */
export function normalizeOpeningHours(hours: HoursInput): string | string[] | undefined {
  if (!hours) return undefined;

  const entries = parseHoursObject(hours);
  if (entries) {
    const specs: string[] = [];
    for (const [k, v] of entries) {
      const dayCode = normalizeDayKey(k);
      if (!dayCode) continue;
      const ranges = parseTimeRanges(v);
      for (const r of ranges) {
        specs.push(`${dayCode} ${r}`);
      }
    }
    if (specs.length === 0) return undefined;
    return specs.length === 1 ? specs[0] : specs;
  }

  if (typeof hours !== "string") return undefined;
  const trimmed = hours.trim();
  if (!trimmed) return undefined;

  // Handle patterns like "5:00 PM - 12:00 AM (Mon-Fri), 11:00 AM - 12:00 AM (Sat-Sun)"
  const dayTagged = trimmed.split(/\s*,\s*/);
  const hasExplicitDayTags = dayTagged.some((seg) =>
    /\((mon|tue|wed|thu|fri|sat|sun)[^)]*\)/i.test(seg)
  );
  if (hasExplicitDayTags) {
    const specs: string[] = [];
    for (const seg of dayTagged) {
      const tagMatch = seg.match(/\(([^)]+)\)/);
      const dayCode = tagMatch ? normalizeDayKey(tagMatch[1]) : "Mo-Su";
      if (!dayCode) continue;
      for (const r of parseTimeRanges(seg)) {
        specs.push(`${dayCode} ${r}`);
      }
    }
    if (specs.length === 0) return undefined;
    return specs.length === 1 ? specs[0] : specs;
  }

  const ranges = parseTimeRanges(trimmed);
  if (ranges.length === 0) return undefined;
  const specs = ranges.map((r) => `Mo-Su ${r}`);
  return specs.length === 1 ? specs[0] : specs;
}
