import { createClient } from "@sanity/client";

export const SANITY_PROJECT_ID = "uy2hfe7w";
export const SANITY_DATASET = "production";

export const sanity = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  apiVersion: "2025-01-01",
  useCdn: true,
});

export interface SanityImage {
  url: string;
  width: number;
  height: number;
  alt?: string;
}

export interface Tool {
  name: string;
  logo: SanityImage;
}

export interface Testimonial {
  name: string;
  quote: string;
  role?: string;
  industry?: string;
  image?: SanityImage;
}

export interface ProjectSummary {
  title: string;
  slug: string;
  summary: string;
  cardImage: SanityImage;
  tools: Tool[];
  videoUrl?: string;
}

export interface Project extends ProjectSummary {
  websiteUrl?: string;
  seoDescription?: string;
  launchDate?: string;
  heroImage?: SanityImage;
  overviewImage?: SanityImage;
  body: unknown[];
  gallery: SanityImage[];
  testimonials: Testimonial[];
}

export interface TeamMember {
  name: string;
  role: string;
  image: SanityImage;
}

/** Projection for an image field: URL plus the intrinsic size, so `<Img>` never has to fetch it. */
const image = (field: string) =>
  `${field}{ "url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height, alt }`;

const summaryFields = `
  title,
  "slug": slug.current,
  summary,
  videoUrl,
  "cardImage": ${image("cardImage")},
  "tools": tools[]->{ name, "logo": ${image("logo")} }
`;

const testimonialFields = `name, quote, role, industry, "image": ${image("image")}`;

/** Sanity serves the original format by default; `auto=format` lets its CDN pick AVIF/WebP. */
export function imageSrc(img: SanityImage, width?: number): string {
  const w = width ? Math.min(width, img.width) : undefined;
  const params = new URLSearchParams({
    auto: "format",
    ...(w ? { w: String(w) } : {}),
  });
  return `${img.url}?${params}`;
}

export const getProjects = (featuredOnly = false): Promise<ProjectSummary[]> =>
  sanity.fetch(
    `*[_type == "project"${featuredOnly ? " && featured == true" : ""}] | order(order asc){ ${summaryFields} }`,
  );

export const getProjectSlugs = (): Promise<string[]> =>
  sanity.fetch(`*[_type == "project"].slug.current`);

export const getProject = (slug: string): Promise<Project | null> =>
  sanity.fetch(
    `*[_type == "project" && slug.current == $slug][0]{
      ${summaryFields},
      websiteUrl, seoDescription, launchDate, body,
      "heroImage": ${image("heroImage")},
      "overviewImage": ${image("overviewImage")},
      "gallery": gallery[]{ "url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height },
      "testimonials": *[_type == "testimonial" && references(^._id)] | order(order asc){ ${testimonialFields} }
    }`,
    { slug },
  );

export const getTestimonials = (): Promise<Testimonial[]> =>
  sanity.fetch(
    `*[_type == "testimonial"] | order(order asc){ ${testimonialFields} }`,
  );

export const getTeam = (): Promise<TeamMember[]> =>
  sanity.fetch(
    `*[_type == "teamMember"] | order(order asc){ name, role, "image": ${image("image")} }`,
  );

export interface SiteSettings {
  siteName: string;
  bookCallUrl: string;
  address?: string;
  heroSplineUrl?: string;
  footerSplineUrl?: string;
  heroVideoMp4?: string;
  heroVideoWebm?: string;
  logo: SanityImage;
  logoIcon: SanityImage;
  favicon: SanityImage;
  webclip: SanityImage;
  spiderWeb: SanityImage;
  smoke: SanityImage;
  heroPoster: SanityImage;
  whoImage: SanityImage;
  workHeroImage: SanityImage;
  testimonialIcon?: SanityImage;
  footerBackground: SanityImage;
  socialLinks: { platform: string; url: string; icon: SanityImage }[];
}

export interface Service {
  title: string;
  tags: string[];
  text: string;
  image: SanityImage;
  splineUrl: string;
  offsetIcon?: boolean;
}

export interface Feature {
  title: string;
  text: string;
  image: SanityImage;
  splineUrl: string;
}

export interface ToolCategory {
  title: string;
  tools: { name: string; icon: SanityImage }[];
}

const settingsImages = [
  "logo",
  "logoIcon",
  "favicon",
  "webclip",
  "spiderWeb",
  "smoke",
  "heroPoster",
  "whoImage",
  "workHeroImage",
  "testimonialIcon",
  "footerBackground",
]
  .map((field) => `"${field}": ${image(field)}`)
  .join(",\n");

let settings: Promise<SiteSettings> | undefined;

/** One fetch per build or dev reload; every component that needs a shared asset awaits the same promise. */
export const getSiteSettings = (): Promise<SiteSettings> =>
  (settings ??= sanity.fetch(
    `*[_id == "siteSettings"][0]{
      siteName, bookCallUrl, address, heroSplineUrl, footerSplineUrl,
      "heroVideoMp4": heroVideoMp4.asset->url,
      "heroVideoWebm": heroVideoWebm.asset->url,
      ${settingsImages},
      "socialLinks": socialLinks[]{ platform, url, "icon": ${image("icon")} }
    }`,
  ));

const imageOf = (field: string) => `"image": ${image(field)}`;

export const getServices = (): Promise<Service[]> =>
  sanity.fetch(
    `*[_type == "service"] | order(order asc){ title, tags, text, splineUrl, offsetIcon, ${imageOf("image")} }`,
  );

export const getFeatures = (): Promise<Feature[]> =>
  sanity.fetch(
    `*[_type == "feature"] | order(order asc){ title, text, splineUrl, ${imageOf("image")} }`,
  );

export const getValues = (): Promise<Feature[]> =>
  sanity.fetch(
    `*[_type == "value"] | order(order asc){ title, text, splineUrl, ${imageOf("image")} }`,
  );

export const getToolCategories = (): Promise<ToolCategory[]> =>
  sanity.fetch(
    `*[_type == "toolCategory"] | order(order asc){ title, "tools": tools[]{ name, "icon": ${image("icon")} } }`,
  );

export const getMoreProjects = (slug: string): Promise<ProjectSummary[]> =>
  sanity.fetch(
    `*[_type == "project" && slug.current != $slug] | order(order asc)[0...2]{ ${summaryFields} }`,
    { slug },
  );
