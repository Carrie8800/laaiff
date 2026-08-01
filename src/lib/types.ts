export type SubmissionEntry = {
  cartId: string; // client-side id for editing/removing before submit
  categoryGroupId: string;
  categoryGroupLabel: string;
  subcategoryId: string;
  subcategoryLabel: string;
  filmTitle: string;
  filmLink: string;
  directorName: string;
  email: string;
  instagram: string;
  thought: string;
  country: string;
  productionCompany: string;
  permission: boolean;
};

export type SubmissionFormValues = Omit<
  SubmissionEntry,
  "cartId" | "categoryGroupId" | "categoryGroupLabel" | "subcategoryId" | "subcategoryLabel"
>;
