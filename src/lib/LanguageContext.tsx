"use client";

import { createContext, useContext, useMemo, useState, ReactNode } from "react";
import { LangCode, STRINGS, t } from "./i18n";

type Ctx = {
  lang: LangCode;
  setLang: (l: LangCode) => void;
  t: (key: keyof (typeof STRINGS)["en"]) => string;
};

const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<LangCode>("en");

  const value = useMemo<Ctx>(
    () => ({
      lang,
      setLang,
      t: (key) => t(lang, key),
    }),
    [lang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within a LanguageProvider");
  return ctx;
}
