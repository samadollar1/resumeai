import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const FREE_LIMIT = 3;
export const GUMROAD_URL = "https://samadea.gumroad.com/l/jazgj";

export const getProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("profiles")
      .select("id,email,full_name,free_downloads_used,is_paid")
      .eq("id", userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    // If trigger somehow missed it (race), upsert
    if (!data) {
      const { data: claims } = await supabase.auth.getClaims();
      await supabase.from("profiles").insert({
        id: userId,
        email: (claims?.claims as any)?.email ?? null,
        full_name: "",
      });
      return {
        id: userId,
        email: (claims?.claims as any)?.email ?? "",
        full_name: "",
        free_downloads_used: 0,
        is_paid: false,
      };
    }
    return data;
  });

export const recordDownload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("free_downloads_used,is_paid")
      .eq("id", userId)
      .single();
    if (error) throw new Error(error.message);

    if (profile.is_paid) {
      return { allowed: true, remaining: -1, paywall: false, gumroadUrl: GUMROAD_URL };
    }
    if (profile.free_downloads_used >= FREE_LIMIT) {
      return { allowed: false, remaining: 0, paywall: true, gumroadUrl: GUMROAD_URL };
    }
    const newCount = profile.free_downloads_used + 1;
    const { error: upErr } = await supabase
      .from("profiles")
      .update({ free_downloads_used: newCount, updated_at: new Date().toISOString() })
      .eq("id", userId);
    if (upErr) throw new Error(upErr.message);
    return {
      allowed: true,
      remaining: Math.max(0, FREE_LIMIT - newCount),
      paywall: false,
      gumroadUrl: GUMROAD_URL,
    };
  });

const TailorInput = z.object({
  jobDescription: z.string().min(20).max(8000),
  currentResume: z.object({
    title: z.string(),
    summary: z.string(),
    skills: z.array(z.string()),
    experience: z.array(
      z.object({
        role: z.string(),
        company: z.string(),
        bullets: z.array(z.string()),
      }),
    ),
  }),
});

export const tailorResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => TailorInput.parse(input))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("AI service is not configured.");

    const { createLovableAiGatewayProvider } = await import("@/lib/ai-gateway.server");
    const { generateText, Output } = await import("ai");

    const gateway = createLovableAiGatewayProvider(key);

    const system = `You are an elite resume writer who has helped candidates land jobs at top companies (FAANG, top consultancies, unicorn startups). You write resumes that pass ATS scanners AND impress human recruiters.

Rules for bullets:
- Start with strong action verb (Led, Architected, Drove, Shipped, Reduced, Scaled, etc.)
- Quantify impact with concrete numbers (%, $, time saved, users, scale)
- Mirror keywords from the job description naturally — never keyword-stuff
- One line each, ~15-25 words
- Show outcome, not just task

Rules for summary: 2-3 sentences, position-specific, weave in 3-4 keywords from the JD.
Rules for skills: include hard skills the JD asks for, ordered by JD importance.`;

    const prompt = `JOB DESCRIPTION:
${data.jobDescription}

CURRENT RESUME (JSON):
${JSON.stringify(data.currentResume, null, 2)}

Rewrite to tailor to this job. Keep the same companies, roles, and timelines — only improve wording and emphasis. Return JSON only.`;

    try {
      const { experimental_output } = await generateText({
        model: gateway("google/gemini-3-flash-preview"),
        system,
        prompt,
        experimental_output: Output.object({
          schema: z.object({
            title: z.string(),
            summary: z.string(),
            skills: z.array(z.string()),
            experience: z.array(
              z.object({
                role: z.string(),
                company: z.string(),
                bullets: z.array(z.string()),
              }),
            ),
          }),
        }),
      });
      return experimental_output;
    } catch (err: any) {
      const msg = String(err?.message ?? err);
      if (msg.includes("429")) throw new Error("AI is rate limited. Please try again in a moment.");
      if (msg.includes("402")) throw new Error("AI credits exhausted. Please add credits to continue.");
      throw new Error(msg || "AI tailoring failed.");
    }
  });

export const saveResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({
      id: z.string().uuid().optional(),
      title: z.string().min(1).max(200),
      template_id: z.string().min(1).max(100),
      data: z.record(z.string(), z.any()),
    }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if (data.id) {
      const { error } = await supabase
        .from("resumes")
        .update({
          title: data.title,
          template_id: data.template_id,
          data: data.data,
          updated_at: new Date().toISOString(),
        })
        .eq("id", data.id)
        .eq("user_id", userId);
      if (error) throw new Error(error.message);
      return { id: data.id };
    }
    const { data: row, error } = await supabase
      .from("resumes")
      .insert({
        user_id: userId,
        title: data.title,
        template_id: data.template_id,
        data: data.data,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id };
  });
