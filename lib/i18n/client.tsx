"use client";
import { createContext, useContext, useMemo } from "react";
import { DEFAULT_LOCALE, type Locale } from "./config";
import { en, type Messages } from "./messages/en";
import { makeT, type T } from "./translate";

const Ctx = createContext<{ locale: Locale; t: T }>({ locale: DEFAULT_LOCALE, t: makeT(en, en) });

export function I18nProvider({ locale, messages, children }: { locale: Locale; messages: Messages; children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, t: makeT(messages, en) }), [locale, messages]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Works anywhere; outside a provider (e.g. the admin) it falls back to English. */
export const useI18n = () => useContext(Ctx);
export const useT = () => useContext(Ctx).t;
