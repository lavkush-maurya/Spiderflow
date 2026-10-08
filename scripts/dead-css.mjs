// Reports class selectors in component styles that no markup in src/ uses.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const files = [];
const walk = (d) =>
  readdirSync(d).forEach((f) => {
    const p = join(d, f);
    statSync(p).isDirectory()
      ? walk(p)
      : /\.(astro|ts|css)$/.test(f) && files.push(p);
  });
walk("src");
const markup = files
  .filter((f) => f.endsWith(".astro") || f.endsWith(".ts"))
  .map((f) => readFileSync(f, "utf8").replace(/<style[\s\S]*?<\/style>/g, ""))
  .join("\n");
const dead = new Map();
for (const f of files.filter((f) => f.endsWith(".astro"))) {
  const css = [
    ...readFileSync(f, "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g),
  ]
    .map((m) => m[1])
    .join("\n");
  for (const m of css.matchAll(/\.([a-z][a-z0-9_-]*)/gi)) {
    const c = m[1];
    if (
      !/_/.test(c) &&
      !/^(is-|hide|heading|text-|spline|icon|width|container|field|form|button|section|padding|margin|flex|gap|display|image|line)/.test(
        c,
      )
    )
      continue;
    if (/^\d/.test(c)) continue;
    const re = new RegExp(
      `[\\s"'\`.]${c.replace(/[-]/g, "\\-")}(?=[\\s"'\`.\\]\\}:])`,
    );
    if (!re.test(markup)) {
      const k = f + " :: " + c;
      dead.set(k, (dead.get(k) || 0) + 1);
    }
  }
}
for (const [k] of dead) console.log(k);
console.log(dead.size, "classes in CSS with no markup");
