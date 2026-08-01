import { sanityClient, isSanityConfigured } from "./client";

export type Update = {
  _id: string;
  title: string;
  publishedAt: string;
  category: "news" | "social" | "announcement";
  externalLink?: string;
  image?: unknown;
};

export type Winner = {
  _id: string;
  filmTitle: string;
  directorName?: string;
  category: string;
  month?: string;
  filmLink?: string;
  stillImage?: unknown;
};

export type JurorBio = {
  _id: string;
  name: string;
  title?: string;
  bio?: string;
  photo?: unknown;
};

// Every fetch here fails soft: before a real Sanity project is connected
// (or if the network/query hiccups), the homepage should still render
// with empty sections rather than crash the whole page.
async function safeFetch<T>(query: string, fallback: T): Promise<T> {
  if (!isSanityConfigured) return fallback;
  try {
    return await sanityClient.fetch<T>(query, {}, { next: { revalidate: 60 } });
  } catch (err) {
    console.error("Sanity fetch failed:", err);
    return fallback;
  }
}

export function getRecentUpdates() {
  return safeFetch<Update[]>(
    `*[_type == "update"] | order(publishedAt desc)[0...12]{
      _id, title, publishedAt, category, externalLink, image
    }`,
    []
  );
}

export function getWinners() {
  return safeFetch<Winner[]>(
    `*[_type == "winner"] | order(month desc)[0...24]{
      _id, filmTitle, directorName, category, month, filmLink, stillImage
    }`,
    []
  );
}

export function getJurorBios() {
  return safeFetch<JurorBio[]>(
    `*[_type == "jurorBio"] | order(order asc){
      _id, name, title, bio, photo
    }`,
    []
  );
}
