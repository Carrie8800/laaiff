import { createClient } from "next-sanity";
import { projectId, dataset, apiVersion, isSanityConfigured } from "../env";

export const sanityClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
});

export { isSanityConfigured };
