// A small markdown reader for the API guide (content/public-api.md). It runs
// at build time and covers what that file uses: headings, paragraphs, lists,
// code blocks, tables and rules. The file is copied unchanged from the
// backend docs, so the page always says exactly what the backend team wrote.

export type MdNode =
  | { kind: "h1"; text: string }
  | { kind: "h2"; text: string; id: string }
  | { kind: "h3"; text: string; id: string }
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "code"; lang: string; code: string }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "hr" };

export const mdSlug = (s: string) =>
  s
    .toLowerCase()
    .replace(/`/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());

export const parseMarkdown = (src: string): MdNode[] => {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const nodes: MdNode[] = [];
  const used = new Set<string>();
  const uniqueId = (text: string) => {
    let id = mdSlug(text) || "section";
    for (let n = 2; used.has(id); n++) id = `${mdSlug(text)}-${n}`;
    used.add(id);
    return id;
  };
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i]))
        body.push(lines[i++]);
      i++; // closing fence
      nodes.push({ kind: "code", lang: fence[1], code: body.join("\n") });
      continue;
    }
    if (/^---+\s*$/.test(line)) {
      nodes.push({ kind: "hr" });
      i++;
      continue;
    }
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      const text = h[2].trim();
      if (h[1].length === 1) nodes.push({ kind: "h1", text });
      else
        nodes.push({
          kind: h[1].length === 2 ? "h2" : "h3",
          text,
          id: uniqueId(text)
        });
      i++;
      continue;
    }
    if (
      line.trim().startsWith("|") &&
      /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1] ?? "")
    ) {
      const head = cells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith("|"))
        rows.push(cells(lines[i++]));
      nodes.push({ kind: "table", head, rows });
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i]))
        items.push(lines[i++].replace(/^\s*[-*]\s+/, ""));
      nodes.push({ kind: "ul", items });
      continue;
    }
    // A paragraph runs until a blank line or the start of another block.
    const para: string[] = [line.trim()];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(```|#{1,3}\s|---+\s*$|\s*[-*]\s+|\s*\|)/.test(lines[i])
    )
      para.push(lines[i++].trim());
    nodes.push({ kind: "p", text: para.join(" ") });
  }
  return nodes;
};
