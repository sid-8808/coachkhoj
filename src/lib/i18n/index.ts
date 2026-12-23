import { bn } from "./dict/bn";
import { hi } from "./dict/hi";
import { kn } from "./dict/kn";
import { mr } from "./dict/mr";
import { ta } from "./dict/ta";
import { te } from "./dict/te";
import { type Locale } from "./config";

export * from "./config";

export type Dict = Record<string, string>;
export type T = (english: string, vars?: Record<string, string | number>) => string;

const DICTS: Record<Exclude<Locale, "en">, Dict> = { hi, mr, ta, te, kn, bn };

export const dictFor = (lang: Locale): Dict => (lang === "en" ? {} : DICTS[lang]);

/** Translate English UI text. Missing keys fall back to English. `{name}` placeholders are filled from vars. */
export function makeT(dict: Dict): T {
  return (s, vars) => {
    let out = dict[s] ?? s;
    if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
    return out;
  };
}

export const getT = (lang: Locale): T => makeT(dictFor(lang));
