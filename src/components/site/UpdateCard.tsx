import { Update } from "@/sanity/lib/queries";

const CATEGORY_LABEL: Record<Update["category"], string> = {
  news: "News",
  social: "Social",
  announcement: "Announcement",
};

export default function UpdateCard({ update }: { update: Update }) {
  const date = new Date(update.publishedAt);
  const dateLabel = isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  const content = (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-neutral-200 dark:border-neutral-800 px-4 py-3 transition-colors duration-300 hover:border-blue-500">
      <div>
        <p className="font-medium">{update.title}</p>
        <p className="text-sm text-neutral-500">{dateLabel}</p>
      </div>
      <span className="shrink-0 text-xs uppercase tracking-wide text-blue-600 bg-blue-50 dark:bg-blue-950/40 rounded-full px-2 py-1">
        {CATEGORY_LABEL[update.category] ?? update.category}
      </span>
    </div>
  );

  return update.externalLink ? (
    <a href={update.externalLink} target="_blank" rel="noopener noreferrer">
      {content}
    </a>
  ) : (
    content
  );
}
