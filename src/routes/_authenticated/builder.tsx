import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { ALL_TEMPLATES, colorSchemes, fontPairs, getTemplate, layouts } from "@/lib/templates";
import { defaultResume, type ResumeData } from "@/lib/resume-types";
import { ResumeRenderer } from "@/components/ResumeRenderer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { PaywallDialog } from "@/components/PaywallDialog";
import { getProfile, recordDownload, tailorResume } from "@/lib/resume.functions";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Crown, Download, FileText, Loader2, Plus, Sparkles, Trash2, LogOut } from "lucide-react";

const search = z.object({ template: z.string().optional() });

export const Route = createFileRoute("/_authenticated/builder")({
  validateSearch: search,
  head: () => ({ meta: [{ title: "Resume Builder — ResumeGenAI" }] }),
  component: Builder,
});

function Builder() {
  const { template: templateFromUrl } = useSearch({ from: "/_authenticated/builder" });
  const [data, setData] = useState<ResumeData>(defaultResume);
  const [templateId, setTemplateId] = useState<string>(templateFromUrl ?? "modern-navy-serif-sans");
  const [jobDescription, setJobDescription] = useState("");
  const [tailoring, setTailoring] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [gumroadUrl, setGumroadUrl] = useState("");

  const fetchProfile = useServerFn(getProfile);
  const recordDl = useServerFn(recordDownload);
  const aiTailor = useServerFn(tailorResume);

  const { data: profile, refetch: refetchProfile } = useQuery({
    queryKey: ["profile"],
    queryFn: () => fetchProfile(),
  });

  const template = useMemo(() => getTemplate(templateId), [templateId]);
  const paperRef = useRef<HTMLDivElement>(null);

  const handleTailor = async () => {
    if (jobDescription.trim().length < 20) {
      toast.error("Paste a job description (at least 20 characters).");
      return;
    }
    setTailoring(true);
    try {
      const result = await aiTailor({
        data: {
          jobDescription,
          currentResume: {
            title: data.title,
            summary: data.summary,
            skills: data.skills,
            experience: data.experience.map((e) => ({ role: e.role, company: e.company, bullets: e.bullets })),
          },
        },
      });
      setData((prev) => ({
        ...prev,
        title: result.title,
        summary: result.summary,
        skills: result.skills,
        experience: prev.experience.map((e, i) => result.experience[i] ? { ...e, role: result.experience[i].role, company: result.experience[i].company, bullets: result.experience[i].bullets } : e),
      }));
      toast.success("Resume tailored to the job description!");
    } catch (e: any) {
      toast.error(e.message ?? "AI tailoring failed.");
    } finally {
      setTailoring(false);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const result = await recordDl();
      if (!result.allowed) {
        setGumroadUrl(result.gumroadUrl);
        setPaywallOpen(true);
        setDownloading(false);
        return;
      }
      // generate PDF client-side
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas-pro"),
        import("jspdf"),
      ]);
      const node = paperRef.current?.querySelector(".resume-paper") as HTMLElement;
      if (!node) throw new Error("Preview not ready");
      const canvas = await html2canvas(node, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
      const pageW = 210;
      const pageH = 297;
      const imgH = (canvas.height * pageW) / canvas.width;
      let position = 0;
      let heightLeft = imgH;
      pdf.addImage(imgData, "JPEG", 0, position, pageW, imgH);
      heightLeft -= pageH;
      while (heightLeft > 0) {
        position = heightLeft - imgH;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, position, pageW, imgH);
        heightLeft -= pageH;
      }
      pdf.save(`${data.fullName.replace(/\s+/g, "_")}_Resume.pdf`);
      refetchProfile();
      if (result.remaining > 0) toast.success(`Downloaded! ${result.remaining} free downloads left.`);
      else if (result.remaining === 0) toast.success("Downloaded! That was your last free download.");
      else toast.success("Downloaded!");
    } catch (e: any) {
      toast.error(e.message ?? "Download failed.");
    } finally {
      setDownloading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const isPaid = profile?.is_paid;
  const free = profile?.free_downloads_used ?? 0;
  const remaining = Math.max(0, 3 - free);

  return (
    <div className="flex h-screen flex-col bg-parchment">
      {/* Top bar */}
      <header className="flex h-14 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-lg">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md gradient-hero">
            <FileText className="h-4 w-4 text-gold" />
          </div>
          <span className="font-display text-lg font-bold">ResumeGenAI</span>
        </Link>
        <div className="flex items-center gap-3">
          {isPaid ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold/20 px-3 py-1 text-xs font-medium text-primary">
              <Crown className="h-3 w-3 text-gold" /> Pro
            </span>
          ) : (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {remaining} free download{remaining === 1 ? "" : "s"} left
            </span>
          )}
          <Button size="sm" onClick={handleDownload} disabled={downloading}>
            {downloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            Download PDF
          </Button>
          <Button size="icon" variant="ghost" onClick={handleSignOut} title="Sign out">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left panel: form + AI */}
        <aside className="w-[440px] shrink-0 border-r bg-card">
          <Tabs defaultValue="content" className="flex h-full flex-col">
            <TabsList className="m-3 grid grid-cols-3">
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="ai"><Sparkles className="mr-1 h-3 w-3 text-gold" />AI</TabsTrigger>
              <TabsTrigger value="design">Design</TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1">
              <TabsContent value="content" className="m-0 px-4 pb-6">
                <ContentForm data={data} onChange={setData} />
              </TabsContent>

              <TabsContent value="ai" className="m-0 px-4 pb-6">
                <div className="space-y-3">
                  <div>
                    <Label className="text-base font-display">AI Job Tailoring</Label>
                    <p className="mt-1 text-xs text-muted-foreground">Paste the job description and we'll rewrite your bullets, summary, and skills to match.</p>
                  </div>
                  <Textarea
                    rows={14}
                    placeholder="Paste the full job description here..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                  <Button onClick={handleTailor} disabled={tailoring} className="w-full shadow-glow">
                    {tailoring ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Tailoring...</> : <><Sparkles className="mr-2 h-4 w-4" />Tailor my resume</>}
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="design" className="m-0 px-4 pb-6">
                <DesignPanel templateId={templateId} onTemplateChange={setTemplateId} />
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </aside>

        {/* Right: preview */}
        <main className="flex-1 overflow-auto bg-muted/30 p-8" ref={paperRef}>
          <div className="mx-auto" style={{ width: "210mm" }}>
            <ResumeRenderer data={data} template={template} />
          </div>
        </main>
      </div>

      <PaywallDialog open={paywallOpen} onOpenChange={setPaywallOpen} gumroadUrl={gumroadUrl} />
    </div>
  );
}

function DesignPanel({ templateId, onTemplateChange }: { templateId: string; onTemplateChange: (id: string) => void }) {
  const current = getTemplate(templateId);
  const matches = ALL_TEMPLATES.filter((t) => t.layout === current.layout);
  return (
    <div className="space-y-5">
      <div>
        <Label className="text-sm">Layout</Label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {layouts.map((l) => {
            const next = ALL_TEMPLATES.find((t) => t.layout === l.id && t.color.id === current.color.id) ?? ALL_TEMPLATES.find((t) => t.layout === l.id)!;
            const active = current.layout === l.id;
            return (
              <button key={l.id} onClick={() => onTemplateChange(next.id)}
                className={`rounded-lg border p-3 text-left text-xs transition ${active ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40"}`}>
                <div className="font-semibold">{l.name}</div>
                <div className={active ? "text-primary-foreground/70 mt-0.5" : "text-muted-foreground mt-0.5"}>{l.description}</div>
              </button>
            );
          })}
        </div>
      </div>

      <Separator />

      <div>
        <Label className="text-sm">Color</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {colorSchemes.map((c) => {
            const next = matches.find((t) => t.color.id === c.id && t.font.id === current.font.id) ?? matches.find((t) => t.color.id === c.id)!;
            const active = current.color.id === c.id;
            return (
              <button key={c.id} onClick={() => next && onTemplateChange(next.id)}
                title={c.name}
                className={`h-9 w-9 rounded-full border-2 transition ${active ? "border-foreground scale-110" : "border-transparent hover:scale-105"}`}
                style={{ background: c.primary }}
              />
            );
          })}
        </div>
      </div>

      <Separator />

      <div>
        <Label className="text-sm">Typography</Label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {fontPairs.map((f) => {
            const next = matches.find((t) => t.font.id === f.id && t.color.id === current.color.id) ?? matches.find((t) => t.font.id === f.id);
            if (!next) return null;
            const active = current.font.id === f.id;
            return (
              <button key={f.id} onClick={() => onTemplateChange(next.id)}
                className={`rounded-lg border p-3 text-left text-xs transition ${active ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40"}`}>
                <div className="font-semibold" style={{ fontFamily: f.heading }}>Aa</div>
                <div className={active ? "text-primary-foreground/70" : "text-muted-foreground"}>{f.name}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ContentForm({ data, onChange }: { data: ResumeData; onChange: (d: ResumeData) => void }) {
  const upd = (patch: Partial<ResumeData>) => onChange({ ...data, ...patch });

  return (
    <div className="space-y-5">
      <Section title="Basics">
        <Field label="Full name" value={data.fullName} onChange={(v) => upd({ fullName: v })} />
        <Field label="Title" value={data.title} onChange={(v) => upd({ title: v })} />
        <div className="grid grid-cols-2 gap-2">
          <Field label="Email" value={data.email} onChange={(v) => upd({ email: v })} />
          <Field label="Phone" value={data.phone} onChange={(v) => upd({ phone: v })} />
        </div>
        <Field label="Location" value={data.location} onChange={(v) => upd({ location: v })} />
        <div className="grid grid-cols-2 gap-2">
          <Field label="LinkedIn" value={data.linkedin ?? ""} onChange={(v) => upd({ linkedin: v })} />
          <Field label="Website" value={data.website ?? ""} onChange={(v) => upd({ website: v })} />
        </div>
      </Section>

      <Section title="Summary">
        <Textarea rows={5} value={data.summary} onChange={(e) => upd({ summary: e.target.value })} />
      </Section>

      <Section title="Experience" action={
        <Button size="sm" variant="ghost" onClick={() => upd({ experience: [...data.experience, { role: "", company: "", start: "", end: "", bullets: [""] }] })}>
          <Plus className="h-3 w-3" /> Add
        </Button>
      }>
        <div className="space-y-3">
          {data.experience.map((e, i) => (
            <div key={i} className="rounded-lg border p-3 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-muted-foreground">#{i + 1}</span>
                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => upd({ experience: data.experience.filter((_, j) => j !== i) })}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
              <Field label="Role" value={e.role} onChange={(v) => { const c = [...data.experience]; c[i] = { ...c[i], role: v }; upd({ experience: c }); }} />
              <Field label="Company" value={e.company} onChange={(v) => { const c = [...data.experience]; c[i] = { ...c[i], company: v }; upd({ experience: c }); }} />
              <div className="grid grid-cols-2 gap-2">
                <Field label="Start" value={e.start} onChange={(v) => { const c = [...data.experience]; c[i] = { ...c[i], start: v }; upd({ experience: c }); }} />
                <Field label="End" value={e.end} onChange={(v) => { const c = [...data.experience]; c[i] = { ...c[i], end: v }; upd({ experience: c }); }} />
              </div>
              <Label className="text-xs">Bullets</Label>
              {e.bullets.map((b, bi) => (
                <div key={bi} className="flex gap-1">
                  <Textarea rows={2} value={b} onChange={(ev) => { const c = [...data.experience]; const bs = [...c[i].bullets]; bs[bi] = ev.target.value; c[i] = { ...c[i], bullets: bs }; upd({ experience: c }); }} />
                  <Button size="icon" variant="ghost" className="h-7 w-7 self-start" onClick={() => { const c = [...data.experience]; c[i] = { ...c[i], bullets: c[i].bullets.filter((_, k) => k !== bi) }; upd({ experience: c }); }}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
              <Button size="sm" variant="outline" onClick={() => { const c = [...data.experience]; c[i] = { ...c[i], bullets: [...c[i].bullets, ""] }; upd({ experience: c }); }}>
                <Plus className="h-3 w-3 mr-1" /> Add bullet
              </Button>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Skills">
        <Textarea
          rows={3}
          placeholder="Comma-separated"
          value={data.skills.join(", ")}
          onChange={(e) => upd({ skills: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
        />
      </Section>

      <Section title="Education" action={
        <Button size="sm" variant="ghost" onClick={() => upd({ education: [...data.education, { school: "", degree: "", start: "", end: "" }] })}>
          <Plus className="h-3 w-3" /> Add
        </Button>
      }>
        {data.education.map((e, i) => (
          <div key={i} className="rounded-lg border p-3 space-y-2 mb-2">
            <Field label="School" value={e.school} onChange={(v) => { const c = [...data.education]; c[i] = { ...c[i], school: v }; upd({ education: c }); }} />
            <Field label="Degree" value={e.degree} onChange={(v) => { const c = [...data.education]; c[i] = { ...c[i], degree: v }; upd({ education: c }); }} />
            <div className="grid grid-cols-2 gap-2">
              <Field label="Start" value={e.start} onChange={(v) => { const c = [...data.education]; c[i] = { ...c[i], start: v }; upd({ education: c }); }} />
              <Field label="End" value={e.end} onChange={(v) => { const c = [...data.education]; c[i] = { ...c[i], end: v }; upd({ education: c }); }} />
            </div>
          </div>
        ))}
      </Section>
    </div>
  );
}

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-display text-base font-semibold">{title}</h3>
        {action}
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} className="h-8 text-sm" />
    </div>
  );
}
