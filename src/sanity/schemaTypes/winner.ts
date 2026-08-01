import { defineField, defineType } from "sanity";

/**
 * A monthly category winner — separate from `update` so the homepage
 * can render a dedicated "Winners" section/grid rather than mixing it
 * into the general news feed.
 */
export default defineType({
  name: "winner",
  title: "Winner",
  type: "document",
  fields: [
    defineField({
      name: "filmTitle",
      title: "Film Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "directorName",
      title: "Director/Creator Name",
      type: "string",
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      description: "e.g. Best AI Picture — Short Film",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "month",
      title: "Festival Month",
      type: "string",
      description: "e.g. July 2026",
    }),
    defineField({
      name: "filmLink",
      title: "Film Link",
      type: "url",
    }),
    defineField({
      name: "stillImage",
      title: "Still / Poster Image",
      type: "image",
      options: { hotspot: true },
    }),
  ],
  preview: {
    select: { title: "filmTitle", subtitle: "category", media: "stillImage" },
  },
});
