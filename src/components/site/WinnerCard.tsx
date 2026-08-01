import { Winner } from "@/sanity/lib/queries";
import { urlForImage } from "@/sanity/lib/image";

export default function WinnerCard({ winner }: { winner: Winner }) {
  const imageUrl = winner.stillImage
    ? urlForImage(winner.stillImage as Parameters<typeof urlForImage>[0])
        .width(400)
        .height(500)
        .url()
    : null;

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden transition-transform duration-300 hover:-translate-y-1">
      <div className="aspect-[4/5] bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={winner.filmTitle} className="w-full h-full object-cover" />
        ) : (
          <span className="text-neutral-400 text-sm">No image yet</span>
        )}
      </div>
      <div className="p-4">
        <p className="font-medium">{winner.filmTitle}</p>
        <p className="text-sm text-neutral-500">{winner.category}</p>
        {winner.month && <p className="text-xs text-neutral-400 mt-1">{winner.month}</p>}
      </div>
    </div>
  );
}
