import { auth } from "@/lib/auth";
import { getOwnProfile } from "@/services/portfolio.service";
import { ProfileForm } from "@/components/settings/profile-form";

export const metadata = { title: "Profile & Portfolio" };

export default async function SettingsPage() {
  const session = await auth();
  const profile = await getOwnProfile(session!.user!.id);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Proof-of-Prep portfolio</h1>
        <p className="text-sm text-muted-foreground">
          A public page showing your verified DSA progress and quiz accuracy — share it on LinkedIn
          or in cold emails.
        </p>
      </div>
      <ProfileForm
        appUrl={process.env.NEXT_PUBLIC_APP_URL ?? ""}
        initial={{
          username: profile?.username ?? "",
          isPublic: profile?.isPublic ?? false,
          showResume: profile?.showResume ?? false,
          headline: profile?.headline ?? "",
          college: profile?.college ?? "",
          githubUsername: profile?.githubUsername ?? "",
          leetcodeUsername: profile?.leetcodeUsername ?? "",
          linkedinUrl: profile?.linkedinUrl ?? "",
        }}
      />
    </div>
  );
}
