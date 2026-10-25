// Everything about the producer that the page prints. Change it here, not in the components.
export const site = {
  name: "Ain",
  /** The name the site shows: wordmark, page titles, pack titles. */
  handle: "Ain",
  instagramHandle: "_prodain__",
  instagramUrl: "https://www.instagram.com/_prodain__/",
  // Replace with the address you want buyers to write to.
  email: "alexionut.craciun@yahoo.com",
  place: "Romania",
  claim: "Melodic rage beats and melody loops, by Ain.",
  description:
    "Melodic rage beats and melody loops by Ain, in the Pink Noise lineage of misogi and ginseng.",
} as const;

export function enquiryMailto(subject: string): string {
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;
}
