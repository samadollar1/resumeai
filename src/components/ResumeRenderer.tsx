import type { ResumeData } from "@/lib/resume-types";
import type { Template } from "@/lib/templates";

interface Props {
  data: ResumeData;
  template: Template;
}

// One rich renderer that adapts to layout id. Keeps it maintainable.
export function ResumeRenderer({ data, template }: Props) {
  const c = template.color;
  const f = template.font;
  const layout = template.layout;

  const baseStyle: React.CSSProperties = {
    fontFamily: f.body,
    color: "#1a1a1a",
    fontSize: "10.5pt",
    lineHeight: 1.5,
  };
  const headingStyle: React.CSSProperties = {
    fontFamily: f.heading,
    color: c.primary,
  };

  if (layout === "twocolumn" || layout === "creative") {
    return (
      <div className="resume-paper" style={baseStyle}>
        <div style={{ display: "grid", gridTemplateColumns: layout === "creative" ? "30% 70%" : "32% 68%", minHeight: "297mm" }}>
          <aside style={{ background: c.primary, color: "#fff", padding: "18mm 10mm" }}>
            <div style={{ fontFamily: f.heading, fontSize: "22pt", lineHeight: 1.1, fontWeight: 700, color: "#fff" }}>
              {data.fullName}
            </div>
            <div style={{ marginTop: 4, fontSize: "10pt", color: c.accent, fontWeight: 500, letterSpacing: 0.5 }}>
              {data.title.toUpperCase()}
            </div>
            <Section title="CONTACT" color={c.accent} f={f} dark>
              <ContactLines data={data} dark />
            </Section>
            <Section title="SKILLS" color={c.accent} f={f} dark>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: "9.5pt" }}>
                {data.skills.map((s) => (
                  <li key={s} style={{ padding: "3px 0", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>{s}</li>
                ))}
              </ul>
            </Section>
            {data.education.length > 0 && (
              <Section title="EDUCATION" color={c.accent} f={f} dark>
                {data.education.map((e, i) => (
                  <div key={i} style={{ marginBottom: 10, fontSize: "9.5pt" }}>
                    <div style={{ fontWeight: 600 }}>{e.degree}</div>
                    <div style={{ opacity: 0.85 }}>{e.school}</div>
                    <div style={{ opacity: 0.7, fontSize: "9pt" }}>{e.start} – {e.end}</div>
                  </div>
                ))}
              </Section>
            )}
            {data.certifications && data.certifications.length > 0 && (
              <Section title="CERTIFICATIONS" color={c.accent} f={f} dark>
                <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: "9.5pt" }}>
                  {data.certifications.map((cert) => <li key={cert} style={{ padding: "2px 0" }}>{cert}</li>)}
                </ul>
              </Section>
            )}
          </aside>
          <main style={{ padding: "18mm 14mm" }}>
            <Section title="PROFILE" color={c.primary} f={f}>
              <p style={{ margin: 0 }}>{data.summary}</p>
            </Section>
            <Section title="EXPERIENCE" color={c.primary} f={f}>
              {data.experience.map((e, i) => (
                <ExperienceBlock key={i} e={e} accent={c.accent} f={f} />
              ))}
            </Section>
            {data.projects && data.projects.length > 0 && (
              <Section title="PROJECTS" color={c.primary} f={f}>
                {data.projects.map((p, i) => (
                  <div key={i} style={{ marginBottom: 8 }}>
                    <div style={{ fontWeight: 600 }}>{p.name} {p.tech && <span style={{ color: c.muted, fontWeight: 400 }}>· {p.tech}</span>}</div>
                    <div>{p.description}</div>
                  </div>
                ))}
              </Section>
            )}
          </main>
        </div>
      </div>
    );
  }

  // Single column variants
  const headerVariant = layout;
  return (
    <div className="resume-paper" style={{ ...baseStyle, padding: "18mm 16mm" }}>
      {/* Header */}
      {headerVariant === "modern" || headerVariant === "executive" ? (
        <header style={{ borderBottom: `3px solid ${c.primary}`, paddingBottom: 10, marginBottom: 16 }}>
          <h1 style={{ ...headingStyle, fontSize: "26pt", margin: 0, fontWeight: 700, letterSpacing: -0.5 }}>{data.fullName}</h1>
          <div style={{ color: c.accent, fontWeight: 600, fontSize: "11pt", marginTop: 2, letterSpacing: 1, textTransform: "uppercase" }}>{data.title}</div>
          <div style={{ marginTop: 8, fontSize: "9.5pt", color: c.muted, display: "flex", gap: 14, flexWrap: "wrap" }}>
            <ContactInline data={data} />
          </div>
        </header>
      ) : headerVariant === "minimal" ? (
        <header style={{ marginBottom: 18 }}>
          <h1 style={{ ...headingStyle, fontSize: "22pt", margin: 0, fontWeight: 400, letterSpacing: 4, textTransform: "uppercase" }}>{data.fullName}</h1>
          <div style={{ color: c.muted, fontSize: "10pt", marginTop: 4 }}>{data.title}</div>
          <div style={{ marginTop: 10, fontSize: "9pt", color: c.muted, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <ContactInline data={data} />
          </div>
          <div style={{ height: 1, background: c.primary, marginTop: 12, opacity: 0.3 }} />
        </header>
      ) : headerVariant === "technical" ? (
        <header style={{ marginBottom: 14, fontFamily: f.heading }}>
          <div style={{ color: c.accent, fontSize: "9pt" }}>{`> whoami`}</div>
          <h1 style={{ ...headingStyle, fontSize: "22pt", margin: "2px 0", fontWeight: 700 }}>{data.fullName}</h1>
          <div style={{ color: c.primary, fontSize: "10pt", fontWeight: 600 }}>{data.title}</div>
          <div style={{ marginTop: 8, fontSize: "9pt", color: c.muted, fontFamily: f.body, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <ContactInline data={data} />
          </div>
        </header>
      ) : (
        // classic / academic
        <header style={{ textAlign: "center", marginBottom: 16, borderBottom: `1px solid ${c.muted}`, paddingBottom: 12 }}>
          <h1 style={{ ...headingStyle, fontSize: "24pt", margin: 0, fontWeight: 600, letterSpacing: 1 }}>{data.fullName}</h1>
          <div style={{ color: c.muted, fontSize: "11pt", marginTop: 4, fontStyle: layout === "academic" ? "italic" : "normal" }}>{data.title}</div>
          <div style={{ marginTop: 8, fontSize: "9.5pt", color: c.muted, display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
            <ContactInline data={data} />
          </div>
        </header>
      )}

      <Section title={layout === "academic" ? "Research Statement" : "Summary"} color={c.primary} f={f} variant={layout}>
        <p style={{ margin: 0 }}>{data.summary}</p>
      </Section>

      <Section title="Experience" color={c.primary} f={f} variant={layout}>
        {data.experience.map((e, i) => (
          <ExperienceBlock key={i} e={e} accent={c.accent} f={f} />
        ))}
      </Section>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Section title="Education" color={c.primary} f={f} variant={layout}>
          {data.education.map((e, i) => (
            <div key={i} style={{ marginBottom: 8 }}>
              <div style={{ fontWeight: 600 }}>{e.degree}</div>
              <div style={{ color: c.muted }}>{e.school}{e.location ? `, ${e.location}` : ""}</div>
              <div style={{ color: c.muted, fontSize: "9.5pt" }}>{e.start} – {e.end}</div>
            </div>
          ))}
        </Section>

        <Section title="Skills" color={c.primary} f={f} variant={layout}>
          {layout === "technical" ? (
            <div style={{ fontFamily: f.heading, fontSize: "9.5pt", lineHeight: 1.7 }}>
              {data.skills.join(" · ")}
            </div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {data.skills.map((s) => (
                <span key={s} style={{
                  padding: "2px 8px",
                  border: `1px solid ${c.primary}`,
                  borderRadius: 3,
                  fontSize: "9pt",
                  color: c.primary,
                }}>{s}</span>
              ))}
            </div>
          )}
        </Section>
      </div>

      {data.projects && data.projects.length > 0 && (
        <Section title="Projects" color={c.primary} f={f} variant={layout}>
          {data.projects.map((p, i) => (
            <div key={i} style={{ marginBottom: 6 }}>
              <span style={{ fontWeight: 600 }}>{p.name}</span>
              {p.tech && <span style={{ color: c.muted }}> · {p.tech}</span>}
              <span> — {p.description}</span>
            </div>
          ))}
        </Section>
      )}

      {data.certifications && data.certifications.length > 0 && (
        <Section title="Certifications" color={c.primary} f={f} variant={layout}>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {data.certifications.map((cert) => <li key={cert}>{cert}</li>)}
          </ul>
        </Section>
      )}
    </div>
  );
}

function Section({
  title, color, f, children, dark, variant,
}: {
  title: string; color: string; f: { heading: string };
  children: React.ReactNode; dark?: boolean; variant?: string;
}) {
  const titleStyle: React.CSSProperties = dark
    ? { fontFamily: f.heading, fontSize: "10pt", color: color, letterSpacing: 2, fontWeight: 700, marginTop: 16, marginBottom: 8 }
    : variant === "minimal"
    ? { fontFamily: f.heading, fontSize: "9pt", color, letterSpacing: 4, textTransform: "uppercase", fontWeight: 500, marginTop: 16, marginBottom: 8 }
    : variant === "technical"
    ? { fontFamily: f.heading, fontSize: "10pt", color, fontWeight: 700, marginTop: 14, marginBottom: 6 }
    : { fontFamily: f.heading, fontSize: "12pt", color, fontWeight: 700, marginTop: 14, marginBottom: 6, borderBottom: `1px solid ${color}`, paddingBottom: 2 };
  return (
    <section>
      <div style={titleStyle}>{variant === "technical" ? `## ${title.toLowerCase()}` : title}</div>
      <div>{children}</div>
    </section>
  );
}

function ExperienceBlock({ e, accent, f }: { e: any; accent: string; f: any }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
        <div>
          <span style={{ fontWeight: 700 }}>{e.role}</span>
          <span style={{ color: accent, fontWeight: 600 }}> · {e.company}</span>
          {e.location && <span style={{ color: "#666" }}> · {e.location}</span>}
        </div>
        <div style={{ color: "#666", fontSize: "9.5pt", whiteSpace: "nowrap" }}>{e.start} – {e.end}</div>
      </div>
      <ul style={{ margin: "4px 0 0 18px", padding: 0 }}>
        {e.bullets.map((b: string, i: number) => <li key={i} style={{ marginBottom: 2 }}>{b}</li>)}
      </ul>
    </div>
  );
}

function ContactInline({ data }: { data: ResumeData }) {
  const items = [data.email, data.phone, data.location, data.linkedin, data.website].filter(Boolean);
  return <>{items.map((x, i) => <span key={i}>{x}</span>)}</>;
}

function ContactLines({ data, dark }: { data: ResumeData; dark?: boolean }) {
  const items = [
    { label: "Email", value: data.email },
    { label: "Phone", value: data.phone },
    { label: "Location", value: data.location },
    { label: "LinkedIn", value: data.linkedin },
    { label: "Web", value: data.website },
  ].filter((i) => i.value);
  return (
    <div style={{ fontSize: "9.5pt", color: dark ? "rgba(255,255,255,0.92)" : "inherit" }}>
      {items.map((i) => (
        <div key={i.label} style={{ marginBottom: 4 }}>
          <div style={{ opacity: 0.6, fontSize: "8.5pt", letterSpacing: 1, textTransform: "uppercase" }}>{i.label}</div>
          <div>{i.value}</div>
        </div>
      ))}
    </div>
  );
}
