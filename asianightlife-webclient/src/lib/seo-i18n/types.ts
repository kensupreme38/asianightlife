export interface LocalizedPageSEO {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  heroTitle: string;
  heroSubtitle: string;
  intro: string;
  faqs: { question: string; answer: string }[];
}

export type LocaleSEOMap = Partial<Record<string, LocalizedPageSEO>>;
