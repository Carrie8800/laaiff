"use client";

import { useState } from "react";
import { JuryScore, Submission, saveScore } from "@/lib/jury";

export default function ScoreRow({
  submission,
  jurorId,
  existing,
}: {
  submission: Submission;
  jurorId: string;
  existing?: JuryScore;
}) {
  const [score, setScore] = useState<number | "">(existing?.score ?? "");
  const [comments, setComments] = useState(existing?.comments ?? "");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const handleSave = async () => {
    if (score === "" || score < 1 || score > 10) return;
    setStatus("saving");
    const ok = await saveScore(submission.id, jurorId, score, comments);
    setStatus(ok ? "saved" : "error");
  };

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium">{submission.film_title}</p>
          <p className="text-sm text-neutral-500">{submission.subcategory}</p>
          <p className="text-sm text-neutral-500">
            {submission.director_name} · {submission.country}
          </p>
        </div>
        <a
          href={submission.film_link}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-600 hover:underline shrink-0"
        >
          Watch ↗
        </a>
      </div>

      {submission.thought && (
        <p className="text-sm italic text-neutral-500">&ldquo;{submission.thought}&rdquo;</p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm text-neutral-600 dark:text-neutral-400">
          Score (1–10)
          <input
            type="number"
            min={1}
            max={10}
            value={score}
            onChange={(e) => setScore(e.target.value === "" ? "" : Number(e.target.value))}
            className="ml-2 w-16 rounded-lg border border-neutral-200 dark:border-neutral-800 px-2 py-1 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </label>
        <input
          type="text"
          placeholder="Comments (optional)"
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          className="flex-1 min-w-[10rem] rounded-lg border border-neutral-200 dark:border-neutral-800 px-3 py-1.5 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleSave}
          disabled={status === "saving"}
          className="rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-4 py-1.5 text-sm font-medium transition-transform duration-300 hover:scale-105 active:scale-95 disabled:opacity-40"
        >
          {status === "saving" ? "Saving…" : "Save"}
        </button>
        {status === "saved" && <span className="text-sm text-green-600">Saved</span>}
        {status === "error" && <span className="text-sm text-red-600">Failed to save</span>}
      </div>
    </div>
  );
}
