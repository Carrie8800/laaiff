import Link from "next/link";
import Image from "next/image";

export default function SiteNav() {
  return (
    <nav className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 py-4">
      <Link href="/" className="block">
        <Image
          src="/brand/laaiff-logo.png"
          alt="LAAIFF"
          width={3401}
          height={927}
          priority
          className="h-7 w-auto"
        />
      </Link>
      <div className="flex items-center gap-4">
        <Link
          href="/jury"
          className="text-sm text-neutral-200 hover:text-white transition-colors duration-300"
        >
          Jury Login
        </Link>
        <Link
          href="/submit"
          className="text-sm rounded-full bg-white text-neutral-900 px-4 py-2 font-medium transition-transform duration-300 hover:scale-105"
        >
          Submit Your Film
        </Link>
      </div>
    </nav>
  );
}
