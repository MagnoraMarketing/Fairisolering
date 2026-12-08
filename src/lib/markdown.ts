import { marked } from "marked";

marked.setOptions({ gfm: true, breaks: false });

/** Renderer markdown fra eget CMS/indhold. Eksterne links åbnes i nyt vindue. */
export function md(src: string): string {
  const html = marked.parse(src, { async: false }) as string;
  return html.replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');
}

export function readingTime(text: string) {
  return Math.max(1, Math.round(text.split(/\s+/).length / 200));
}

/** Udtrækker H2'er til indholdsfortegnelse */
export function headings(src: string) {
  return [...src.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
}
