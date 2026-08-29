"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Field, SecondaryButton, Shell, TextArea } from "@/components/ui";
import { deleteContact, getContact, updateContact } from "@/lib/contacts";
import { isProfileUrl, peopleSearchUrl } from "@/lib/linkedin";
import { C, Contact } from "@/lib/types";

export default function ContactPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [contact, setContact] = useState<Contact | null>(null);
  const [missing, setMissing] = useState(false);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    void getContact(params.id).then((c) => {
      if (!c) {
        setMissing(true);
        return;
      }
      setContact(c);
      setNotes(c.notes);
    });
  }, [params.id]);

  useEffect(() => {
    if (!contact) return;
    const t = setTimeout(() => {
      if (notes === contact.notes) return;
      setSaving(true);
      void updateContact(contact.id, { notes }).then(() => {
        setContact({ ...contact, notes });
        setSaving(false);
        setMsg("Notes saved");
        setTimeout(() => setMsg(""), 1500);
      });
    }, 500);
    return () => clearTimeout(t);
  }, [notes, contact]);

  if (missing) {
    return (
      <Shell title="Not found" backHref="/">
        <p className="text-sm" style={{ color: C.inkSoft }}>
          This contact is not in this browser (or this database).
        </p>
      </Shell>
    );
  }

  if (contact === null) {
    return (
      <Shell title="Contact" backHref="/">
        <p className="text-sm" style={{ color: C.inkSoft }}>
          Loading…
        </p>
      </Shell>
    );
  }

  const searchUrl = peopleSearchUrl(contact.full_name, contact.company || "", contact.job_title || "");
  const extraCandidates = contact.linkedin_candidates.filter(
    (c) => c.url !== contact.linkedin_url && c.url !== searchUrl
  );

  return (
    <Shell title={contact.full_name || "Unknown"} subtitle={[contact.job_title, contact.company].filter(Boolean).join(" · ")} backHref="/">
      {contact.card_image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={contact.card_image_url}
          alt="Visiting card"
          className="w-full rounded-2xl mb-4 object-contain max-h-52"
          style={{ background: C.card, border: `1px solid ${C.line}` }}
        />
      )}

      <div className="rounded-2xl p-4 mb-4" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        <dl className="m-0 text-sm grid gap-2">
          {contact.phone && (
            <div>
              <dt className="text-[11px] font-semibold uppercase" style={{ color: C.inkSoft }}>Phone</dt>
              <dd className="m-0">
                <a href={`tel:${contact.phone}`} style={{ color: C.accent }}>{contact.phone}</a>
              </dd>
            </div>
          )}
          {contact.email && (
            <div>
              <dt className="text-[11px] font-semibold uppercase" style={{ color: C.inkSoft }}>Email</dt>
              <dd className="m-0">
                <a href={`mailto:${contact.email}`} style={{ color: C.accent }}>{contact.email}</a>
              </dd>
            </div>
          )}
          {contact.website && (
            <div>
              <dt className="text-[11px] font-semibold uppercase" style={{ color: C.inkSoft }}>Website</dt>
              <dd className="m-0 truncate">
                <a href={contact.website.startsWith("http") ? contact.website : `https://${contact.website}`} target="_blank" rel="noreferrer" style={{ color: C.accent }}>
                  {contact.website}
                </a>
              </dd>
            </div>
          )}
          {(contact.event_name || contact.met_on) && (
            <div>
              <dt className="text-[11px] font-semibold uppercase" style={{ color: C.inkSoft }}>Met</dt>
              <dd className="m-0">{[contact.event_name, contact.met_on].filter(Boolean).join(" · ")}</dd>
            </div>
          )}
        </dl>
      </div>

      <h2 className="text-sm font-semibold mb-2">LinkedIn</h2>
      <div className="flex flex-col gap-2 mb-4">
        {contact.linkedin_url && isProfileUrl(contact.linkedin_url) && (
          <a
            href={contact.linkedin_url}
            target="_blank"
            rel="noreferrer"
            className="no-underline rounded-xl px-4 py-3 text-sm font-semibold text-center"
            style={{ background: C.accent, color: "#fff" }}
          >
            Open LinkedIn profile
          </a>
        )}
        {extraCandidates.map((c) => (
            <a
              key={c.url}
              href={c.url}
              target="_blank"
              rel="noreferrer"
              className="no-underline rounded-xl px-4 py-3 text-sm font-semibold text-center"
              style={{ background: C.card, color: C.ink, border: `1.5px solid ${C.line}` }}
            >
              {c.label}
            </a>
          ))}
        <a
          href={searchUrl}
          target="_blank"
          rel="noreferrer"
          className="no-underline rounded-xl px-4 py-3 text-sm font-semibold text-center"
          style={{ background: C.accentSoft, color: C.accent }}
        >
          Search on LinkedIn
        </a>
      </div>

      <Field label={saving ? "Notes · saving" : msg || "Notes"}>
        <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Follow-ups, context…" />
      </Field>

      <div className="mt-6">
        <SecondaryButton
          onClick={async () => {
            if (!confirm("Delete this contact?")) return;
            await deleteContact(contact.id);
            router.replace("/");
          }}
          style={{ color: C.danger, borderColor: C.danger }}
        >
          Delete
        </SecondaryButton>
      </div>
    </Shell>
  );
}
