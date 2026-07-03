"use client";

import { createContext, useContext, useMemo } from "react";
import {
  dictionaries,
  translate,
  type Locale,
  type TFunction,
} from "./dictionaries";

type I18nValue = { locale: Locale; t: TFunction };

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const value = useMemo<I18nValue>(() => {
    const dict = dictionaries[locale];
    return { locale, t: (key, params) => translate(dict, key, params) };
  }, [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within an I18nProvider");
  return ctx;
}
