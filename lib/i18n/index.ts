import type { Locale } from "./config";
import { en, type Messages } from "./messages/en";
import { fr } from "./messages/fr";
import { de } from "./messages/de";
import { es } from "./messages/es";
import { it } from "./messages/it";
import { nl } from "./messages/nl";
import { makeT } from "./translate";

export const MESSAGES: Record<Locale, Messages> = { en, fr, de, es, it, nl };
export const tFor = (locale: Locale) => makeT(MESSAGES[locale], en);
export * from "./config";
export type { MessageKey, T } from "./translate";
