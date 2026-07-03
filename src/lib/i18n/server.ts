import "server-only";
import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  LOCALES,
  dictionaries,
  translate,
  type Locale,
  type TFunction,
} from "./dictionaries";

export const LOCALE_COOKIE = "locale";

/** Read the caller's locale from the cookie, falling back to the default. */
export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return LOCALES.includes(value as Locale) ? (value as Locale) : DEFAULT_LOCALE;
}

/** Server-side translator for server components. */
export async function getT(): Promise<{ locale: Locale; t: TFunction }> {
  const locale = await getLocale();
  const dict = dictionaries[locale];
  return { locale, t: (key, params) => translate(dict, key, params) };
}
