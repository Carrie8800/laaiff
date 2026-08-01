import { JurorBio } from "@/sanity/lib/queries";
import { urlForImage } from "@/sanity/lib/image";

export default function JurorCard({ juror }: { juror: JurorBio }) {
  const imageUrl = juror.photo
    ? urlForImage(juror.photo as Parameters<typeof urlForImage>[0])
        .width(200)
        .height(200)
        .url()
    : null;

  return (
    <div className="flex flex-col items-center text-center gap-3">
      <div className="w-24 h-24 rounded-full bg-neutral-100 dark:bg-neutral-900 overflow-hidden flex items-center justify-center">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={juror.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-neutral-400 text-xs">Photo</span>
        )}
      </div>
      <div>
        <p className="font-medium">{juror.name}</p>
        {juror.title && <p className="text-sm text-neutral-500">{juror.title}</p>}
      </div>
      {juror.bio && <p className="text-sm text-neutral-500 max-w-xs">{juror.bio}</p>}
    </div>
  );
}
