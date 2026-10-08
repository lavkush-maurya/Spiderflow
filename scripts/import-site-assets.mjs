// ALREADY RUN. The source images this read (src/assets/images, public/video) were deleted once uploaded;
// the assets now live only in Sanity. Kept as a record of how the siteSettings, service, feature, value and toolCategory documents were seeded.
// One-off: uploads the site's static assets to Sanity and creates the settings, service,
// feature, value and tool-category documents. Run: node --env-file=.env.local scripts/import-site-assets.mjs
import { readFileSync } from "node:fs";
import { extname } from "node:path";

const PROJECT = "uy2hfe7w";
const DATASET = "production";
const TOKEN = process.env.SANITY_WRITE_TOKEN;
const api = `https://${PROJECT}.api.sanity.io/v2025-01-01`;
const IMG = "src/assets/images/";
const types = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

const cache = new Map();
async function upload(path, kind = "images") {
  if (cache.has(path)) return cache.get(path);
  const res = await fetch(
    `${api}/assets/${kind}/${DATASET}?filename=${encodeURIComponent(path.split("/").pop())}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": types[extname(path)],
      },
      body: readFileSync(path),
    },
  );
  if (!res.ok) throw new Error(`${path} ${res.status} ${await res.text()}`);
  const id = (await res.json()).document._id;
  cache.set(path, id);
  return id;
}
const ref = (id, type) => ({
  _type: type,
  asset: { _type: "reference", _ref: id },
});
const image = async (file) =>
  ref(await upload(file.includes("/") ? file : IMG + file), "image");
const video = async (file) => ref(await upload(file, "files"), "file");
const key = () => Math.random().toString(36).slice(2, 12);

const docs = [];
const splines = "https://prod.spline.design/";

docs.push({
  _id: "siteSettings",
  _type: "siteSettings",
  siteName: "Spiderflow",
  bookCallUrl: "https://cal.com/tejus/30min",
  logo: await image("spiderflow-logo.svg"),
  logoIcon: await image("logo-icon.svg"),
  favicon: await image("public/favicon.png"),
  webclip: await image("webclip.avif"),
  spiderWeb: await image("spiderweb.avif"),
  smoke: await image("smoke.svg"),
  heroPoster: await image("public/video/spider-loop-poster.jpg"),
  heroVideoMp4: await video("public/video/spider-loop.mp4"),
  heroVideoWebm: await video("public/video/spider-loop.webm"),
  heroSplineUrl: `${splines}y9vVFA8lcWrboYRo/scene.splinecode`,
  whoImage: await image("image-20.avif"),
  workHeroImage: await image("work-hero-2.webp"),
  footerBackground: await image("footer-bg.avif"),
  footerSplineUrl: `${splines}N5cHplK-0kDoWwdV/scene.splinecode`,
  address: "Silk Board Junction,\nBengaluru, Karnataka,\nIndia - 560068",
  socialLinks: [
    {
      _key: key(),
      _type: "socialLink",
      platform: "X",
      url: "https://x.com/spiderflow_",
      icon: await image("/tmp/x-social-brand.svg"),
    },
    {
      _key: key(),
      _type: "socialLink",
      platform: "LinkedIn",
      url: "https://www.linkedin.com/company/spiderflow",
      icon: await image("li-icon.svg"),
    },
  ],
});

const services = [
  [
    "Web Design",
    ["UI/UX", "Brand Refresh"],
    "t0iFju7ElA-WzyVd",
    "monitor-icon-copy-1-1920x992.avif",
    "Elegant, conversion-focused designs in Figma—tailored to your brand, audience, and goals. Every layout is built for clarity, usability, and impact, setting the foundation for a high-performing Webflow site.",
  ],
  [
    "Webflow Development",
    ["Figma > Webflow", "Platform migrations"],
    "KtcrGyBuUDMs0kp8",
    "spider-cube-icon-copy-1-1920x992.avif",
    "We bring your designs to life in Webflow with clean, scalable, and responsive builds. From seamless animations to CMS integration, we ensure every detail functions flawlessly—optimized for performance, SEO, and ease of content management.",
  ],
  [
    "Low Code SaaS",
    ["Full Stack Apps", "Wized", "Xano"],
    "Mro5zvBrqSJ1ZBsj",
    "rocket-icon-copy-1-1920x992-1.avif",
    "Powerful, scalable SaaS products using low-code tools—faster and leaner. From MVPs to full platforms, we combine design, logic, and integrations to launch robust solutions without the overhead of traditional development.",
  ],
  [
    "Webflow Consultation",
    ["Not Sure?", "Webflow’s Limitations"],
    "i4aqOrR-ceNyl7Dg",
    "frame-2927.avif",
    "Get expert guidance to optimize, scale, or troubleshoot your Webflow site. Whether you’re refining design, improving performance, or structuring CMS, we help you unlock the platform’s full potential—efficiently and strategically.",
    true,
  ],
  [
    "Webflow Maintenance",
    ["Regular Updates", "New Pages"],
    "ghXfZ9CTmaGqtMMR",
    "wrench-icon-copy-1-1920x992.avif",
    "We provide ongoing support to keep your Webflow site running smoothly—updates, bug fixes, content changes, and performance checks. Stay focused on your business while we handle the technical upkeep with speed and precision.",
  ],
  [
    "Shopify Development",
    ["Headless store", "Webflow Front-End"],
    "rBe5OnwJ2eT6expX",
    "cart-icon-copy-1-1920x992.avif",
    "Get the visual power of Webflow to update your site, while your inventory lives on Shopify and is synced automatically with webflow. This approach combines the best of both worlds, freeing you from the clutches of Shopifys liquid development.",
  ],
];
for (const [
  i,
  [title, tags, spline, img, text, offsetIcon],
] of services.entries())
  docs.push({
    _id: `service-${i + 1}`,
    _type: "service",
    title,
    order: i + 1,
    tags,
    text,
    image: await image(img),
    splineUrl: `${splines}${spline}/scene.splinecode`,
    offsetIcon: Boolean(offsetIcon),
  });

const features = [
  [
    "Technically strong",
    "We can handle complex builds, integrate any API and even build SaaS solutions with Webflow.",
    "KnG5EtLyPod9VHHq",
    "cog-icon-copy-1-1920x992.avif",
  ],
  [
    "Structured to scale",
    "Clean naming and Component based design system make life easy for marketing teams",
    "FvwNVW1E-3TrJ2I0",
    "mountain-icon-copy-1-1920x992.avif",
  ],
  [
    "Lifetime support",
    "Bug fixes, tweaks, and updates whenever you need them.",
    "fm8p4o3weitJdpcl",
    "headphones-icon-copy-1-1920x992.avif",
  ],
];
for (const [i, [title, text, spline, img]] of features.entries())
  docs.push({
    _id: `feature-${i + 1}`,
    _type: "feature",
    title,
    order: i + 1,
    text,
    image: await image(img),
    splineUrl: `${splines}${spline}/scene.splinecode`,
  });

const values = [
  [
    "No people pleasing",
    "We ask hard questions, give honest feedback, and treat every project like a shared goal.",
    "j85O1y0uyKy4dH4a",
    "stopwatch-icon-copy-1-1920x992.avif",
  ],
  [
    "Own the outcome",
    "If it ships from Spiderflow, it meets our standards of work, deadlines and business outcomes for you.",
    "gdbtIka0a6de1Ehc",
    "trophy-icon-copy-1-1920x992.avif",
  ],
  [
    "Stay curious",
    "The web never stops evolving and neither does our itch to know more.",
    "4xHsg7dD7WIum-Mn",
    "magnifier-icon-copy-1-1920x992.avif",
  ],
];
for (const [i, [title, text, spline, img]] of values.entries())
  docs.push({
    _id: `value-${i + 1}`,
    _type: "value",
    title,
    order: i + 1,
    text,
    image: await image(img),
    splineUrl: `${splines}${spline}/scene.splinecode`,
  });

const categories = [
  [
    "Primary",
    [
      ["Figma", "logos-7.avif"],
      ["Webflow", "logos-6.avif"],
      ["HTML / CSS / JS", "logos-5.avif"],
    ],
  ],
  [
    "Connectors",
    [
      ["Zapier", "logos-4.png"],
      ["Make", "logos-3.avif"],
    ],
  ],
  [
    "Functionality",
    [
      ["Memberstack", "logos-2.avif"],
      ["Wized", "frame-2887.avif"],
    ],
  ],
  [
    "Database",
    [
      ["Xano", "xano-icon.avif"],
      ["Supabase", "image-44.avif"],
      ["Firebase", "logos.avif"],
    ],
  ],
];
for (const [i, [title, tools]] of categories.entries())
  docs.push({
    _id: `toolCategory-${i + 1}`,
    _type: "toolCategory",
    title,
    order: i + 1,
    tools: await Promise.all(
      tools.map(async ([name, file]) => ({
        _key: key(),
        _type: "toolItem",
        name,
        icon: await image(file),
      })),
    ),
  });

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
console.log(res.status, (await res.text()).slice(0, 120));
console.log(`${docs.length} documents, ${cache.size} assets`);
