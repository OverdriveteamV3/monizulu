"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";
import { getMessages, type Messages } from "@/i18n/get-messages";
import { createTranslator } from "@/i18n/get-messages";

type I18nContextValue = {
  locale: Locale;
  messages: Messages;
  t: (path: string, values?: Record<string, string | number>) => string;
  setLocale: (locale: Locale) => Promise<void>;
  switching: boolean;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale ?? DEFAULT_LOCALE);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    if (initialLocale) setLocaleState(initialLocale);
  }, [initialLocale]);

  const messages = useMemo(() => getMessages(locale), [locale]);
  const t = useMemo(() => createTranslator(messages), [messages]);

  const setLocale = useCallback(
    async (next: Locale) => {
      if (next === locale) return;
      setSwitching(true);
      try {
        const res = await fetch("/api/locale", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale: next }),
        });
        if (!res.ok) return;
        setLocaleState(next);
        router.refresh();
      } finally {
        setSwitching(false);
      }
    },
    [locale, router],
  );

  const value = useMemo(
    () => ({
      locale,
      messages,
      t,
      setLocale,
      switching,
    }),
    [locale, messages, t, setLocale, switching],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within LocaleProvider");
  }
  return ctx;
}