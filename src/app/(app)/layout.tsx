import { requireProfile } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { NavLinks } from "@/components/nav-links";
import { SignOutButton } from "@/components/signout-button";
import { SettingsModal } from "@/components/settings-modal";
import { Badge, Card } from "@/components/ui";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const profile = await requireProfile();
  const { t } = await getT();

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
                {t(`role.${profile.role}`)}
              </Badge>
            </div>
            <SettingsModal />
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-4 pb-8 md:pt-8">
        {/* The header's name + role block is hidden below md, so surface it here instead. */}
        <Card className="mb-4 flex items-center gap-3 p-3 md:hidden">
          <span className="money flex size-9 shrink-0 items-center justify-center rounded-full bg-pine-soft text-sm font-semibold text-pine-dark">
            {profile.full_name.trim().charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">
              {profile.full_name}
            </p>
            <p className="truncate text-xs text-ink-soft">
              @{profile.username}
            </p>
          </div>
          <Badge
            tone={profile.role === "member" ? "neutral" : "pine"}
            className="ml-auto shrink-0"
          >
            {t(`role.${profile.role}`)}
          </Badge>
        </Card>

        {children}
      </main>
    </div>
  );
}
