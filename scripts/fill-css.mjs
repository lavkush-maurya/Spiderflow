// Migration helper. Replaces /*PORT:prefix,prefix~selector+selector*/ in the given files with the
// matching rules from the Webflow stylesheet, converted to Lumos tokens and breakpoints.
// Each rule lands in exactly one component: placeholders skip rules already placed (placed.json).
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const CSS = ".webflow-snapshot/css/site.webflow.css";
const SPLIT = ".agents/skills/lumos-import-webflow/split-css.mjs";
const PLACED = ".webflow-snapshot/placed.json";
const placed = new Set(JSON.parse(readFileSync(PLACED, "utf8") || "[]"));

const vars = {
  "--background-color--background-secondary": "var(--background)",
  "--background-color--background-primary": "var(--background-2)",
  "--background-color--background-brand": "var(--brand-500)",
  "--background-color--background-alternate": "var(--light-100)",
  "--text-color--text-brand": "var(--brand-500)",
  "--text-color--text-primary": "var(--text)",
  "--text-color--text-secondary": "var(--text-2)",
  "--text-color--text-tertiary": "var(--text-3)",
  "--base-color-neutral--black-2": "var(--background)",
  "--base-color-neutral--black-3": "var(--background)",
  "--base-color-neutral--black": "var(--dark-800)",
  "--base-color-neutral--white": "var(--light-100)",
  "--base-color-neutral--grey": "var(--text-3)",
  "--base-color-neutral--neutral": "var(--text-2)",
  "--base-color-brand--brand": "var(--brand-500)",
  "--grey-2": "var(--dark-700)",
  "--transparent": "transparent",
};
const px = (n) => `${+(n / 16).toFixed(4)}rem`;

function convert(rule) {
  let r = rule;
  r = r.replace(/var\(--\\?<unknown[^)]*\)/g, "currentcolor");
  r = r.replace(/var\((--[a-z0-9-]+)\\<deleted[^)]*\)/g, "currentcolor");
  for (const [k, v] of Object.entries(vars)) r = r.split(`var(${k})`).join(v);
  r = r.replace(
    /@media screen and \(max-width: (\d+)px\)/g,
    (_, n) => `@media (width < ${px(+n + 1)})`,
  );
  r = r.replace(
    /@media screen and \(min-width: (\d+)px\)/g,
    (_, n) => `@media (width >= ${px(+n)})`,
  );
  r = r.replace(/_component\b(?!-)/g, "_wrap");
  r = r.replace(/\.w--current/g, '[aria-current="page"]');
  return r;
}

function parse(text) {
  const items = [];
  let depth = 0,
    headStart = 0,
    bodyStart = -1;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "{") {
      if (depth === 0) bodyStart = i;
      depth++;
    } else if (text[i] === "}") {
      depth--;
      if (depth === 0) {
        items.push({
          head: text.slice(headStart, bodyStart).trim(),
          body: text.slice(bodyStart + 1, i),
        });
        headStart = i + 1;
      }
    }
  }
  return items;
}

function filterItems(items, test) {
  const out = [];
  for (const it of items) {
    if (it.head.startsWith("@media")) {
      const inner = filterItems(parse(it.body), test);
      if (inner.length) out.push({ head: it.head, rules: inner });
    } else if (test(it.head)) out.push(it);
  }
  return out;
}

const render = (items, indent = "") =>
  items
    .map((it) =>
      it.rules
        ? `${indent}${it.head} {\n${render(it.rules, indent + "  ")}\n${indent}}`
        : `${indent}${it.head} {${it.body.replace(/\s+$/, "")}\n${indent}}`,
    )
    .join("\n");

export function port(specs) {
  const blocks = [];
  for (const spec of specs) {
    const [prefix, sel] = spec.split("~");
    const raw = execFileSync("node", [SPLIT, CSS, "--prefix", prefix], {
      encoding: "utf8",
      maxBuffer: 1 << 26,
    });
    const body = raw.replace(/\/\*[\s\S]*?\*\//g, "");
    let test = () => true;
    if (sel) {
      const neg = sel.startsWith("!");
      const re = new RegExp((neg ? sel.slice(1) : sel).split("+").join("|"));
      test = (head) => (neg ? !re.test(head) : re.test(head));
    }
    for (const it of filterItems(parse(body), test)) {
      const units = it.rules
        ? it.rules.map((r) => ({ head: it.head, rules: [r] }))
        : [it];
      for (const u of units) {
        const c = convert(render([u]));
        const key = c.replace(/\s+/g, " ");
        if (placed.has(key)) continue;
        placed.add(key);
        blocks.push(c);
      }
    }
  }
  const merged = [];
  for (const b of blocks) {
    const m = b.match(/^(@media [^{]*)\{\n([\s\S]*)\n\}$/);
    const prev = merged[merged.length - 1];
    const pm = prev && prev.match(/^(@media [^{]*)\{\n([\s\S]*)\n\}$/);
    if (m && pm && m[1] === pm[1])
      merged[merged.length - 1] = `${m[1]}{\n${pm[2]}\n${m[2]}\n}`;
    else merged.push(b);
  }
  return merged
    .join("\n")
    .split("\n")
    .map((l) => (l ? "    " + l : l))
    .join("\n");
}

for (const file of process.argv.slice(2)) {
  let s = readFileSync(file, "utf8");
  s = s.replace(/\/\*PORT:([a-z0-9_,~!+-]+)\*\//g, (_, list) =>
    port(list.split(",")).trimStart(),
  );
  writeFileSync(file, s);
}
writeFileSync(PLACED, JSON.stringify([...placed]));
