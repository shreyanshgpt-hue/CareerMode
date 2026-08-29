import { GoogleGenerativeAI } from "@google/generative-ai";
import { emptyParsedCard, ParsedCard } from "@/lib/types";
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

function asString(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function parseModelJson(text: string): ParsedCard {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  const json = start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned;
  const raw = JSON.parse(json) as Record<string, unknown>;
  const other = Array.isArray(raw.other_urls)
    ? raw.other_urls.filter((u): u is string => typeof u === "string")
    : [];
  return {
    ...emptyParsedCard(),
    full_name: asString(raw.full_name),
    job_title: asString(raw.job_title),
    company: asString(raw.company),
    phone: asString(raw.phone),
    email: asString(raw.email),
    website: asString(raw.website),
    address: asString(raw.address),
    linkedin_url: asString(raw.linkedin_url),
    other_urls: other,
  };
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { image?: string };
  const image = body.image || "";
  if (!image.startsWith("data:image")) {
    return NextResponse.json({ error: "Send a card photo" }, { status: 400 });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return NextResponse.json({
      parsed: emptyParsedCard(),
      warning: "GEMINI_API_KEY is not set — fill the fields yourself.",
    });
  }

  const comma = image.indexOf(",");
  const mime = image.slice(5, image.indexOf(";")) || "image/jpeg";
  const base64 = image.slice(comma + 1);

  const genAI = new GoogleGenerativeAI(key);
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
  const prompt = `Extract contact details from this visiting / business card photo.
Return ONLY JSON with these keys:
{
  "full_name": "",
  "job_title": "",
  "company": "",
  "phone": "",
  "email": "",
  "website": "",
  "address": "",
  "linkedin_url": "",
  "other_urls": []
}
Use empty strings when a field is not visible. If a LinkedIn URL, QR, or /in/ handle is on the card, put the full https URL in linkedin_url.`;

  try {
    const result = await model.generateContent([
      { text: prompt },
      { inlineData: { mimeType: mime, data: base64 } },
    ]);
    const text = result.response.text();
    const parsed = parseModelJson(text);
    return NextResponse.json({ parsed });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Parse failed";
    return NextResponse.json(
      { parsed: emptyParsedCard(), error: message },
      { status: 502 }
    );
  }
}
