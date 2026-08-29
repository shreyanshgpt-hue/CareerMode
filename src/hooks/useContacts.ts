"use client";

import { useCallback, useEffect, useState } from "react";
import { Contact } from "@/lib/types";
import { listContacts } from "@/lib/contacts";

export function useContacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setContacts(await listContacts());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load contacts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { contacts, loading, error, refresh };
}
