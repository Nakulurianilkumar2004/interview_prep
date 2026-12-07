import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Entitlements } from "@/lib/billing/entitlements";

export function PassStatus({ entitlements }: { entitlements: Entitlements }) {
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center gap-x-8 gap-y-3 py-4">
        <div>
          <Badge variant={entitlements.isPro ? "success" : "secondary"}>
            {entitlements.isPro ? "Pro active" : "Free plan"}
          </Badge>
        </div>
        {entitlements.isPro ? (
          <>
            <Stat label="Days left" value={entitlements.proDaysLeft} />
            <Stat label="AI scans left" value={entitlements.scanCreditsRemaining} />
            {entitlements.proExpiresAt && (
              <p className="text-xs text-muted-foreground">
                Expires {entitlements.proExpiresAt.toLocaleDateString("en-IN")}
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            {entitlements.welcomeScanAvailable
              ? "Your 1 free welcome ATS scan is available."
              : "Your welcome scan is used. A pass unlocks more AI scans."}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
