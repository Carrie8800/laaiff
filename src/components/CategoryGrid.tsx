"use client";

import { CATEGORY_GROUPS } from "@/data/categories";
import { useLanguage } from "@/lib/LanguageContext";

export default function CategoryGrid({
  onSelectGroup,
}: {
  onSelectGroup: (groupId: string) => void;
}) {
  const { t } = useLanguage();

  return (
    <section className="w-full max-w-3xl mx-auto px-4">
      <h2 className="text-center text-sm uppercase tracking-widest text-neutral-500 mb-6">
        {t("chooseCategory")}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {CATEGORY_GROUPS.map((group) => (
          <button
            key={group.id}
            onClick={() => onSelectGroup(group.id)}
            className="group relative rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-8 py-12 text-left transition-all duration-300 hover:border-blue-500 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <span className="text-xl font-medium tracking-tight">{group.label}</span>
            <span className="block mt-2 text-sm text-neutral-500">
              {group.subcategories.length} award{group.subcategories.length > 1 ? "s" : ""}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
