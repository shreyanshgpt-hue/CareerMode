"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { C } from "@/lib/types";
import { storageModeLabel } from "@/lib/contacts";
import { useContacts } from "@/hooks/useContacts";

export default function HomePage() {
  const { contacts, loading, error } = useContacts();
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return contacts;
    return contacts.filter((c) =>
      [c.full_name, c.company, c.job_title, c.event_name, c.notes]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(needle)
    );
  }, [contacts, q]);

  return (
    <div className="min-h-screen" style={{ background: C.paper, color: C.ink }}>
      <div className="max-w-[760px] mx-auto px-4 pb-28 pt-5">
        <header className="flex items-start justify-between gap-3 mb-5">
          <div>
            <h1 className="font-fraunces text-[26px] font-bold m-0 tracking-tight">Cardkhata</h1>
            <div className="text-xs mt-0.5" style={{ color: C.inkSoft }}>
              Visiting cards · {storageModeLabel()}
            </div>
          </div>
          <Link
            href="/new"
            className="no-underline rounded-xl px-3.5 py-2.5 text-sm font-semibold"
            style={{ background: C.accent, color: "#fff" }}
          >
            + Card
          </Link>
        </header>

        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, company, event…"
          className="w-full mb-4"
          style={{
            border: `1.5px solid ${C.line}`,
            background: C.card,
            borderRadius: 12,
            padding: "12px 12px",
            fontSize: 14,
          }}
        />

        {error && (
          <p className="text-sm" style={{ color: C.danger }}>
            {error}
          </p>
        )}

        {loading && (
          <p className="text-sm" style={{ color: C.inkSoft }}>
            Loading contacts…
          </p>
        )}

        {!loading && filtered.length === 0 && (
          <div
            className="rounded-2xl p-6 text-center"
            style={{ background: C.card, border: `1px solid ${C.line}` }}
          >
            <p className="font-fraunces text-lg font-semibold m-0">No cards yet</p>
            <p className="text-sm mt-2 mb-4" style={{ color: C.inkSoft }}>
              At an event, photograph a visiting card. We’ll pull the details and LinkedIn search for you.
            </p>
            <Link
              href="/new"
              className="no-underline inline-block rounded-xl px-4 py-2.5 text-sm font-semibold"
              style={{ background: C.accent, color: "#fff" }}
            >
              Photograph a card
            </Link>
          </div>
        )}

        <ul className="list-none p-0 m-0 flex flex-col gap-2">
          {filtered.map((c) => (
            <li key={c.id}>
              <Link
                href={`/c/${c.id}`}
                className="no-underline flex gap-3 items-center rounded-2xl px-3 py-3"
                style={{ background: C.card, border: `1px solid ${C.line}`, color: C.ink }}
              >
                {c.card_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={c.card_image_url}
                    alt=""
                    className="w-14 h-14 rounded-xl object-cover shrink-0"
                    style={{ background: C.accentSoft }}
                  />
                ) : (
                  <div
                    className="w-14 h-14 rounded-xl shrink-0 flex items-center justify-center text-lg font-semibold"
                    style={{ background: C.accentSoft, color: C.accent }}
                  >
                    {(c.full_name || "?").slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-[15px] truncate">{c.full_name || "Unknown"}</div>
                  <div className="text-xs truncate" style={{ color: C.inkSoft }}>
                    {[c.job_title, c.company].filter(Boolean).join(" · ") || "No title yet"}
                  </div>
                  {(c.event_name || c.met_on) && (
                    <div className="text-[11px] mt-0.5" style={{ color: C.inkSoft }}>
                      {[c.event_name, c.met_on].filter(Boolean).join(" · ")}
                    </div>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
