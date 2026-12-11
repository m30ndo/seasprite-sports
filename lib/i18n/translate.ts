import type { Messages } from "./messages/en";

type Join<K, P> = K extends string ? (P extends string ? `${K}.${P}` : never) : never;
type Paths<T> = { [K in keyof T]: T[K] extends string ? K : Join<K, Paths<T[K]>> }[keyof T];
export type MessageKey = Paths<Messages>;
export type Vars = Record<string, string | number | null | undefined>;
export type T = (key: MessageKey, vars?: Vars) => string;

export function lookup(messages: Messages, key: string): string | undefined {
  let cur: unknown = messages;
  for (const part of key.split(".")) {
    if (cur && typeof cur === "object" && part in cur) cur = (cur as Record<string, unknown>)[part];
    else return undefined;
  }
  return typeof cur === "string" ? cur : undefined;
}

export const fill = (s: string, vars?: Vars) =>
  vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined || vars[k] === null ? m : String(vars[k]))) : s;

/** Build a t() for one language, falling back to English for any missing key. */
export function makeT(messages: Messages, fallback: Messages): T {
  return (key, vars) => fill(lookup(messages, key) ?? lookup(fallback, key) ?? key, vars);
}
