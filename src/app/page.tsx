import Image from "next/image";
import Link from "next/link";
import ShaderHero from "@/components/ShaderHero";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import WinnerCard from "@/components/site/WinnerCard";
import JurorCard from "@/components/site/JurorCard";
import UpdateCard from "@/components/site/UpdateCard";
import { getRecentUpdates, getWinners, getJurorBios } from "@/sanity/lib/queries";
import { isSanityConfigured } from "@/sanity/lib/client";

export default async function HomePage() {
  const [updates, winners, jurors] = await Promise.all([
    getRecentUpdates(),
    getWinners(),
    getJurorBios(),
  ]);

  return (
    <main className="flex-1 flex flex-col">
      <div className="relative w-full h-[480px] flex items-center justify-center overflow-hidden bg-neutral-950">
        <ShaderHero />
        <SiteNav />
        <div className="relative z-10 text-center px-4">
          <Image
            src="/brand/laaiff-logo.png"
            alt="LAAIFF"
            width={3401}
            height={927}
            priority
            className="h-16 sm:h-20 w-auto mx-auto"
          />
          <p className="mt-3 text-lg text-neutral-300">Los Angeles AI International Film Festival</p>
          <p className="mt-1 text-neutral-400">
            A global community for AI creators — monthly, AI-only, worldwide.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/submit"
              className="silver-button inline-flex items-center justify-center rounded-full px-10 py-4 text-sm sm:text-base font-medium text-neutral-800 transition-transform duration-300 hover:scale-105 active:scale-95"
            >
              Submit Your Film
            </Link>
          </div>
        </div>
      </div>

      {!isSanityConfigured && (
        <div className="max-w-3xl mx-auto w-full px-6 mt-8">
          <p className="text-sm text-amber-600 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg px-4 py-3">
            This homepage isn&apos;t connected to the content dashboard yet — winners, jury bios,
            and updates below are placeholders until a Sanity project is wired up.
          </p>
        </div>
      )}

      <section className="max-w-5xl mx-auto w-full px-6 py-16">
        <h2 className="text-sm uppercase tracking-widest text-neutral-500 mb-6">Latest Winners</h2>
        {winners.length === 0 ? (
          <p className="text-neutral-500 text-sm">
            No winners announced yet — check back after the first festival wraps.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {winners.map((w) => (
              <WinnerCard key={w._id} winner={w} />
            ))}
          </div>
        )}
      </section>

      <section className="max-w-5xl mx-auto w-full px-6 py-16 bg-neutral-50 dark:bg-neutral-950/50">
        <h2 className="text-sm uppercase tracking-widest text-neutral-500 mb-6">Jury</h2>
        {jurors.length === 0 ? (
          <p className="text-neutral-500 text-sm">Jury lineup coming soon.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-8">
            {jurors.map((j) => (
              <JurorCard key={j._id} juror={j} />
            ))}
          </div>
        )}
      </section>

      <section className="max-w-3xl mx-auto w-full px-6 py-16">
        <h2 className="text-sm uppercase tracking-widest text-neutral-500 mb-6">Updates</h2>
        {updates.length === 0 ? (
          <p className="text-neutral-500 text-sm">No updates posted yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {updates.map((u) => (
              <UpdateCard key={u._id} update={u} />
            ))}
          </div>
        )}
      </section>

      <SiteFooter />
    </main>
  );
}
