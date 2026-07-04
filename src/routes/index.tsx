import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuthDialog } from "@/components/AuthDialog";
import { supabase } from "@/integrations/supabase/client";
import { ALL_TEMPLATES } from "@/lib/templates";
import { defaultResume } from "@/lib/resume-types";
import { ResumeRenderer } from "@/components/ResumeRenderer";
import { ArrowRight, Sparkles, FileText, Zap, Shield, Star } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ResumeGenAI — AI Resume Builder with 100+ Templates" },
      { name: "description", content: "Generate ATS-friendly resumes tailored to any job in seconds. 100+ premium templates. AI-powered. A4 print-ready." },
      { property: "og:title", content: "ResumeGenAI — AI Resume Builder" },
      { property: "og:description", content: "AI-tailored resumes that land interviews." },
    ],
  }),
  component: Landing,
});

function Landing() {
  const [authOpen, setAuthOpen] = useState(false);
  const navigate = useNavigate();

  const handleGenerate = async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) navigate({ to: "/builder" });
    else setAuthOpen(true);
  };

  // featured templates
  const featured = [
    ALL_TEMPLATES.find((t) => t.id === "modern-navy-serif-sans"),
    ALL_TEMPLATES.find((t) => t.id === "creative-burgundy-sans-sans"),
    ALL_TEMPLATES.find((t) => t.id === "minimal-graphite-sans-sans"),
    ALL_TEMPLATES.find((t) => t.id === "executive-ink-serif-sans"),
    ALL_TEMPLATES.find((t) => t.id === "technical-ocean-mono-sans"),
    ALL_TEMPLATES.find((t) => t.id === "twocolumn-forest-serif-sans"),
  ].filter(Boolean) as any[];

  return (
    <div className="min-h-screen bg-parchment">
      <Nav onSignIn={() => setAuthOpen(true)} />

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pt-16 pb-24 md:pt-24 md:pb-32">
        <div className="absolute -top-24 right-0 -z-10 h-[500px] w-[500px] rounded-full bg-gold/20 blur-3xl" />
        <div className="absolute top-40 -left-24 -z-10 h-[400px] w-[400px] rounded-full bg-primary/10 blur-3xl" />
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="h-3 w-3 text-gold" />
              AI-powered · ATS-optimized
            </div>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] text-primary md:text-7xl">
              The resume<br />
              <span className="italic text-gold">that gets you hired.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-muted-foreground">
              Paste any job description. Our AI tailors your resume to match — keywords, achievements, tone. 100+ premium templates, A4 print-ready.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" className="h-12 px-6 text-base shadow-glow" onClick={handleGenerate}>
                Generate my resume <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" className="h-12 px-6 text-base" asChild>
                <Link to="/templates">Browse templates</Link>
              </Button>
            </div>
            <div className="mt-6 flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex">{[1,2,3,4,5].map((i) => <Star key={i} className="h-4 w-4 fill-gold text-gold" />)}</div>
              <span>Loved by 12,000+ job seekers</span>
            </div>
          </div>

          {/* Hero resume preview */}
          <div className="relative">
            <div className="absolute -inset-4 rounded-2xl bg-gradient-to-br from-gold/30 to-primary/20 blur-2xl" />
            <div className="relative origin-top scale-[0.42] sm:scale-[0.52] md:scale-[0.46] lg:scale-[0.55]" style={{ transformOrigin: "top center" }}>
              <ResumeRenderer data={defaultResume} template={featured[0]} />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-border/60 bg-card/50 py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 md:grid-cols-3">
          {[
            { icon: Zap, title: "AI tailoring in 10 seconds", desc: "Paste a job description. Get a resume rewritten to match — bullets, summary, keywords." },
            { icon: FileText, title: "100+ premium templates", desc: "Classic, modern, creative, technical. Every layout × every color × every font pairing." },
            { icon: Shield, title: "ATS-friendly & A4 ready", desc: "Passes applicant tracking systems. Exports as crisp A4 PDF, ready to print or email." },
          ].map((f) => (
            <div key={f.title} className="rounded-xl border bg-card p-6 transition-all hover:shadow-lg hover:-translate-y-0.5">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Template showcase */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-display text-4xl font-bold text-primary">A template for every story</h2>
              <p className="mt-2 text-muted-foreground">Pick a layout. Swap colors and fonts. Make it yours.</p>
            </div>
            <Button variant="ghost" asChild><Link to="/templates">View all 100+ <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((t) => (
              <TemplateCard key={t.id} template={t} onPick={handleGenerate} />
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-primary py-20 text-primary-foreground">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="font-display text-4xl font-bold">Free to start. Upgrade when you need more.</h2>
          <p className="mt-3 text-primary-foreground/70">3 free resumes. Then $9/month for unlimited everything.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-primary-foreground/20 bg-primary-foreground/5 p-6 text-left">
              <div className="font-display text-2xl font-semibold">Free</div>
              <div className="mt-2 text-4xl font-bold">$0</div>
              <ul className="mt-4 space-y-2 text-sm text-primary-foreground/80">
                <li>✓ 3 resume downloads</li>
                <li>✓ All 100+ templates</li>
                <li>✓ AI tailoring</li>
              </ul>
            </div>
            <div className="rounded-xl border-2 border-gold bg-gold/10 p-6 text-left shadow-glow">
              <div className="font-display text-2xl font-semibold text-gold">Pro</div>
              <div className="mt-2 text-4xl font-bold">$9<span className="text-base font-normal text-primary-foreground/60">/mo</span></div>
              <ul className="mt-4 space-y-2 text-sm">
                <li>✓ Unlimited downloads</li>
                <li>✓ All templates + future ones</li>
                <li>✓ Unlimited AI tailoring</li>
                <li>✓ Cancel anytime</li>
              </ul>
            </div>
          </div>
          <Button size="lg" className="mt-10 h-12 px-8 bg-gold text-gold-foreground hover:bg-gold/90" onClick={handleGenerate}>
            Get started free <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} ResumeGenAI. Built with care.
      </footer>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} redirectTo="/builder" />
    </div>
  );
}

function Nav({ onSignIn }: { onSignIn: () => void }) {
  const [hasSession, setHasSession] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setHasSession(!!data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setHasSession(!!s));
    return () => subscription.unsubscribe();
  }, []);
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-hero">
            <FileText className="h-5 w-5 text-gold" />
          </div>
          <span className="font-display text-xl font-bold">ResumeGenAI</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm md:flex">
          <Link to="/templates" className="text-muted-foreground transition-colors hover:text-foreground">Templates</Link>
          <a href="#pricing" className="text-muted-foreground transition-colors hover:text-foreground">Pricing</a>
        </nav>
        <div className="flex items-center gap-2">
          {hasSession ? (
            <Button asChild size="sm"><Link to="/builder">Open builder</Link></Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={onSignIn}>Sign in</Button>
              <Button size="sm" onClick={onSignIn}>Get started</Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function TemplateCard({ template, onPick }: { template: any; onPick: () => void }) {
  return (
    <button onClick={onPick} className="group relative overflow-hidden rounded-xl border bg-card text-left transition-all hover:-translate-y-1 hover:shadow-2xl">
      <div className="relative aspect-[210/297] overflow-hidden bg-muted">
        <div className="absolute inset-0 origin-top-left scale-[0.34]" style={{ width: "210mm", height: "297mm" }}>
          <ResumeRenderer data={defaultResume} template={template} />
        </div>
      </div>
      <div className="flex items-center justify-between p-4">
        <div>
          <div className="font-display font-semibold">{template.name}</div>
          <div className="text-xs text-muted-foreground">{template.font.name}</div>
        </div>
        <div className="h-6 w-6 rounded-full" style={{ background: template.color.primary }} />
      </div>
    </button>
  );
}
