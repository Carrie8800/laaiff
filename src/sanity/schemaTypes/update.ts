import { defineField, defineType } from "sanity";

/**
 * A single news/socials/general update post — the thing Carrie posts
 * frequently. Shows up in the homepage feed, newest first.
 */
export default defineType({
  name: "update",
  title: "Update / News / Social Post",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "publishedAt",
      title: "Published at",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "News", value: "news" },
          { title: "Social", value: "social" },
          { title: "Announcement", value: "announcement" },
        ],
      },
      initialValue: "news",
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "externalLink",
      title: "External link (e.g. Instagram post)",
      type: "url",
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "category", media: "image" },
  },
});
