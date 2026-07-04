import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ALL_TEMPLATES, layouts, colorSchemes } from "@/lib/templates";
import { defaultResume } from "@/lib/resume-types";
import { ResumeRenderer } from "@/components/ResumeRenderer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/templates")({
  head: () => ({
    meta: [
      { title: "Browse 100+ Resume Templates — ResumeGenAI" },
      { name: "description", content: "Browse 100+ professional resume templates. Classic, modern, creative, technical. A4 print-ready." },
    ],
  }),
  component: TemplatesPage,
});

function TemplatesPage() {
  const [layoutFilter, setLayoutFilter] = useState<string>("all");
  const [colorFilter, setColorFilter] = useState<string>("all");
  const navigate = useNavigate();

  const filtered = ALL_TEMPLATES.filter((t) =>
    (layoutFilter === "all" || t.layout === layoutFilter) &&
    (colorFilter === "all" || t.color.id === colorFilter),
  );

  const pick = async (id: string) => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) navigate({ to: "/auth" });
    else navigate({ to: "/builder", search: { template: id } as any });
  };

  return (
    <div className="min-h-screen bg-parchment">
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <h1 className="font-display text-xl font-bold">{ALL_TEMPLATES.length} Templates</h1>
          <Button size="sm" asChild><Link to="/builder">Open builder</Link></Button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6 flex flex-wrap gap-2">
          <Badge variant={layoutFilter === "all" ? "default" : "outline"} className="cursor-pointer" onClick={() => setLayoutFilter("all")}>All layouts</Badge>
          {layouts.map((l) => (
            <Badge key={l.id} variant={layoutFilter === l.id ? "default" : "outline"} className="cursor-pointer" onClick={() => setLayoutFilter(l.id)}>{l.name}</Badge>
          ))}
        </div>
        <div className="mb-8 flex flex-wrap gap-2">
          <Badge variant={colorFilter === "all" ? "default" : "outline"} className="cursor-pointer" onClick={() => setColorFilter("all")}>All colors</Badge>
          {colorSchemes.map((c) => (
            <button key={c.id} onClick={() => setColorFilter(c.id)}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition ${colorFilter === c.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40"}`}>
              <span className="h-3 w-3 rounded-full" style={{ background: c.primary }} />{c.name}
            </button>
          ))}
        </div>

        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((t) => (
            <button key={t.id} onClick={() => pick(t.id)} className="group overflow-hidden rounded-lg border bg-card text-left transition-all hover:-translate-y-1 hover:shadow-xl">
              <div className="relative aspect-[210/297] overflow-hidden bg-muted">
                <div className="absolute inset-0 origin-top-left" style={{ width: "210mm", height: "297mm", transform: "scale(0.26)" }}>
                  <ResumeRenderer data={defaultResume} template={t} />
                </div>
              </div>
              <div className="flex items-center justify-between p-3">
                <div className="min-w-0">
                  <div className="truncate font-medium text-sm">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.font.name}</div>
                </div>
                <div className="h-5 w-5 shrink-0 rounded-full ring-2 ring-white" style={{ background: t.color.primary }} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
