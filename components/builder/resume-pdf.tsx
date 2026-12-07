import { Document, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { metrics } from "@/lib/builder/layout";
import { getTemplate, normalizeDesign, tint, type ResumeTemplate } from "@/lib/builder/templates";
import { SECTION_LABELS, type ResumeData, type ResumeDesign, type SectionKey } from "@/lib/builder/types";

function makeStyles(tpl: ResumeTemplate, d: ResumeDesign) {
  const m = metrics(tpl, d);
  const { font: f, base, sp, accent, band, nameColor } = m;
  const gap = 8;

  const headingBase = {
    fontFamily: f.bold,
    fontSize: base + 0.7,
    marginTop: sp.section,
    letterSpacing: 0.6,
    textTransform: "uppercase" as const,
  };
  const heading =
    tpl.headingStyle === "caps-rule"
      ? { ...headingBase, color: "#111827", paddingBottom: 1.5, borderBottomWidth: 0.8, borderBottomColor: "#111827" }
      : tpl.headingStyle === "rule"
        ? { ...headingBase, textTransform: "none" as const, letterSpacing: 0.2, fontSize: base + 2, color: accent, paddingBottom: 2, borderBottomWidth: 1, borderBottomColor: accent }
        : tpl.headingStyle === "accent-bar"
          ? { ...headingBase, color: "#111827", paddingLeft: 6, borderLeftWidth: 3, borderLeftColor: accent }
          : tpl.headingStyle === "tint"
            ? { ...headingBase, color: accent, backgroundColor: tint(accent, 0.9), paddingVertical: 2.5, paddingHorizontal: 5 }
            : tpl.headingStyle === "band"
              ? { ...headingBase, color: "#ffffff", backgroundColor: accent, paddingVertical: 2.5, paddingHorizontal: 5 }
              : { ...headingBase, color: accent }; // plain

  return {
    m,
    s: StyleSheet.create({
      page: { paddingVertical: sp.padV, paddingHorizontal: sp.padH, fontSize: base, fontFamily: f.regular, color: "#111827", lineHeight: sp.line },
      header: {
        alignItems: tpl.nameAlign === "center" ? "center" : "flex-start",
        ...(band ? { backgroundColor: accent, marginTop: -sp.padV, marginHorizontal: -sp.padH, paddingVertical: 18, paddingHorizontal: sp.padH, marginBottom: 2 } : {}),
        ...(tpl.headerRule ? { borderBottomWidth: 2, borderBottomColor: accent, paddingBottom: 6 } : {}),
      },
      splitRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", width: "100%" },
      name: { fontSize: base * m.nameScale, lineHeight: 1.2, marginBottom: 3, fontFamily: f.bold, color: nameColor, textAlign: tpl.nameAlign, letterSpacing: tpl.nameSpaced ? 2.2 : 0 },
      contactLine: { marginTop: 3, color: band ? "#e5e7eb" : "#374151", fontSize: base - 0.6, textAlign: tpl.nameAlign },
      contactStack: { color: "#374151", fontSize: base - 0.6, textAlign: "right", marginTop: 1 },
      contactLink: { color: band ? "#e5e7eb" : "#374151", textDecoration: "none" },
      heading,
      headRow: { flexDirection: "row", alignItems: "center", marginTop: sp.section },
      headLine: { flex: 1, height: 0.8 },
      row: { flexDirection: "row", justifyContent: "space-between" },
      rowLeft: { flex: 1, paddingRight: gap },
      bold: { fontFamily: f.bold },
      italic: { fontFamily: f.italic },
      muted: { color: "#4b5563" },
      small: { fontSize: base - 0.6 },
      item: { marginTop: sp.item },
      bulletRow: { flexDirection: "row", marginTop: 1.5, paddingLeft: 6 },
      bulletDot: { width: 9 },
      bulletText: { flex: 1 },
      link: { color: accent, textDecoration: "none" },
      // dates-left / grid column
      cols: { flexDirection: "row" },
      colLabel: { width: m.col, marginRight: gap, textAlign: "right", color: "#4b5563" },
      colLabelSkill: { width: m.col, marginRight: gap, fontFamily: f.bold },
      colBody: { flex: 1 },
      // side-label sections
      sideRow: { flexDirection: "row", marginTop: sp.section, paddingTop: 5, borderTopWidth: 0.6, borderTopColor: "#d1d5db" },
      sideLabel: { width: 92, fontFamily: f.bold, fontSize: base - 0.4, letterSpacing: 0.7, textTransform: "uppercase", color: accent },
    }),
  };
}
type Styles = ReturnType<typeof makeStyles>["s"];
type Ctx = { tpl: ResumeTemplate; s: Styles; m: ReturnType<typeof metrics> };

const href = (v: string) => (/^(https?:|mailto:)/i.test(v) ? v : v.includes("@") && !v.includes("/") ? `mailto:${v}` : `https://${v}`);

function Bullets({ items, ctx }: { items: string[]; ctx: Ctx }) {
  return (
    <>
      {items
        .filter((b) => b.trim())
        .map((b, i) => (
          <View key={i} style={ctx.s.bulletRow} wrap={false}>
            <Text style={ctx.s.bulletDot}>{ctx.m.bullet}</Text>
            <Text style={ctx.s.bulletText}>{b}</Text>
          </View>
        ))}
    </>
  );
}

/** Left column (dates) + body, used by the "dates-left" entry layout. */
function Cols({ label, ctx, children, skill = false }: { label?: string; ctx: Ctx; children: React.ReactNode; skill?: boolean }) {
  return (
    <View style={ctx.s.cols}>
      <Text style={skill ? ctx.s.colLabelSkill : ctx.s.colLabel}>{label ?? ""}</Text>
      <View style={ctx.s.colBody}>{children}</View>
    </View>
  );
}

function Heading({ title, ctx }: { title: string; ctx: Ctx }) {
  const { s, m, tpl } = ctx;
  const T = { fontFamily: m.font.bold, textTransform: "uppercase" as const };
  switch (tpl.headingStyle) {
    case "inline-rule":
      return (
        <View style={s.headRow}>
          <Text style={{ fontFamily: m.font.bold, fontSize: m.base + 2, color: m.accent }}>{title}</Text>
          <View style={[s.headLine, { backgroundColor: tint(m.accent, 0.55), marginLeft: 8 }]} />
        </View>
      );
    case "split-color":
      return (
        <View style={[s.headRow, { borderBottomWidth: 0.8, borderBottomColor: "#d1d5db", paddingBottom: 1.5 }]}>
          <Text style={{ ...T, fontSize: m.base + 1, letterSpacing: 0.8 }}>
            <Text style={{ color: m.accent }}>{title.slice(0, 3)}</Text>
            <Text style={{ color: "#111827" }}>{title.slice(3)}</Text>
          </Text>
        </View>
      );
    case "centered-lines":
      return (
        <View style={s.headRow}>
          <View style={[s.headLine, { backgroundColor: "#111827" }]} />
          <Text style={{ ...T, fontSize: m.base + 0.7, letterSpacing: 1.2, marginHorizontal: 9, color: "#111827" }}>{title}</Text>
          <View style={[s.headLine, { backgroundColor: "#111827" }]} />
        </View>
      );
    case "smallcaps-rule":
      return (
        <View style={[s.headRow, { borderBottomWidth: 0.8, borderBottomColor: "#111827", paddingBottom: 1, alignItems: "flex-end" }]}>
          <Text style={{ fontFamily: m.font.regular, color: "#111827", letterSpacing: 0.5 }}>
            {title.split(" ").map((w, i) => (
              <Text key={i}>
                {i > 0 ? " " : ""}
                <Text style={{ fontSize: m.base + 2.6 }}>{w.slice(0, 1).toUpperCase()}</Text>
                <Text style={{ fontSize: m.base + 0.9 }}>{w.slice(1).toUpperCase()}</Text>
              </Text>
            ))}
          </Text>
        </View>
      );
    default:
      return <Text style={s.heading}>{title}</Text>;
  }
}

function Section({ title, ctx, children }: { title: string; ctx: Ctx; children: React.ReactNode }) {
  if (ctx.tpl.sideLabel) {
    return (
      <View style={ctx.s.sideRow}>
        <Text style={ctx.s.sideLabel}>{title}</Text>
        <View style={{ flex: 1 }}>{children}</View>
      </View>
    );
  }
  return (
    <View>
      <Heading title={title} ctx={ctx} />
      {children}
    </View>
  );
}

export function ResumePdf({ data, templateId, design }: { data: ResumeData; templateId: string; design?: ResumeDesign | null }) {
  const tpl = getTemplate(templateId);
  const d = normalizeDesign(design, tpl.id);
  const { s, m } = makeStyles(tpl, d);
  const ctx: Ctx = { tpl, s, m };
  const c = data.contact;
  const left = m.entry === "dates-left";
  // With a dates column, free-flowing text lines up with the entry bodies.
  const indent = left ? m.col + 8 : 0;

  const contact = [c.email, c.phone, c.location, c.linkedin, c.github].filter((p) => p.trim());
  const isLink = (p: string) => p === c.email || p === c.linkedin || p === c.github;
  const contactItem = (p: string) =>
    isLink(p) ? (
      <Link src={href(p)} style={s.contactLink}>
        {p}
      </Link>
    ) : (
      p
    );

  const nameText = tpl.nameCaps ? (c.name || "Your Name").toUpperCase() : c.name || "Your Name";
  const words = nameText.split(" ");
  const nameNode = tpl.nameTwoTone ? (
    <>
      <Text style={{ color: m.accent }}>{words[0]}</Text>
      {words.length > 1 ? <Text style={{ color: "#111827" }}> {words.slice(1).join(" ")}</Text> : null}
    </>
  ) : (
    nameText
  );

  const sections: Record<SectionKey, React.ReactNode> = {
    summary: data.summary.trim() ? (
      <Section key="summary" title={SECTION_LABELS.summary} ctx={ctx}>
        <Text style={[s.item, { marginLeft: indent }]}>{data.summary}</Text>
      </Section>
    ) : null,

    education: data.education.some((e) => e.school.trim()) ? (
      <Section key="education" title={SECTION_LABELS.education} ctx={ctx}>
        {data.education
          .filter((e) => e.school.trim())
          .map((e, i) => (
            <View key={i} style={s.item} wrap={false}>
              {left ? (
                <Cols label={e.period} ctx={ctx}>
                  <Text style={s.bold}>{e.school}</Text>
                  <Text style={s.italic}>
                    {e.degree}
                    {e.score.trim() ? <Text style={s.muted}> — {e.score}</Text> : null}
                  </Text>
                </Cols>
              ) : m.entry === "marked" ? (
                <>
                  <View style={s.row}>
                    <Text style={[s.bold, s.rowLeft]}>•{e.degree || e.school}</Text>
                    <Text style={s.italic}>{e.period}</Text>
                  </View>
                  <View style={s.row}>
                    <Text style={[s.italic, s.rowLeft, s.small]}>{e.degree ? e.school : ""}</Text>
                    <Text style={[s.muted, s.small]}>{e.score}</Text>
                  </View>
                </>
              ) : m.entry === "inline" ? (
                <>
                  <View style={s.row}>
                    <Text style={[s.bold, s.rowLeft]}>{e.school}</Text>
                    <Text style={s.muted}>{e.period}</Text>
                  </View>
                  <Text style={s.italic}>
                    {e.degree}
                    {e.score.trim() ? <Text style={s.muted}> — {e.score}</Text> : null}
                  </Text>
                </>
              ) : (
                <>
                  <View style={s.row}>
                    <Text style={[s.bold, s.rowLeft]}>{e.school}</Text>
                    <Text style={s.muted}>{e.period}</Text>
                  </View>
                  <View style={s.row}>
                    <Text style={[s.italic, s.rowLeft]}>{e.degree}</Text>
                    <Text style={s.muted}>{e.score}</Text>
                  </View>
                </>
              )}
            </View>
          ))}
      </Section>
    ) : null,

    skills: data.skills.some((x) => x.items.trim()) ? (
      <Section key="skills" title={SECTION_LABELS.skills} ctx={ctx}>
        {m.skills === "inline" ? (
          <Text style={s.item}>
            {data.skills
              .filter((x) => x.items.trim())
              .map((x, i) => (
                <Text key={i}>
                  {i > 0 ? "   |   " : ""}
                  {x.label.trim() ? <Text style={s.bold}>{x.label}: </Text> : null}
                  {x.items}
                </Text>
              ))}
          </Text>
        ) : (
          data.skills
            .filter((x) => x.items.trim())
            .map((x, i) =>
              m.skills === "grid" ? (
                <View key={i} style={[s.item, s.cols]} wrap={false}>
                  <Text style={s.colLabelSkill}>{x.label}</Text>
                  <Text style={s.colBody}>{x.items}</Text>
                </View>
              ) : (
                <Text key={i} style={s.item}>
                  {x.label.trim() ? <Text style={s.bold}>{x.label}: </Text> : null}
                  {x.items}
                </Text>
              ),
            )
        )}
      </Section>
    ) : null,

    projects: data.projects.some((p) => p.name.trim()) ? (
      <Section key="projects" title={SECTION_LABELS.projects} ctx={ctx}>
        {data.projects
          .filter((p) => p.name.trim())
          .map((p, i) => {
            const marked = m.entry === "marked";
            const body = (
              <>
                <View style={s.row} wrap={false}>
                  <Text style={s.rowLeft}>
                    <Text style={s.bold}>
                      {marked ? "•" : ""}
                      {p.name}
                    </Text>
                    {!marked && p.tech.trim() ? <Text style={s.italic}> | {p.tech}</Text> : null}
                  </Text>
                  {p.link.trim() ? (
                    <Link src={href(p.link)} style={s.link}>
                      {p.link}
                    </Link>
                  ) : null}
                </View>
                {marked && p.tech.trim() ? <Text style={[s.italic, s.small]}>{p.tech}</Text> : null}
                <Bullets items={p.bullets} ctx={ctx} />
              </>
            );
            return (
              <View key={i} style={s.item}>
                {left ? <Cols ctx={ctx}>{body}</Cols> : body}
              </View>
            );
          })}
      </Section>
    ) : null,

    experience: data.experience.some((e) => e.company.trim()) ? (
      <Section key="experience" title={SECTION_LABELS.experience} ctx={ctx}>
        {data.experience
          .filter((e) => e.company.trim())
          .map((e, i) => (
            <View key={i} style={s.item}>
              {left ? (
                <Cols label={e.period} ctx={ctx}>
                  <Text style={s.bold}>{e.company}</Text>
                  <Text style={s.italic}>{e.role}</Text>
                  <Bullets items={e.bullets} ctx={ctx} />
                </Cols>
              ) : m.entry === "marked" ? (
                <>
                  <View style={s.row} wrap={false}>
                    <Text style={[s.bold, s.rowLeft]}>•{e.role.trim() || e.company}</Text>
                    <Text style={s.italic}>{e.period}</Text>
                  </View>
                  {e.role.trim() ? <Text style={[s.italic, s.small]}>{e.company}</Text> : null}
                  <Bullets items={e.bullets} ctx={ctx} />
                </>
              ) : m.entry === "inline" ? (
                <>
                  <View style={s.row} wrap={false}>
                    <Text style={s.rowLeft}>
                      <Text style={s.bold}>{e.company}</Text>
                      {e.role.trim() ? <Text style={s.italic}>, {e.role}</Text> : null}
                    </Text>
                    <Text style={s.muted}>{e.period}</Text>
                  </View>
                  <Bullets items={e.bullets} ctx={ctx} />
                </>
              ) : (
                <>
                  <View style={s.row} wrap={false}>
                    <Text style={[s.bold, s.rowLeft]}>{e.company}</Text>
                    <Text style={s.muted}>{e.period}</Text>
                  </View>
                  <Text style={s.italic}>{e.role}</Text>
                  <Bullets items={e.bullets} ctx={ctx} />
                </>
              )}
            </View>
          ))}
      </Section>
    ) : null,

    certifications: data.certifications.some((x) => x.trim()) ? (
      <Section key="certifications" title={SECTION_LABELS.certifications} ctx={ctx}>
        <View style={{ marginLeft: indent }}>
          <Bullets items={data.certifications} ctx={ctx} />
        </View>
      </Section>
    ) : null,
  };

  return (
    <Document title={`${c.name || "Resume"} - Resume`} author={c.name}>
      <Page size="A4" style={s.page}>
        {tpl.split ? (
          <View style={s.header}>
            <View style={s.splitRow}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={s.name}>{nameNode}</Text>
                {tpl.splitSub
                  ? [data.education[0]?.degree, data.education[0]?.school]
                      .filter((x) => x?.trim())
                      .map((x, i) => (
                        <Text key={i} style={{ fontSize: m.base - 0.4 }}>
                          {x}
                        </Text>
                      ))
                  : null}
              </View>
              <View>
                {contact.map((p, i) => (
                  <Text key={i} style={s.contactStack}>
                    {contactItem(p)}
                  </Text>
                ))}
              </View>
            </View>
          </View>
        ) : (
          <View style={s.header}>
            <Text style={s.name}>{nameNode}</Text>
            {contact.length > 0 && (
              <Text style={s.contactLine}>
                {contact.map((p, i) => (
                  <Text key={i}>
                    {i > 0 ? "  |  " : ""}
                    {contactItem(p)}
                  </Text>
                ))}
              </Text>
            )}
          </View>
        )}
        {d.order.filter((k) => !d.hidden.includes(k)).map((key) => sections[key])}
      </Page>
    </Document>
  );
}
