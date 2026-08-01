"use client";

import { useState, FormEvent } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { SubmissionFormValues } from "@/lib/types";
import Modal from "./Modal";

const EMPTY: SubmissionFormValues = {
  filmTitle: "",
  filmLink: "",
  directorName: "",
  email: "",
  instagram: "",
  thought: "",
  country: "",
  productionCompany: "",
  permission: false,
};

export default function SubmissionFormModal({
  subcategoryLabel,
  initialValues,
  onSubmit,
  onClose,
}: {
  subcategoryLabel: string;
  initialValues?: SubmissionFormValues;
  onSubmit: (values: SubmissionFormValues) => void;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const [values, setValues] = useState<SubmissionFormValues>(initialValues ?? EMPTY);

  const set = <K extends keyof SubmissionFormValues>(key: K, val: SubmissionFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(values);
  };

  const field = (
    key: keyof SubmissionFormValues,
    labelKey: Parameters<typeof t>[0],
    opts?: { required?: boolean; type?: string }
  ) => (
    <div className="flex flex-col gap-1">
      <label htmlFor={key} className="text-sm text-neutral-600 dark:text-neutral-400">
        {t(labelKey)}
        {opts?.required && <span className="text-blue-500"> *</span>}
      </label>
      <input
        id={key}
        type={opts?.type ?? "text"}
        required={opts?.required}
        value={values[key] as string}
        onChange={(e) => set(key, e.target.value as never)}
        className="rounded-lg border border-neutral-200 dark:border-neutral-800 px-3 py-2 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-300"
      />
    </div>
  );

  return (
    <Modal onClose={onClose}>
      <h3 className="text-lg font-medium mb-1">{subcategoryLabel}</h3>
      <p className="text-sm text-neutral-500 mb-6">{t("required")} *</p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {field("filmTitle", "filmTitle", { required: true })}
        {field("filmLink", "filmLink", { required: true, type: "url" })}
        {field("directorName", "directorName", { required: true })}
        {field("email", "email", { required: true, type: "email" })}
        {field("instagram", "instagram", { required: true })}
        {field("thought", "thought", { required: true })}
        {field("country", "country", { required: true })}
        {field("productionCompany", "productionCompany")}

        <label className="flex items-center gap-2 text-sm mt-1">
          <input
            type="checkbox"
            checked={values.permission}
            onChange={(e) => set("permission", e.target.checked)}
            className="rounded border-neutral-300"
          />
          {t("permission")}
        </label>

        <button
          type="submit"
          className="mt-2 rounded-full bg-blue-600 text-white py-3 font-medium transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]"
        >
          {t("addToCart")}
        </button>
      </form>
    </Modal>
  );
}
