const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

interface Span {
  text?: string;
  marks?: string[];
}

interface Block {
  _type: string;
  style?: string;
  children?: Span[];
}

/** Plain paragraphs, headings and line breaks: everything the project descriptions use. */
export function portableTextToHtml(blocks: unknown[] = []): string {
  return (blocks as Block[])
    .filter((block) => block._type === "block")
    .map((block) => {
      const inner = (block.children ?? [])
        .map((span) => {
          let html = escape(span.text ?? "").replace(/\n/g, "<br />");
          if (span.marks?.includes("strong")) html = `<strong>${html}</strong>`;
          if (span.marks?.includes("em")) html = `<em>${html}</em>`;
          return html;
        })
        .join("");
      const tag =
        block.style && /^h[1-6]$/.test(block.style) ? block.style : "p";
      return `<${tag}>${inner}</${tag}>`;
    })
    .join("");
}

export const formatLaunchDate = (
  iso?: string,
  locale = "en-US",
): string | undefined =>
  iso
    ? new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, {
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      })
    : undefined;
