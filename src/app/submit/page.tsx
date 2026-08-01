"use client";

import { useState } from "react";
import { CATEGORY_GROUPS, findSubcategory } from "@/data/categories";
import { useLanguage } from "@/lib/LanguageContext";
import { useCart } from "@/lib/CartContext";
import { SubmissionFormValues } from "@/lib/types";
import ShaderHero from "@/components/ShaderHero";
import LanguageToggle from "@/components/LanguageToggle";
import CategoryGrid from "@/components/CategoryGrid";
import CategoryModal from "@/components/CategoryModal";
import SubmissionFormModal from "@/components/SubmissionFormModal";
import CartButton from "@/components/CartButton";
import CartDrawer from "@/components/CartDrawer";

type View =
  | { mode: "idle" }
  | { mode: "subcategory"; groupId: string }
  | { mode: "form"; subcategoryId: string }
  | { mode: "edit"; cartId: string }
  | { mode: "cart" };

export default function Home() {
  const { t } = useLanguage();
  const { items, addItem, updateItem } = useCart();
  const [view, setView] = useState<View>({ mode: "idle" });

  const activeGroup =
    view.mode === "subcategory" ? CATEGORY_GROUPS.find((g) => g.id === view.groupId) : undefined;

  const activeSubcategory =
    view.mode === "form" ? findSubcategory(view.subcategoryId) : undefined;

  const editingItem = view.mode === "edit" ? items.find((i) => i.cartId === view.cartId) : undefined;

  const handleAdd = (subcategoryId: string) => (values: SubmissionFormValues) => {
    const found = findSubcategory(subcategoryId);
    if (!found) return;
    addItem({
      cartId: crypto.randomUUID(),
      categoryGroupId: found.group.id,
      categoryGroupLabel: found.group.label,
      subcategoryId: found.sub.id,
      subcategoryLabel: found.sub.label,
      ...values,
    });
    setView({ mode: "idle" });
  };

  const handleEditSave = (cartId: string) => (values: SubmissionFormValues) => {
    const existing = items.find((i) => i.cartId === cartId);
    if (!existing) return;
    updateItem(cartId, { ...existing, ...values });
    setView({ mode: "cart" });
  };

  return (
    <main className="flex-1 flex flex-col">
      <div className="relative w-full h-[400px] flex items-center justify-center overflow-hidden bg-neutral-950">
        <ShaderHero />
        <LanguageToggle />
        <div className="relative z-10 text-center px-4">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white">
            {t("heroTitle")}
          </h1>
          <p className="mt-3 text-neutral-300">{t("heroSubtitle")}</p>
        </div>
      </div>

      <div className="flex-1 py-12">
        <CategoryGrid onSelectGroup={(groupId) => setView({ mode: "subcategory", groupId })} />
      </div>

      <CartButton onClick={() => setView({ mode: "cart" })} />

      {activeGroup && (
        <CategoryModal
          group={activeGroup}
          onSelectSubcategory={(subcategoryId) => setView({ mode: "form", subcategoryId })}
          onClose={() => setView({ mode: "idle" })}
        />
      )}

      {activeSubcategory && (
        <SubmissionFormModal
          subcategoryLabel={activeSubcategory.sub.label}
          onSubmit={handleAdd(activeSubcategory.sub.id)}
          onClose={() => setView({ mode: "idle" })}
        />
      )}

      {editingItem && (
        <SubmissionFormModal
          subcategoryLabel={editingItem.subcategoryLabel}
          initialValues={editingItem}
          onSubmit={handleEditSave(editingItem.cartId)}
          onClose={() => setView({ mode: "cart" })}
        />
      )}

      {view.mode === "cart" && (
        <CartDrawer
          onClose={() => setView({ mode: "idle" })}
          onEdit={(cartId) => setView({ mode: "edit", cartId })}
        />
      )}
    </main>
  );
}
