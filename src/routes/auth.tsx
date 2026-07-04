import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AuthDialog } from "@/components/AuthDialog";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — ResumeGenAI" }] }),
  component: AuthPage,
});

function AuthPage() {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/builder" });
    });
  }, [navigate]);

  return (
    <div className="min-h-screen bg-parchment flex items-center justify-center p-6">
      <AuthDialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) navigate({ to: "/" }); }} redirectTo="/builder" />
    </div>
  );
}
