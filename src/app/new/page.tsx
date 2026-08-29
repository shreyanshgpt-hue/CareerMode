"use client";

import { useRouter } from "next/navigation";
import { ChangeEvent, useState } from "react";
import { Field, PrimaryButton, SecondaryButton, Shell, TextArea, TextInput } from "@/components/ui";
import { compressCardImage } from "@/lib/image";
import { createContact } from "@/lib/contacts";
import { buildLinkedInCandidates } from "@/lib/linkedin";
import { C, ContactDraft, ParsedCard, blankDraft, emptyParsedCard, stringOrNull } from "@/lib/types";

export default function NewCardPage() {
  const router = useRouter();
  const [step, setStep] = useState<"shot" | "review">("shot");
  const [busy, setBusy] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedCard>(emptyParsedCard());
  const [notes, setNotes] = useState("");
  const [eventName, setEventName] = useState("");
  const [metOn, setMetOn] = useState(blankDraft().met_on);

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setWarning(null);
    try {
      const dataUrl = await compressCardImage(file);
      setImage(dataUrl);
      const res = await fetch("/api/parse-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUrl }),
      });
      const json = (await res.json()) as { parsed?: ParsedCard; warning?: string; error?: string };
      if (json.parsed) setParsed(json.parsed);
      if (json.warning) setWarning(json.warning);
      if (!res.ok && json.error) setWarning(json.error);
      setStep("review");
    } catch (err) {
      setWarning(err instanceof Error ? err.message : "Could not read the card");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const save = async () => {
    if (!parsed.full_name.trim()) {
      setWarning("Add a name before saving");
      return;
    }
    setBusy(true);
    try {
      const candidates = buildLinkedInCandidates(parsed);
      const draft: ContactDraft = {
        full_name: parsed.full_name.trim(),
        job_title: stringOrNull(parsed.job_title),
        company: stringOrNull(parsed.company),
        phone: stringOrNull(parsed.phone),
        email: stringOrNull(parsed.email),
        website: stringOrNull(parsed.website),
        address: stringOrNull(parsed.address),
        notes,
        linkedin_url: stringOrNull(parsed.linkedin_url) || (candidates.find((c) => c.source === "card")?.url ?? null),
        linkedin_candidates: candidates,
        card_image_url: image,
        event_name: stringOrNull(eventName),
        met_on: metOn,
        raw_ocr: { ...parsed },
      };
      const saved = await createContact(draft);
      router.replace(`/c/${saved.id}`);
    } catch (err) {
      setWarning(err instanceof Error ? err.message : "Could not save");
      setBusy(false);
    }
  };

  return (
    <Shell title="Add a card" subtitle="Photograph the visiting card" backHref="/">
      {step === "shot" && (
        <div
          className="rounded-2xl p-6 text-center"
          style={{ background: C.card, border: `1px dashed ${C.line}` }}
        >
          <p className="text-sm m-0 mb-4" style={{ color: C.inkSoft }}>
            Use the phone camera. Fill the frame; avoid glare if you can.
          </p>
          <label
            className="inline-block cursor-pointer rounded-xl px-4 py-3 text-sm font-semibold"
            style={{ background: busy ? C.line : C.accent, color: "#fff" }}
          >
            {busy ? "Reading card…" : "Take or choose photo"}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              disabled={busy}
              onChange={onFile}
            />
          </label>
        </div>
      )}

      {step === "review" && (
        <div>
          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt="Visiting card"
              className="w-full rounded-2xl mb-4 object-contain max-h-48"
              style={{ background: C.card, border: `1px solid ${C.line}` }}
            />
          )}
          {warning && (
            <p className="text-sm mb-3" style={{ color: C.danger }}>
              {warning}
            </p>
          )}
          <Field label="Name">
            <TextInput
              value={parsed.full_name}
              onChange={(e) => setParsed({ ...parsed, full_name: e.target.value })}
              placeholder="Full name"
            />
          </Field>
          <Field label="Title">
            <TextInput
              value={parsed.job_title}
              onChange={(e) => setParsed({ ...parsed, job_title: e.target.value })}
            />
          </Field>
          <Field label="Company">
            <TextInput
              value={parsed.company}
              onChange={(e) => setParsed({ ...parsed, company: e.target.value })}
            />
          </Field>
          <Field label="Phone">
            <TextInput
              value={parsed.phone}
              onChange={(e) => setParsed({ ...parsed, phone: e.target.value })}
            />
          </Field>
          <Field label="Email">
            <TextInput
              type="email"
              value={parsed.email}
              onChange={(e) => setParsed({ ...parsed, email: e.target.value })}
            />
          </Field>
          <Field label="Website">
            <TextInput
              value={parsed.website}
              onChange={(e) => setParsed({ ...parsed, website: e.target.value })}
            />
          </Field>
          <Field label="LinkedIn on the card">
            <TextInput
              value={parsed.linkedin_url}
              onChange={(e) => setParsed({ ...parsed, linkedin_url: e.target.value })}
              placeholder="https://www.linkedin.com/in/…"
            />
          </Field>
          <Field label="Event">
            <TextInput
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="Where you met"
            />
          </Field>
          <Field label="Date">
            <TextInput type="date" value={metOn} onChange={(e) => setMetOn(e.target.value)} />
          </Field>
          <Field label="Notes">
            <TextArea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What to follow up on…"
            />
          </Field>
          <div className="flex flex-col gap-2 mt-4">
            <PrimaryButton disabled={busy} onClick={() => void save()}>
              {busy ? "Saving…" : "Save contact"}
            </PrimaryButton>
            <SecondaryButton
              disabled={busy}
              onClick={() => {
                setStep("shot");
                setImage(null);
              }}
            >
              Retake photo
            </SecondaryButton>
          </div>
        </div>
      )}
    </Shell>
  );
}
