import { requireProfile } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/types";
import { NavLinks } from "@/components/nav-links";
import { SignOutButton } from "@/components/signout-button";
import { Badge } from "@/components/ui";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const profile = await requireProfile();

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4">
          <div className="flex items-center gap-4">
            <span className="money text-sm font-semibold tracking-widest text-pine">
              BUKU·KAS
            </span>
            <NavLinks role={profile.role} />
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 md:flex">
              <span className="text-sm text-ink-soft">{profile.full_name}</span>
              <Badge tone={profile.role === "member" ? "neutral" : "pine"}>
                {ROLE_LABELS[profile.role]}
              </Badge>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
