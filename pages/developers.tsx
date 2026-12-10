import React from "react";
import fs from "node:fs";
import path from "node:path";
import type { GetStaticProps } from "next";
import Seo from "@/components/Seo/Seo";
import SiteShell from "@/components/marketing/SiteShell";
import { breadcrumbSchema } from "@/lib/seo";
import { MdNode, parseMarkdown } from "@/lib/markdown";

// The Whatching API guide for developers at client businesses. The text is
// content/public-api.md, copied unchanged from the backend's
// docs/PUBLIC_API.md: to update the page, copy the new file over it.

type Props = { nodes: MdNode[] };

export const getStaticProps: GetStaticProps<Props> = async () => {
  const src = fs.readFileSync(
    path.join(process.cwd(), "content", "public-api.md"),
    "utf8"
  );
  return { props: { nodes: parseMarkdown(src) } };
};

// `code`, **bold** and *italic* inside a line of text.
const Inline = ({ text }: { text: string }) => (
  <>
    {text.split(/(`[^`]+`)/g).map((part, i) => {
      if (/^`[^`]+`$/.test(part))
        return (
          <code
            key={i}
            className="font-mono text-[0.88em] px-1.5 py-0.5 rounded-md break-words"
            style={{
              background: "var(--surface-hover)",
              color: "var(--text-primary)"
            }}
          >
            {part.slice(1, -1)}
          </code>
        );
      return part.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((bit, j) => {
        if (/^\*\*[^*]+\*\*$/.test(bit))
          return <strong key={`${i}-${j}`}>{bit.slice(2, -2)}</strong>;
        if (/^\*[^*]+\*$/.test(bit))
          return <em key={`${i}-${j}`}>{bit.slice(1, -1)}</em>;
        return <React.Fragment key={`${i}-${j}`}>{bit}</React.Fragment>;
      });
    })}
  </>
);

const CodeBlock = ({ code, lang }: { code: string; lang: string }) => (
  <pre
    className="not-prose my-5 rounded-xl p-4 sm:p-5 overflow-x-auto text-[13px] leading-relaxed"
    style={{ background: "var(--graphite, #0b1210)", color: "#e3ece6" }}
    aria-label={lang ? `${lang.toUpperCase()} example` : "Example"}
  >
    <code className="font-mono whitespace-pre">{code}</code>
  </pre>
);

const DevelopersPage = ({ nodes }: Props) => {
  const title = nodes.find((n) => n.kind === "h1");
  const intro = nodes.find((n) => n.kind === "p");
  const sections = nodes.filter(
    (n): n is Extract<MdNode, { kind: "h2" }> => n.kind === "h2"
  );
  const description =
    intro && intro.kind === "p"
      ? intro.text.replace(/[`*]/g, "")
      : "The Whatching API for developers.";

  const contents = (
    <ol className="space-y-2 text-sm">
      {sections.map((s) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            className="block leading-snug hover:underline"
            style={{ color: "var(--text-secondary)" }}
          >
            {s.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <Seo
        title="Whatching API for developers | Whatching"
        description={description}
        path="/developers"
        jsonLd={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Developers", path: "/developers" }
          ])
        ]}
      />
      <SiteShell>
        <section className="pt-32 pb-20 max-sm:pt-28">
          <div className="container-wide grid xl:grid-cols-[240px_minmax(0,760px)] gap-12 xl:gap-16 justify-center">
            <div className="xl:order-2 min-w-0">
              <p
                className="text-sm font-semibold mb-3"
                style={{ color: "var(--primary-dark)" }}
              >
                Developers
              </p>
              {title && title.kind === "h1" && (
                <h1 className="heading-2 mb-6">
                  <Inline text={title.text} />
                </h1>
              )}

              <details
                className="xl:hidden mb-8 rounded-2xl px-5 py-4"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border-light)"
                }}
              >
                <summary
                  className="cursor-pointer font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Contents
                </summary>
                <div className="mt-4">{contents}</div>
              </details>

              <div className="article !text-[1.02rem]">
                {nodes.map((n, i) => {
                  switch (n.kind) {
                    case "h1":
                      return null;
                    case "h2":
                      return (
                        <h2 key={i} id={n.id} className="scroll-mt-28">
                          <Inline text={n.text} />
                        </h2>
                      );
                    case "h3":
                      return (
                        <h3 key={i} id={n.id} className="scroll-mt-28">
                          <Inline text={n.text} />
                        </h3>
                      );
                    case "p":
                      return (
                        <p key={i}>
                          <Inline text={n.text} />
                        </p>
                      );
                    case "ul":
                      return (
                        <ul key={i}>
                          {n.items.map((item, j) => (
                            <li key={j}>
                              <Inline text={item} />
                            </li>
                          ))}
                        </ul>
                      );
                    case "code":
                      return <CodeBlock key={i} code={n.code} lang={n.lang} />;
                    case "hr":
                      return (
                        <hr
                          key={i}
                          className="my-10"
                          style={{ borderColor: "var(--border-light)" }}
                        />
                      );
                    case "table":
                      return (
                        <div key={i} className="not-prose my-6 overflow-x-auto">
                          <table className="w-full text-[15px] border-collapse">
                            <thead>
                              <tr>
                                {n.head.map((h, j) => (
                                  <th
                                    key={j}
                                    scope="col"
                                    className="text-left font-semibold py-2.5 pr-4"
                                    style={{ color: "var(--text-primary)" }}
                                  >
                                    <Inline text={h} />
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {n.rows.map((row, r) => (
                                <tr
                                  key={r}
                                  style={{
                                    borderTop: "1px solid var(--border-light)"
                                  }}
                                >
                                  {row.map((c, j) => (
                                    <td
                                      key={j}
                                      className={`py-2.5 pr-4 align-top ${j === 0 ? "font-mono whitespace-nowrap" : ""}`}
                                      style={{ color: "var(--text-body)" }}
                                    >
                                      <Inline text={c} />
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                  }
                })}
              </div>
            </div>

            <nav aria-label="Contents" className="hidden xl:block xl:order-1">
              <div className="sticky top-28 max-h-[calc(100vh-140px)] overflow-y-auto pr-2">
                <p
                  className="text-sm font-semibold mb-3"
                  style={{ color: "var(--text-primary)" }}
                >
                  Contents
                </p>
                {contents}
              </div>
            </nav>
          </div>
        </section>
      </SiteShell>
    </>
  );
};

export default DevelopersPage;
