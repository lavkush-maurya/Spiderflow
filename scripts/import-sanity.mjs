// One-off: loads .webflow-snapshot/cms.json (scraped from the live site) into Sanity.
// Run: node --env-file=.env.local scripts/import-sanity.mjs
import { readFileSync } from "node:fs";

const PROJECT = "uy2hfe7w";
const DATASET = "production";
const TOKEN = process.env.SANITY_WRITE_TOKEN;
const api = `https://${PROJECT}.api.sanity.io/v2025-01-01`;
const data = JSON.parse(readFileSync(".webflow-snapshot/cms.json", "utf8"));

const assetCache = new Map();
async function upload(url) {
  if (!url) return undefined;
  if (assetCache.has(url)) return assetCache.get(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`fetch ${url} ${res.status}`);
  const type = res.headers.get("content-type") ?? "application/octet-stream";
  const filename = decodeURIComponent(url.split("/").pop());
  const up = await fetch(
    `${api}/assets/images/${DATASET}?filename=${encodeURIComponent(filename)}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": type },
      body: Buffer.from(await res.arrayBuffer()),
    },
  );
  if (!up.ok) throw new Error(`upload ${url} ${up.status} ${await up.text()}`);
  const id = (await up.json()).document._id;
  assetCache.set(url, id);
  return id;
}
const img = async (url, alt) =>
  url
    ? {
        _type: "image",
        asset: { _type: "reference", _ref: await upload(url) },
        ...(alt ? { alt } : {}),
      }
    : undefined;

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
const key = () => Math.random().toString(36).slice(2, 12);
const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

function toBlocks(html) {
  const blocks = [];
  for (const p of html.match(/<p[^>]*>[\s\S]*?<\/p>/g) ?? []) {
    const inner = p.replace(/^<p[^>]*>|<\/p>$/g, "");
    for (const part of inner.split(/(?:<br\s*\/?>\s*){2,}/)) {
      const text = decode(
        part.replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, ""),
      ).trim();
      if (!text) continue;
      blocks.push({
        _type: "block",
        _key: key(),
        style: "normal",
        markDefs: [],
        children: [{ _type: "span", _key: key(), text, marks: [] }],
      });
    }
  }
  return blocks;
}

const toolNames = {
  "682330f2c5a799712b78679d_Logos-5.avif": "Webflow",
  "688c9b1fc04b37d1914acd94_Custom Code.svg": "Custom Code",
  "688c9a8eafe103724ffe3002_api integration.svg": "API Integration",
  "682331342f010ed603f0668e_Logos-2.png": "Zapier",
  "688c9e261f3740847e4f3136_Email Icon.svg": "Email",
};

const docs = [];
const toolIdByUrl = new Map();
for (const url of new Set(
  Object.values(data.projects).flatMap((p) => p.tools),
)) {
  const name = toolNames[decodeURIComponent(url.split("/").pop())];
  const _id = `tool-${slugify(name)}`;
  toolIdByUrl.set(url, _id);
  docs.push({ _id, _type: "tool", name, logo: await img(url, name) });
}

const projectIdBySlug = {};
for (const [i, slug] of data.order.entries()) {
  const p = data.projects[slug];
  const _id = `project-${slug}`;
  projectIdBySlug[slug] = _id;
  const iso = p.launchDate
    ? new Date(p.launchDate + " UTC").toISOString().slice(0, 10)
    : undefined;
  docs.push({
    _id,
    _type: "project",
    title: p.name,
    slug: { _type: "slug", current: slug },
    order: i + 1,
    featured: i < 4,
    summary: p.summary,
    cardImage: await img(p.cardImage, p.name),
    heroImage: await img(p.heroImage, p.name),
    overviewImage: await img(p.overviewImage, p.name),
    tools: p.tools.map((u) => ({
      _type: "reference",
      _key: key(),
      _ref: toolIdByUrl.get(u),
    })),
    websiteUrl: p.websiteUrl ?? undefined,
    videoUrl: p.videoUrl ?? undefined,
    launchDate: iso,
    body: toBlocks(p.bodyHtml),
    gallery: await Promise.all(
      p.visuals.map(async (u) => ({ ...(await img(u, p.name)), _key: key() })),
    ),
    seoDescription: p.metaDescription,
  });
}

const testimonialProject = {
  "Matthias Lastowiecki": "linkbroker",
  "Daniel Kort": "linkbroker",
  "Andrew Cussens": "andrew-cussens",
  "Abhi Acharya": "cre-capital-management",
};
for (const [i, t] of data.testimonials.entries()) {
  const ps = testimonialProject[t.name];
  docs.push({
    _id: `testimonial-${slugify(t.name)}`,
    _type: "testimonial",
    name: t.name,
    quote: t.quote,
    image: await img(t.image, t.name),
    role: t.lines[0],
    industry: t.lines[1],
    order: i + 1,
    ...(ps
      ? { project: { _type: "reference", _ref: projectIdBySlug[ps] } }
      : {}),
  });
}
for (const [i, m] of data.team.entries()) {
  docs.push({
    _id: `team-${slugify(m.name)}`,
    _type: "teamMember",
    name: m.name,
    role: m.role,
    image: await img(m.image, m.name),
    order: i + 1,
  });
}

const res = await fetch(`${api}/data/mutate/${DATASET}`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${TOKEN}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    mutations: docs.map((d) => ({ createOrReplace: d })),
  }),
});
console.log(res.status, (await res.text()).slice(0, 300));
console.log(`${docs.length} documents, ${assetCache.size} assets`);
