"use client";

import { useLanguage } from "@/lib/LanguageContext";
import { LANGUAGES } from "@/lib/i18n";

export default function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  return (
    <select
      value={lang}
      onChange={(e) => setLang(e.target.value as typeof lang)}
      className="absolute top-4 right-4 z-20 bg-white/90 dark:bg-neutral-900/90 text-sm rounded-full px-3 py-1.5 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-400 transition-colors duration-300 cursor-pointer"
      aria-label="Select language"
    >
      {LANGUAGES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.label}
        </option>
      ))}
    </select>
  );
}
