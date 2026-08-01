"use client";

/**
 * Embeds Sanity Studio at /studio — this is the editing dashboard Carrie
 * (or whoever's posting updates) logs into. Same Next.js app, same
 * Vercel deploy, no separate hosting needed for the CMS.
 */
import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";

export default function StudioPage() {
  return <NextStudio config={config} />;
}
