import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Crown } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  gumroadUrl: string;
}

export function PaywallDialog({ open, onOpenChange, gumroadUrl }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full gradient-gold shadow-glow">
            <Crown className="h-7 w-7 text-primary" />
          </div>
          <DialogTitle className="font-display text-2xl text-center">You've used your 3 free resumes</DialogTitle>
          <DialogDescription className="text-center">
            Unlock unlimited downloads, all 100+ templates, and AI tailoring with a Pro subscription.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg border bg-card p-5">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-4xl font-bold">$5</span>
            <span className="text-muted-foreground">/month</span>
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {[
              "Unlimited resume downloads (PDF)",
              "All 100+ premium templates",
              "Unlimited AI job-tailoring",
              "ATS-optimized formatting",
              "Cancel anytime",
            ].map((f) => (
              <li key={f} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <Button asChild size="lg" className="w-full">
          <a href={gumroadUrl} target="_blank" rel="noopener noreferrer">Upgrade to Pro</a>
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Powered by Gumroad. Secure checkout.
        </p>
      </DialogContent>
    </Dialog>
  );
}
