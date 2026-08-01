import { supabase, isSupabaseConfigured } from "./supabaseClient";
import { SubmissionEntry } from "./types";

/**
 * Writes every cart entry as its own row in the `submissions` table
 * (see supabase/schema.sql) — one row per category submission, matching
 * the original Google Sheet layout (same film can appear multiple times
 * if submitted to multiple categories).
 */
export async function submitAllEntries(items: SubmissionEntry[]): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) {
    console.warn(
      "Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY missing). " +
        "Submissions cannot be saved until the project is wired up."
    );
    return false;
  }

  const rows = items.map((item) => ({
    category_group: item.categoryGroupLabel,
    subcategory: item.subcategoryLabel,
    film_title: item.filmTitle,
    film_link: item.filmLink,
    director_name: item.directorName,
    email: item.email,
    instagram: item.instagram,
    thought: item.thought,
    country: item.country,
    production_company: item.productionCompany,
    permission: item.permission,
  }));

  const { error } = await supabase.from("submissions").insert(rows);
  if (error) {
    console.error("Failed to submit entries:", error);
    return false;
  }
  return true;
}
