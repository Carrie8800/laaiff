// Falls back to a placeholder so the app can still build/run locally
// before a real Sanity project exists. Once Carrie sends over a project
// ID (from sanity.io/manage), these become real env vars in .env.local
// and in Vercel's project settings.
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "placeholder";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01";

export const isSanityConfigured = Boolean(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID);
