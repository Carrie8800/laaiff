"use client";

import { useCart } from "@/lib/CartContext";
import { useLanguage } from "@/lib/LanguageContext";

export default function CartButton({ onClick }: { onClick: () => void }) {
  const { items } = useCart();
  const { t } = useLanguage();

  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-20 flex items-center gap-2 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-5 py-3 shadow-lg transition-transform duration-300 hover:scale-105 active:scale-95"
      aria-label={t("cart")}
    >
      <span>🛒</span>
      <span className="font-medium">{t("cart")}</span>
      {items.length > 0 && (
        <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 text-white text-xs px-1">
          {items.length}
        </span>
      )}
    </button>
  );
}
