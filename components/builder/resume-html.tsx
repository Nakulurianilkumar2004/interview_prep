"use client";

import { useEffect, useRef, useState } from "react";
import { PAGE, metrics } from "@/lib/builder/layout";
import { getTemplate, normalizeDesign, tint, type ResumeTemplate } from "@/lib/builder/templates";
import { SECTION_LABELS, type ResumeData, type ResumeDesign, type SectionKey } from "@/lib/builder/types";

// On-screen twin of components/builder/resume-pdf.tsx. It uses the same fonts,
// sizes and spacing (see lib/builder/layout.ts), scaled to the width of its
// container, so choosing a template shows the real result instantly. The PDF
// is still the file that gets downloaded.
const u = (n: number) => `calc(${n} * var(--u))`;

const href = (v: string) => (/^(https?:|mailto:)/i.test(v) ? v : v.includes("@") && !v.includes("/") ? `mailto:${v}` : `https://${v}`);

type Props = {
  data: ResumeData;
  templateId: string;
  design?: ResumeDesign | null;
  /** Report how many A4 pages the content runs to. */
  onPages?: (n: number) => void;
  /** Draw a dashed line where each page ends. */
  pageGuides?: boolean;
  className?: string;
};

type M = ReturnType<typeof metrics>;
type Ctx = { tpl: ResumeTemplate; m: M };

const bold: React.CSSProperties = { fontWeight: 700 };
const italic: React.CSSProperties = { fontStyle: "italic" };
const row: React.CSSProperties = { display: "flex", justifyContent: "space-between", gap: u(8) };
const left: React.CSSProperties = { flex: 1, minWidth: 0 };
const muted: React.CSSProperties = { color: "#4b5563", whiteSpace: "nowrap" };

function Bullets({ items, m }: { items: string[]; m: M }) {
  return (
    <>
      {items.filter((b) => b.trim()).map((b, i) => (
        <div key={i} style={{ display: "flex", marginTop: u(1.5), paddingLeft: u(6) }}>
          <span style={{ width: u(9), flexShrink: 0 }}>{m.bullet}</span>
          <span style={{ flex: 1, minWidth: 0 }}>{b}</span>
        </div>
      ))}
    </>
  );
}

/** Dates column + body for the "dates-left" layout. */
function Cols({ label, m, children, skill = false }: { label?: string; m: M; children: React.ReactNode; skill?: boolean }) {
  return (
    <div style={{ display: "flex" }}>
      <div style={{ width: u(m.col), marginRight: u(8), flexShrink: 0, textAlign: skill ? "left" : "right", ...(skill ? bold : { color: "#4b5563" }) }}>{label ?? ""}</div>
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  );
}

function Heading({ title, ctx }: { title: string; ctx: Ctx }) {
  const { tpl, m } = ctx;
  const { base, sp, accent, font } = m;
  const common: React.CSSProperties = { fontFamily: font.css, fontWeight: 700, marginTop: u(sp.section), lineHeight: sp.line };
  const caps: React.CSSProperties = { textTransform: "uppercase", letterSpacing: u(0.6), fontSize: u(base + 0.7) };
  switch (tpl.headingStyle) {
    case "caps-rule":
      return <div style={{ ...common, ...caps, color: "#111827", paddingBottom: u(1.5), borderBottom: `${u(0.8)} solid #111827` }}>{title}</div>;
    case "rule":
      return <div style={{ ...common, fontSize: u(base + 2), letterSpacing: u(0.2), color: accent, paddingBottom: u(2), borderBottom: `${u(1)} solid ${accent}` }}>{title}</div>;
    case "accent-bar":
      return <div style={{ ...common, ...caps, color: "#111827", paddingLeft: u(6), borderLeft: `${u(3)} solid ${accent}` }}>{title}</div>;
    case "tint":
      return <div style={{ ...common, ...caps, color: accent, background: tint(accent, 0.9), padding: `${u(2.5)} ${u(5)}` }}>{title}</div>;
    case "band":
      return <div style={{ ...common, ...caps, color: "#fff", background: accent, padding: `${u(2.5)} ${u(5)}` }}>{title}</div>;
    case "inline-rule":
      return (
        <div style={{ ...common, display: "flex", alignItems: "center", fontSize: u(base + 2), color: accent }}>
          <span>{title}</span>
          <span style={{ flex: 1, height: u(0.8), marginLeft: u(8), background: tint(accent, 0.55) }} />
        </div>
      );
    case "split-color":
      return (
        <div style={{ ...common, ...caps, letterSpacing: u(0.8), fontSize: u(base + 1), paddingBottom: u(1.5), borderBottom: `${u(0.8)} solid #d1d5db` }}>
          <span style={{ color: accent }}>{title.slice(0, 3)}</span>
          <span style={{ color: "#111827" }}>{title.slice(3)}</span>
        </div>
      );
    case "centered-lines":
      return (
        <div style={{ ...common, ...caps, letterSpacing: u(1.2), display: "flex", alignItems: "center", color: "#111827" }}>
          <span style={{ flex: 1, height: u(0.8), background: "#111827" }} />
          <span style={{ margin: `0 ${u(9)}` }}>{title}</span>
          <span style={{ flex: 1, height: u(0.8), background: "#111827" }} />
        </div>
      );
    case "smallcaps-rule":
      return (
        <div style={{ ...common, fontWeight: 400, color: "#111827", letterSpacing: u(0.5), paddingBottom: u(1), borderBottom: `${u(0.8)} solid #111827` }}>
          {title.split(" ").map((w, i) => (
            <span key={i}>
              {i > 0 ? " " : ""}
              <span style={{ fontSize: u(base + 2.6) }}>{w.slice(0, 1).toUpperCase()}</span>
              <span style={{ fontSize: u(base + 0.9) }}>{w.slice(1).toUpperCase()}</span>
            </span>
          ))}
        </div>
      );
    default: // plain
      return <div style={{ ...common, ...caps, color: accent }}>{title}</div>;
  }
}

function Section({ title, ctx, children }: { title: string; ctx: Ctx; children: React.ReactNode }) {
  const { tpl, m } = ctx;
  if (tpl.sideLabel) {
    return (
      <div style={{ display: "flex", marginTop: u(m.sp.section), paddingTop: u(5), borderTop: `${u(0.6)} solid #d1d5db` }}>
        <div style={{ width: u(92), flexShrink: 0, fontWeight: 700, fontSize: u(m.base - 0.4), letterSpacing: u(0.7), textTransform: "uppercase", color: m.accent }}>{title}</div>
        <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
      </div>
    );
  }
  return (
    <div>
      <Heading title={title} ctx={ctx} />
      {children}
    </div>
  );
}

export function ResumeHtml({ data, templateId, design, onPages, pageGuides = false, className }: Props) {
  const tpl = getTemplate(templateId);
  const d = normalizeDesign(design, tpl.id);
  const m = metrics(tpl, d);
  const { font: f, base, sp, accent, band, nameColor } = m;
  const ctx: Ctx = { tpl, m };
  const c = data.contact;
  const pageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    const el = pageRef.current;
    const content = contentRef.current;
    if (!el || !content) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (!w) return;
      const scale = w / PAGE.width;
      const used = content.offsetHeight + 2 * sp.padV * scale;
      const n = Math.max(1, Math.ceil(used / (PAGE.height * scale) - 0.01));
      setPages(n);
      onPages?.(n);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(content);
    return () => ro.disconnect();
  });

  const item: React.CSSProperties = { marginTop: u(sp.item) };
  const lefty = m.entry === "dates-left";
  const indent = lefty ? u(m.col + 8) : 0;

  const sections: Record<SectionKey, React.ReactNode> = {
    summary: data.summary.trim() ? (
      <Section key="summary" title={SECTION_LABELS.summary} ctx={ctx}>
        <div style={{ ...item, marginLeft: indent }}>{data.summary}</div>
      </Section>
    ) : null,

    education: data.education.some((e) => e.school.trim()) ? (
      <Section key="education" title={SECTION_LABELS.education} ctx={ctx}>
        {data.education.filter((e) => e.school.trim()).map((e, i) => (
          <div key={i} style={item}>
            {lefty ? (
              <Cols label={e.period} m={m}>
                <div style={bold}>{e.school}</div>
                <div style={italic}>{e.degree}{e.score.trim() ? <span style={{ ...muted, fontStyle: "normal" }}> — {e.score}</span> : null}</div>
              </Cols>
            ) : m.entry === "marked" ? (
              <>
                <div style={row}><span style={{ ...left, ...bold }}>•{e.degree || e.school}</span><span style={{ ...italic, whiteSpace: "nowrap" }}>{e.period}</span></div>
                <div style={{ ...row, fontSize: u(m.base - 0.6) }}><span style={{ ...left, ...italic }}>{e.degree ? e.school : ""}</span><span style={muted}>{e.score}</span></div>
              </>
            ) : m.entry === "inline" ? (
              <>
                <div style={row}><span style={{ ...left, ...bold }}>{e.school}</span><span style={muted}>{e.period}</span></div>
                <div style={italic}>{e.degree}{e.score.trim() ? <span style={{ ...muted, fontStyle: "normal" }}> — {e.score}</span> : null}</div>
              </>
            ) : (
              <>
                <div style={row}><span style={{ ...left, ...bold }}>{e.school}</span><span style={muted}>{e.period}</span></div>
                <div style={row}><span style={{ ...left, ...italic }}>{e.degree}</span><span style={muted}>{e.score}</span></div>
              </>
            )}
          </div>
        ))}
      </Section>
    ) : null,

    skills: data.skills.some((x) => x.items.trim()) ? (
      <Section key="skills" title={SECTION_LABELS.skills} ctx={ctx}>
        {m.skills === "inline" ? (
          <div style={item}>
            {data.skills.filter((x) => x.items.trim()).map((x, i) => (
              <span key={i}>
                {i > 0 ? <span style={{ whiteSpace: "pre" }}>{"   |   "}</span> : null}
                {x.label.trim() ? <span style={bold}>{x.label}: </span> : null}
                {x.items}
              </span>
            ))}
          </div>
        ) : (
          data.skills.filter((x) => x.items.trim()).map((x, i) =>
            m.skills === "grid" ? (
              <div key={i} style={{ ...item, display: "flex" }}>
                <div style={{ ...bold, width: u(m.col), marginRight: u(8), flexShrink: 0 }}>{x.label}</div>
                <div style={{ flex: 1, minWidth: 0 }}>{x.items}</div>
              </div>
            ) : (
              <div key={i} style={item}>
                {x.label.trim() ? <span style={bold}>{x.label}: </span> : null}
                {x.items}
              </div>
            ),
          )
        )}
      </Section>
    ) : null,

    projects: data.projects.some((p) => p.name.trim()) ? (
      <Section key="projects" title={SECTION_LABELS.projects} ctx={ctx}>
        {data.projects.filter((p) => p.name.trim()).map((p, i) => {
          const marked = m.entry === "marked";
          const body = (
            <>
              <div style={row}>
                <span style={left}><span style={bold}>{marked ? "•" : ""}{p.name}</span>{!marked && p.tech.trim() ? <span style={italic}> | {p.tech}</span> : null}</span>
                {p.link.trim() ? <a href={href(p.link)} target="_blank" rel="noreferrer" style={{ color: accent, textDecoration: "none", whiteSpace: "nowrap" }}>{p.link}</a> : null}
              </div>
              {marked && p.tech.trim() ? <div style={{ ...italic, fontSize: u(m.base - 0.6) }}>{p.tech}</div> : null}
              <Bullets items={p.bullets} m={m} />
            </>
          );
          return <div key={i} style={item}>{lefty ? <Cols m={m}>{body}</Cols> : body}</div>;
        })}
      </Section>
    ) : null,

    experience: data.experience.some((e) => e.company.trim()) ? (
      <Section key="experience" title={SECTION_LABELS.experience} ctx={ctx}>
        {data.experience.filter((e) => e.company.trim()).map((e, i) => (
          <div key={i} style={item}>
            {lefty ? (
              <Cols label={e.period} m={m}>
                <div style={bold}>{e.company}</div>
                <div style={italic}>{e.role}</div>
                <Bullets items={e.bullets} m={m} />
              </Cols>
            ) : m.entry === "marked" ? (
              <>
                <div style={row}><span style={{ ...left, ...bold }}>•{e.role.trim() || e.company}</span><span style={{ ...italic, whiteSpace: "nowrap" }}>{e.period}</span></div>
                {e.role.trim() ? <div style={{ ...italic, fontSize: u(m.base - 0.6) }}>{e.company}</div> : null}
                <Bullets items={e.bullets} m={m} />
              </>
            ) : m.entry === "inline" ? (
              <>
                <div style={row}>
                  <span style={left}><span style={bold}>{e.company}</span>{e.role.trim() ? <span style={italic}>, {e.role}</span> : null}</span>
                  <span style={muted}>{e.period}</span>
                </div>
                <Bullets items={e.bullets} m={m} />
              </>
            ) : (
              <>
                <div style={row}><span style={{ ...left, ...bold }}>{e.company}</span><span style={muted}>{e.period}</span></div>
                <div style={italic}>{e.role}</div>
                <Bullets items={e.bullets} m={m} />
              </>
            )}
          </div>
        ))}
      </Section>
    ) : null,

    certifications: data.certifications.some((x) => x.trim()) ? (
      <Section key="certifications" title={SECTION_LABELS.certifications} ctx={ctx}>
        <div style={{ marginLeft: indent }}><Bullets items={data.certifications} m={m} /></div>
      </Section>
    ) : null,
  };

  const contact = [c.email, c.phone, c.location, c.linkedin, c.github].filter((p) => p.trim());
  const center = tpl.nameAlign === "center";
  const nameText = tpl.nameCaps ? (c.name || "Your Name").toUpperCase() : c.name || "Your Name";
  const words = nameText.split(" ");
  const nameNode = tpl.nameTwoTone ? (
    <>
      <span style={{ color: accent }}>{words[0]}</span>
      {words.length > 1 ? <span style={{ color: "#111827" }}> {words.slice(1).join(" ")}</span> : null}
    </>
  ) : (
    nameText
  );
  const nameStyle: React.CSSProperties = { fontSize: u(base * m.nameScale), lineHeight: 1.2, marginBottom: u(3), fontWeight: 700, color: nameColor, letterSpacing: tpl.nameSpaced ? u(2.2) : undefined };
  const contactStyle: React.CSSProperties = { fontSize: u(base - 0.6), color: band ? "#e5e7eb" : "#374151" };

  return (
    <div className={className} style={{ containerType: "inline-size" }}>
      <div
        ref={pageRef}
        style={{
          ["--u" as string]: "calc(100cqw / 595)",
          position: "relative",
          width: "100%",
          minHeight: u(PAGE.height * pages),
          background: "#fff",
          color: "#111827",
          fontFamily: f.css,
          fontSize: u(base),
          lineHeight: sp.line,
          padding: `${u(sp.padV)} ${u(sp.padH)}`,
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        <div ref={contentRef}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: center ? "center" : "flex-start",
              textAlign: center ? "center" : "left",
              ...(band ? { background: accent, margin: `${u(-sp.padV)} ${u(-sp.padH)} ${u(2)}`, padding: `${u(18)} ${u(sp.padH)}` } : {}),
              ...(tpl.headerRule ? { borderBottom: `${u(2)} solid ${accent}`, paddingBottom: u(6) } : {}),
            }}
          >
            {tpl.split ? (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%", gap: u(8) }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={nameStyle}>{nameNode}</div>
                  {tpl.splitSub
                    ? [data.education[0]?.degree, data.education[0]?.school].filter((x) => x?.trim()).map((x, i) => (
                        <div key={i} style={{ fontSize: u(base - 0.4) }}>{x}</div>
                      ))
                    : null}
                </div>
                <div style={{ textAlign: "right", ...contactStyle }}>
                  {contact.map((p, i) => (
                    <div key={i} style={{ marginTop: u(1) }}>{p}</div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div style={nameStyle}>{nameNode}</div>
                {contact.length > 0 && (
                  <div style={{ marginTop: u(3), ...contactStyle }}>
                    {contact.map((p, i) => (
                      <span key={i}>{i > 0 ? <span style={{ whiteSpace: "pre" }}>{"  |  "}</span> : null}{p}</span>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
          {d.order.filter((k) => !d.hidden.includes(k)).map((k) => sections[k])}
        </div>

        {pageGuides &&
          Array.from({ length: pages - 1 }).map((_, i) => (
            <div key={i} aria-hidden style={{ position: "absolute", left: 0, right: 0, top: u(PAGE.height * (i + 1)), borderTop: "2px dashed #ef4444" }}>
              <span style={{ position: "absolute", right: u(6), top: u(2), fontSize: u(8), color: "#ef4444", background: "#fff", padding: `0 ${u(3)}` }}>page {i + 2} starts here</span>
            </div>
          ))}
      </div>
    </div>
  );
}
