"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import {
  getJurorProfile,
  fetchSubmissions,
  fetchMyScores,
  fetchScoreSummary,
  JurorProfile,
  Submission,
  JuryScore,
  ScoreSummary,
} from "@/lib/jury";
import { CATEGORY_GROUPS } from "@/data/categories";
import ScoreRow from "@/components/jury/ScoreRow";

type LoadState = "loading" | "unauthenticated" | "unauthorized" | "ready";

export default function JuryDashboardPage() {
  const router = useRouter();
  const [state, setState] = useState<LoadState>("loading");
  const [profile, setProfile] = useState<JurorProfile | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [myScores, setMyScores] = useState<Record<string, JuryScore>>({});
  const [summary, setSummary] = useState<ScoreSummary[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    (async () => {
      if (!supabase) {
        setState("unauthenticated");
        return;
      }
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        setState("unauthenticated");
        return;
      }
      const jurorProfile = await getJurorProfile();
      if (!jurorProfile) {
        setState("unauthorized");
        return;
      }
      setProfile(jurorProfile);
      const [subs, scores] = await Promise.all([
        fetchSubmissions(),
        fetchMyScores(jurorProfile.id),
      ]);
      setSubmissions(subs);
      setMyScores(scores);
      setState("ready");
    })();
  }, []);

  useEffect(() => {
    if (state === "unauthenticated") router.replace("/jury");
  }, [state, router]);

  const loadSummary = async () => {
    setSummary(await fetchScoreSummary());
    setShowSummary(true);
  };

  const filtered = useMemo(
    () =>
      categoryFilter === "all"
        ? submissions
        : submissions.filter((s) => s.category_group === categoryFilter),
    [submissions, categoryFilter]
  );

  const handleSignOut = async () => {
    await supabase?.auth.signOut();
    router.replace("/jury");
  };

  if (state === "loading" || state === "unauthenticated") {
    return <main className="flex-1 flex items-center justify-center p-12 text-neutral-500">Loading…</main>;
  }

  if (state === "unauthorized") {
    return (
      <main className="flex-1 flex flex-col items-center justify-center p-12 text-center gap-4">
        <p className="text-lg font-medium">This dashboard is invite-only.</p>
        <p className="text-sm text-neutral-500 max-w-sm">
          Your email isn&apos;t on the jury list yet. If you think that&apos;s a mistake, reach out
          to the festival team.
        </p>
        <button onClick={handleSignOut} className="text-sm text-blue-600 hover:underline">
          Sign out
        </button>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Jury Dashboard</h1>
          <p className="text-sm text-neutral-500">{profile?.email}</p>
        </div>
        <button onClick={handleSignOut} className="text-sm text-neutral-500 hover:underline">
          Sign out
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-neutral-200 dark:border-neutral-800 px-3 py-2 bg-white dark:bg-neutral-900"
        >
          <option value="all">All categories</option>
          {CATEGORY_GROUPS.map((g) => (
            <option key={g.id} value={g.label}>
              {g.label}
            </option>
          ))}
        </select>
        <span className="text-sm text-neutral-500">
          {filtered.length} submission{filtered.length === 1 ? "" : "s"}
        </span>

        {profile?.is_admin && (
          <button onClick={loadSummary} className="ml-auto text-sm text-blue-600 hover:underline">
            View shortlist (avg scores)
          </button>
        )}
      </div>

      {showSummary && profile?.is_admin && (
        <div className="mb-8 rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 dark:bg-neutral-900">
              <tr>
                <th className="text-left px-4 py-2">Film</th>
                <th className="text-left px-4 py-2">Category</th>
                <th className="text-left px-4 py-2"># Scores</th>
                <th className="text-left px-4 py-2">Avg</th>
              </tr>
            </thead>
            <tbody>
              {summary.map((row) => (
                <tr key={row.submission_id} className="border-t border-neutral-200 dark:border-neutral-800">
                  <td className="px-4 py-2">{row.film_title}</td>
                  <td className="px-4 py-2">{row.subcategory}</td>
                  <td className="px-4 py-2">{row.num_scores}</td>
                  <td className="px-4 py-2">{row.avg_score ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {filtered.length === 0 ? (
          <p className="text-sm text-neutral-500">No submissions in this category yet.</p>
        ) : (
          filtered.map((s) => (
            <ScoreRow key={s.id} submission={s} jurorId={profile!.id} existing={myScores[s.id]} />
          ))
        )}
      </div>
    </main>
  );
}
