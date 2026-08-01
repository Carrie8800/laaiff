export type Subcategory = {
  id: string;
  label: string;
};

export type CategoryGroup = {
  id: string;
  label: string;
  subcategories: Subcategory[];
};

export const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    id: "narrative",
    label: "AI Narrative",
    subcategories: [
      { id: "narrative-feature", label: "Best AI Picture — Feature Film (Over 45 min)" },
      { id: "narrative-short", label: "Best AI Picture — Short Film (Under 20 min)" },
      { id: "narrative-vertical-drama", label: "Best AI Vertical Drama" },
      { id: "narrative-human-short", label: "Best AI + Human Picture — Short Film" },
      { id: "narrative-human-feature", label: "Best AI + Human Picture — Feature Film" },
    ],
  },
  {
    id: "commercial",
    label: "AI Commercial",
    subcategories: [
      { id: "commercial-single", label: "Best AI Single Product Commercial" },
      { id: "commercial-campaign", label: "Best AI Commercial Campaign (Series)" },
      { id: "commercial-motion-graphics", label: "Best AI Motion Graphics/Design" },
      { id: "commercial-human", label: "Best AI + Human Commercial" },
    ],
  },
  {
    id: "music-video",
    label: "AI Music Video",
    subcategories: [{ id: "music-video", label: "Best AI Music Video" }],
  },
  {
    id: "experimental",
    label: "AI Experimental",
    subcategories: [
      { id: "experimental-animation", label: "Best AI Animation" },
      { id: "experimental-scifi", label: "Best AI Sci-Fi" },
      { id: "experimental-period", label: "Best AI Period/Historical" },
      { id: "experimental-fantasy", label: "Best AI Fantasy" },
      { id: "experimental-human", label: "Best AI + Human Experimental" },
    ],
  },
];

export function findSubcategory(id: string): { group: CategoryGroup; sub: Subcategory } | null {
  for (const group of CATEGORY_GROUPS) {
    const sub = group.subcategories.find((s) => s.id === id);
    if (sub) return { group, sub };
  }
  return null;
}
