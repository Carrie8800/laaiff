import { supabase } from "./supabaseClient";

export type JurorProfile = {
  id: string;
  email: string;
  is_admin: boolean;
};

export type Submission = {
  id: string;
  created_at: string;
  category_group: string;
  subcategory: string;
  film_title: string;
  film_link: string;
  director_name: string;
  email: string;
  instagram: string | null;
  thought: string | null;
  country: string | null;
  production_company: string | null;
};

export type JuryScore = {
  id: string;
  submission_id: string;
  juror_id: string;
  score: number;
  comments: string | null;
};

export type ScoreSummary = {
  submission_id: string;
  film_title: string;
  category_group: string;
  subcategory: string;
  num_scores: number;
  avg_score: number | null;
};

/**
 * Confirms the currently signed-in Supabase user is an allowlisted juror
 * (i.e. has a row in `jurors`, auto-created by the schema's trigger the
 * first time an invited email logs in). Returns null if not a juror —
 * the caller should treat that as "access denied", not "not logged in".
 */
export async function getJurorProfile(): Promise<JurorProfile | null> {
  if (!supabase) return null;
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;

  const { data, error } = await supabase
    .from("jurors")
    .select("id, email, is_admin")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (error || !data) return null;
  return data as JurorProfile;
}

export async function fetchSubmissions(): Promise<Submission[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("submissions")
    .select(
      "id, created_at, category_group, subcategory, film_title, film_link, director_name, email, instagram, thought, country, production_company"
    )
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Failed to fetch submissions:", error);
    return [];
  }
  return data as Submission[];
}

export async function fetchMyScores(jurorId: string): Promise<Record<string, JuryScore>> {
  if (!supabase) return {};
  const { data, error } = await supabase
    .from("jury_scores")
    .select("id, submission_id, juror_id, score, comments")
    .eq("juror_id", jurorId);
  if (error) {
    console.error("Failed to fetch scores:", error);
    return {};
  }
  const byId: Record<string, JuryScore> = {};
  for (const row of data as JuryScore[]) byId[row.submission_id] = row;
  return byId;
}

export async function saveScore(
  submissionId: string,
  jurorId: string,
  score: number,
  comments: string
): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase
    .from("jury_scores")
    .upsert(
      { submission_id: submissionId, juror_id: jurorId, score, comments },
      { onConflict: "submission_id,juror_id" }
    );
  if (error) {
    console.error("Failed to save score:", error);
    return false;
  }
  return true;
}

export async function fetchScoreSummary(): Promise<ScoreSummary[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("submission_scores_summary")
    .select("*")
    .order("avg_score", { ascending: false });
  if (error) {
    console.error("Failed to fetch score summary:", error);
    return [];
  }
  return data as ScoreSummary[];
}
