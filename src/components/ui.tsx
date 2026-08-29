"use client";

import type { ButtonHTMLAttributes, CSSProperties, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import Link from "next/link";
import { C } from "@/lib/types";

export function Shell({
  title,
  subtitle,
  backHref,
  children,
}: {
  title: string;
  subtitle?: string;
  backHref?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen" style={{ background: C.paper, color: C.ink }}>
      <div className="max-w-[760px] mx-auto px-4 pb-28 pt-5">
        <header className="mb-5">
          {backHref && (
            <Link
              href={backHref}
              className="text-xs font-semibold no-underline inline-block mb-1"
              style={{ color: C.inkSoft }}
            >
              ← Back
            </Link>
          )}
          <h1 className="font-fraunces text-[26px] font-bold m-0 tracking-tight">{title}</h1>
          {subtitle && (
            <div className="text-xs mt-0.5" style={{ color: C.inkSoft }}>
              {subtitle}
            </div>
          )}
        </header>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block mb-3">
      <div className="text-[11px] font-semibold uppercase tracking-wide mb-1" style={{ color: C.inkSoft }}>
        {label}
      </div>
      {children}
    </label>
  );
}

const inputStyle: CSSProperties = {
  width: "100%",
  border: `1.5px solid ${C.line}`,
  background: C.card,
  borderRadius: 12,
  padding: "12px 12px",
  fontSize: 14,
  color: C.ink,
};

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} style={{ ...inputStyle, ...props.style }} />;
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} style={{ ...inputStyle, minHeight: 96, ...props.style }} />;
}

export function PrimaryButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className="w-full border-none rounded-xl py-3.5 text-sm font-semibold cursor-pointer disabled:opacity-50"
      style={{ background: C.accent, color: "#fff" }}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, style, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className="w-full rounded-xl py-3.5 text-sm font-semibold cursor-pointer"
      style={{ background: C.card, color: C.ink, border: `1.5px solid ${C.line}`, ...style }}
    >
      {children}
    </button>
  );
}
