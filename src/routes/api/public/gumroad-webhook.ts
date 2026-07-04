import { createFileRoute } from "@tanstack/react-router";

// Gumroad Ping webhook — set this URL in Gumroad → Settings → Advanced → Ping:
//   https://<your-domain>/api/public/gumroad-webhook
// Gumroad sends application/x-www-form-urlencoded with at least: email, sale_id, product_id, refunded, etc.
// We mark the buyer's profile as paid (is_paid=true) on sale, and revert on refund/cancellation.

export const Route = createFileRoute("/api/public/gumroad-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const ct = request.headers.get("content-type") ?? "";
          let payload: Record<string, string> = {};
          if (ct.includes("application/json")) {
            payload = (await request.json()) as Record<string, string>;
          } else {
            const form = await request.formData();
            for (const [k, v] of form.entries()) payload[k] = String(v);
          }

          const email = (payload.email ?? "").toLowerCase().trim();
          if (!email) {
            return new Response(JSON.stringify({ ok: false, error: "missing email" }), {
              status: 400,
              headers: { "Content-Type": "application/json" },
            });
          }

          // Refund / cancellation / subscription end → revoke
          const refunded = payload.refunded === "true";
          const cancelled = payload.cancelled === "true" || payload.subscription_ended_at;
          const isPaid = !(refunded || cancelled);

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin
            .from("profiles")
            .update({ is_paid: isPaid, updated_at: new Date().toISOString() })
            .eq("email", email);
          if (error) {
            return new Response(JSON.stringify({ ok: false, error: error.message }), {
              status: 500,
              headers: { "Content-Type": "application/json" },
            });
          }
          return new Response(JSON.stringify({ ok: true, email, is_paid: isPaid }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        } catch (e: any) {
          return new Response(JSON.stringify({ ok: false, error: e?.message ?? "error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});
