"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LOCALES, LOCALE_COOKIE, LOCALE_NAMES, LOCALE_TAG, type Locale } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/client";

export function LanguageSwitcher() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);

  const choose = (l: Locale) => {
    setOpen(false);
    if (l === locale) return;
    document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = LOCALE_TAG[l];
    start(() => router.refresh());
  };

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}
        aria-label={`${t("common.chooseLanguage")} (${LOCALE_NAMES[locale]})`} title={t("common.chooseLanguage")}
        className={`flex items-center gap-1 rounded-full border border-line px-2 py-1.5 text-xs sm:gap-1.5 sm:px-2.5 font-bold uppercase hover:border-ocean hover:text-ocean ${pending ? "opacity-50" : ""}`}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
        </svg>
        {locale}
      </button>
      {open && (
        <ul role="listbox" aria-label={t("common.language")} className="absolute right-0 z-40 mt-2 w-44 overflow-hidden rounded-xl border border-line bg-surface py-1 text-sm shadow-xl">
          {LOCALES.map((l) => (
            <li key={l}>
              <button type="button" role="option" aria-selected={l === locale} onClick={() => choose(l)} lang={LOCALE_TAG[l]}
                className={`flex w-full items-center justify-between px-4 py-2 text-left hover:bg-foam ${l === locale ? "font-bold text-ocean" : ""}`}>
                {LOCALE_NAMES[l]}<span className="text-xs uppercase text-navy/40">{l}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
