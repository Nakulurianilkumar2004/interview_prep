import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/page-header";
import { DetailsForm, PasswordForm, SignOutButton } from "@/components/profile/profile-forms";
import { getEntitlements } from "@/lib/billing/entitlements";
import { getAccount } from "@/services/account.service";

export const metadata = { title: "My profile" };

const card = "rounded-2xl border bg-card p-4 sm:p-6";

export default async function ProfilePage() {
  const session = await auth();
  const userId = session!.user!.id;
  const [account, plan] = await Promise.all([getAccount(userId), getEntitlements(userId)]);
  if (!account) notFound();

  // Recent graduates through students who have just joined.
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 12 }, (_, i) => thisYear + 5 - i);
  if (account.graduationYear && !years.includes(account.graduationYear)) years.push(account.graduationYear);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Preferences" title="My profile">Your details and password.</PageHeader>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="space-y-5">
          <section className={card}>
            <h2 className="font-heading text-lg font-semibold">Your details</h2>
            <p className="mt-1 mb-4 text-sm break-words text-muted-foreground">Signed in as {account.email}</p>
            <DetailsForm
              years={years}
              initial={{
                name: account.name ?? "",
                phone: account.phone ?? "",
                college: account.college ?? "",
                degree: account.degree ?? "",
                graduationYear: account.graduationYear,
              }}
            />
          </section>

          <section className={card}>
            <h2 className="mb-4 font-heading text-lg font-semibold">Password</h2>
            {account.hasPassword ? (
              <PasswordForm />
            ) : (
              <p className="text-sm text-muted-foreground">You sign in with Google, so there is no password to change here.</p>
            )}
          </section>
        </div>

        <div className="space-y-5">
          <section className={card}>
            <h2 className="font-heading text-base font-semibold">Plan</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {plan.isPro ? `Pro, ${plan.proDaysLeft} days left, ${plan.scanCreditsRemaining} AI scans and ${plan.interviewCreditsRemaining} interviews.` : "Free plan."}
            </p>
            <Link href="/dashboard/billing" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
              Billing and passes →
            </Link>
            <p className="mt-4 border-t pt-3 text-xs text-muted-foreground">
              Member since {account.createdAt.toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}
            </p>
          </section>
          <SignOutButton />
        </div>
      </div>
    </div>
  );
}
