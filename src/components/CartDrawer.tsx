"use client";

import { useState } from "react";
import { useCart } from "@/lib/CartContext";
import { useLanguage } from "@/lib/LanguageContext";
import { submitAllEntries } from "@/lib/submitEntries";
import Modal from "./Modal";

export default function CartDrawer({
  onClose,
  onEdit,
}: {
  onClose: () => void;
  onEdit: (cartId: string) => void;
}) {
  const { items, removeItem, clear } = useCart();
  const { t } = useLanguage();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleSubmitAll = async () => {
    setStatus("submitting");
    const ok = await submitAllEntries(items);
    if (ok) {
      setStatus("success");
      clear();
    } else {
      setStatus("error");
    }
  };

  return (
    <Modal onClose={onClose}>
      <h3 className="text-lg font-medium mb-4">{t("cart")}</h3>

      {items.length === 0 ? (
        <p className="text-sm text-neutral-500">{t("cartEmpty")}</p>
      ) : (
        <div className="flex flex-col gap-3 mb-6">
          {items.map((item) => (
            <div
              key={item.cartId}
              className="flex items-start justify-between gap-3 rounded-xl border border-neutral-200 dark:border-neutral-800 px-4 py-3"
            >
              <div>
                <p className="font-medium">{item.filmTitle || "(untitled)"}</p>
                <p className="text-sm text-neutral-500">{item.subcategoryLabel}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => onEdit(item.cartId)}
                  aria-label={t("edit")}
                  className="w-8 h-8 flex items-center justify-center rounded-full border border-neutral-200 dark:border-neutral-800 hover:border-blue-500 transition-colors duration-300"
                >
                  ✎
                </button>
                <button
                  onClick={() => removeItem(item.cartId)}
                  aria-label={t("remove")}
                  className="w-8 h-8 flex items-center justify-center rounded-full border border-neutral-200 dark:border-neutral-800 hover:border-red-500 transition-colors duration-300"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {status === "success" && (
        <p className="text-sm text-green-600 mb-4">{t("submitSuccess")}</p>
      )}
      {status === "error" && <p className="text-sm text-red-600 mb-4">{t("submitError")}</p>}

      <button
        disabled={items.length === 0 || status === "submitting"}
        onClick={handleSubmitAll}
        className="w-full rounded-full bg-blue-600 text-white py-3 font-medium transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:hover:scale-100"
      >
        {status === "submitting" ? "…" : `${t("submitAll")} (${items.length})`}
      </button>
    </Modal>
  );
}
