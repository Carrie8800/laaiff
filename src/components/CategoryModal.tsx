"use client";

import { CategoryGroup } from "@/data/categories";
import { useLanguage } from "@/lib/LanguageContext";
import Modal from "./Modal";

export default function CategoryModal({
  group,
  onSelectSubcategory,
  onClose,
}: {
  group: CategoryGroup;
  onSelectSubcategory: (subcategoryId: string) => void;
  onClose: () => void;
}) {
  const { t } = useLanguage();

  return (
    <Modal onClose={onClose}>
      <h3 className="text-lg font-medium mb-1">{group.label}</h3>
      <p className="text-sm text-neutral-500 mb-6">{t("chooseCategory")}</p>
      <div className="flex flex-col gap-2">
        {group.subcategories.map((sub) => (
          <button
            key={sub.id}
            onClick={() => onSelectSubcategory(sub.id)}
            className="text-left rounded-xl border border-neutral-200 dark:border-neutral-800 px-4 py-3 transition-colors duration-300 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/30 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {sub.label}
          </button>
        ))}
      </div>
    </Modal>
  );
}
