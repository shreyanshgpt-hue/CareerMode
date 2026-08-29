export const C = {
  paper: "#F6F7F3",
  card: "#FFFFFF",
  ink: "#1C2422",
  inkSoft: "#5B6661",
  line: "#E3E6DF",
  accent: "#0B7A63",
  accentSoft: "#E2F1ED",
  danger: "#B23A2E",
};

export interface LinkedInCandidate {
  url: string;
  label: string;
  source: "card" | "search";
}

export interface Contact {
  id: string;
  created_at: string;
  updated_at: string;
  full_name: string;
  job_title: string | null;
  company: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  notes: string;
  linkedin_url: string | null;
  linkedin_candidates: LinkedInCandidate[];
  card_image_url: string | null;
  event_name: string | null;
  met_on: string;
  raw_ocr: Record<string, unknown> | null;
}

export type ContactDraft = Omit<Contact, "id" | "created_at" | "updated_at">;

export interface ParsedCard {
  full_name: string;
  job_title: string;
  company: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  linkedin_url: string;
  other_urls: string[];
}

export function emptyParsedCard(): ParsedCard {
  return {
    full_name: "",
    job_title: "",
    company: "",
    phone: "",
    email: "",
    website: "",
    address: "",
    linkedin_url: "",
    other_urls: [],
  };
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function blankDraft(): ContactDraft {
  return {
    full_name: "",
    job_title: null,
    company: null,
    phone: null,
    email: null,
    website: null,
    address: null,
    notes: "",
    linkedin_url: null,
    linkedin_candidates: [],
    card_image_url: null,
    event_name: null,
    met_on: todayISO(),
    raw_ocr: null,
  };
}

export function stringOrNull(v: string | null | undefined): string | null {
  const t = (v ?? "").trim();
  return t ? t : null;
}
