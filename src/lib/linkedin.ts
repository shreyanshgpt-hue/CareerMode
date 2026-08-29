import { LinkedInCandidate, ParsedCard } from "./types";

function normalizeLinkedIn(raw: string): string {
  const t = raw.trim();
  if (!t) return "";
  if (t.startsWith("http")) return t;
  if (t.includes("linkedin.com")) return t.startsWith("http") ? t : `https://${t.replace(/^\/\//, "")}`;
  if (t.startsWith("in/")) return `https://www.linkedin.com/${t}`;
  return `https://www.linkedin.com/in/${t.replace(/^@/, "")}`;
}

export function peopleSearchUrl(name: string, company: string, title: string): string {
  const keywords = [name, company, title].map((s) => s.trim()).filter(Boolean).join(" ");
  return `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(keywords)}`;
}

export function buildLinkedInCandidates(parsed: ParsedCard): LinkedInCandidate[] {
  const out: LinkedInCandidate[] = [];
  const fromCard = (parsed.linkedin_url || "").trim();
  if (fromCard) {
    out.push({
      url: normalizeLinkedIn(fromCard),
      label: "On the card",
      source: "card",
    });
  }
  if (parsed.full_name.trim()) {
    out.push({
      url: peopleSearchUrl(parsed.full_name, parsed.company, parsed.job_title),
      label: parsed.company.trim()
        ? `Search “${parsed.full_name} · ${parsed.company}”`
        : `Search “${parsed.full_name}”`,
      source: "search",
    });
  }
  return out;
}

export function isProfileUrl(url: string): boolean {
  return /linkedin\.com\/in\//i.test(url);
}
