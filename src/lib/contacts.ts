import { Contact, ContactDraft, stringOrNull } from "@/lib/types";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { dataUrlToBlob } from "@/lib/image";

const LS_KEY = "cardkhata:contacts";

function readLocal(): Contact[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as Contact[]) : [];
  } catch {
    return [];
  }
}

function writeLocal(list: Contact[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(list));
}

function publicImageUrl(path: string): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  return `${url}/storage/v1/object/public/card-images/${path}`;
}

type Row = {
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
  linkedin_candidates: Contact["linkedin_candidates"];
  card_image_path: string | null;
  event_name: string | null;
  met_on: string;
  raw_ocr: Contact["raw_ocr"];
};

function rowToContact(row: Row): Contact {
  return {
    ...row,
    card_image_url: row.card_image_path ? publicImageUrl(row.card_image_path) : null,
  };
}

async function uploadCardImage(id: string, dataUrl: string): Promise<string> {
  if (!supabase) throw new Error("Supabase not configured");
  const path = `${id}.jpg`;
  const blob = dataUrlToBlob(dataUrl);
  const { error } = await supabase.storage.from("card-images").upload(path, blob, {
    upsert: true,
    contentType: "image/jpeg",
  });
  if (error) throw error;
  return path;
}

export async function listContacts(): Promise<Contact[]> {
  if (!isSupabaseConfigured() || !supabase) {
    return readLocal().sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  const { data, error } = await supabase
    .from("contacts")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as Row[]).map(rowToContact);
}

export async function getContact(id: string): Promise<Contact | null> {
  if (!isSupabaseConfigured() || !supabase) {
    return readLocal().find((c) => c.id === id) ?? null;
  }
  const { data, error } = await supabase.from("contacts").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? rowToContact(data as Row) : null;
}

export async function createContact(draft: ContactDraft): Promise<Contact> {
  const now = new Date().toISOString();
  if (!isSupabaseConfigured() || !supabase) {
    const contact: Contact = {
      ...draft,
      id: crypto.randomUUID(),
      created_at: now,
      updated_at: now,
    };
    writeLocal([contact, ...readLocal()]);
    return contact;
  }

  const id = crypto.randomUUID();
  let card_image_path: string | null = null;
  let card_image_url = draft.card_image_url;
  if (draft.card_image_url?.startsWith("data:")) {
    card_image_path = await uploadCardImage(id, draft.card_image_url);
    card_image_url = publicImageUrl(card_image_path);
  }

  const insert = {
    id,
    full_name: draft.full_name.trim() || "Unknown",
    job_title: stringOrNull(draft.job_title),
    company: stringOrNull(draft.company),
    phone: stringOrNull(draft.phone),
    email: stringOrNull(draft.email),
    website: stringOrNull(draft.website),
    address: stringOrNull(draft.address),
    notes: draft.notes,
    linkedin_url: stringOrNull(draft.linkedin_url),
    linkedin_candidates: draft.linkedin_candidates,
    card_image_path,
    event_name: stringOrNull(draft.event_name),
    met_on: draft.met_on,
    raw_ocr: draft.raw_ocr,
  };

  const { data, error } = await supabase.from("contacts").insert(insert).select("*").single();
  if (error) throw error;
  const contact = rowToContact(data as Row);
  if (card_image_url && !contact.card_image_url) contact.card_image_url = card_image_url;
  return contact;
}

export async function updateContact(id: string, patch: Partial<ContactDraft>): Promise<void> {
  if (!isSupabaseConfigured() || !supabase) {
    const list = readLocal();
    const i = list.findIndex((c) => c.id === id);
    if (i < 0) throw new Error("Not found");
    list[i] = { ...list[i], ...patch, updated_at: new Date().toISOString() };
    writeLocal(list);
    return;
  }
  const payload: Record<string, unknown> = {};
  if (patch.full_name !== undefined) payload.full_name = patch.full_name.trim() || "Unknown";
  if (patch.job_title !== undefined) payload.job_title = stringOrNull(patch.job_title);
  if (patch.company !== undefined) payload.company = stringOrNull(patch.company);
  if (patch.phone !== undefined) payload.phone = stringOrNull(patch.phone);
  if (patch.email !== undefined) payload.email = stringOrNull(patch.email);
  if (patch.website !== undefined) payload.website = stringOrNull(patch.website);
  if (patch.address !== undefined) payload.address = stringOrNull(patch.address);
  if (patch.notes !== undefined) payload.notes = patch.notes;
  if (patch.linkedin_url !== undefined) payload.linkedin_url = stringOrNull(patch.linkedin_url);
  if (patch.linkedin_candidates !== undefined) payload.linkedin_candidates = patch.linkedin_candidates;
  if (patch.event_name !== undefined) payload.event_name = stringOrNull(patch.event_name);
  if (patch.met_on !== undefined) payload.met_on = patch.met_on;
  const { error } = await supabase.from("contacts").update(payload).eq("id", id);
  if (error) throw error;
}

export async function deleteContact(id: string): Promise<void> {
  if (!isSupabaseConfigured() || !supabase) {
    writeLocal(readLocal().filter((c) => c.id !== id));
    return;
  }
  const { error } = await supabase.from("contacts").delete().eq("id", id);
  if (error) throw error;
  await supabase.storage.from("card-images").remove([`${id}.jpg`]);
}

export function storageModeLabel(): string {
  return isSupabaseConfigured() ? "Supabase" : "This browser only";
}
