"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/lib/types";
import { canManageSavings, canManageUsers } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";
import { LayoutDashboard, NotebookPen, PlusCircle, Users } from "lucide-react";

export function NavLinks({ role }: { role: Role }) {
  const pathname = usePathname();
  const { t } = useI18n();

  const links = [
    { href: "/dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
    { href: "/savings", label: t("nav.savings"), icon: NotebookPen },
    ...(canManageSavings(role)
      ? [{ href: "/savings/new", label: t("nav.newEntry"), icon: PlusCircle }]
      : []),
    ...(canManageUsers(role)
      ? [{ href: "/users", label: t("nav.users"), icon: Users }]
      : []),
  ];

  return (
    <nav className="flex items-center gap-1">
      {links.map(({ href, label, icon: Icon }) => {
        const active =
          href === "/savings"
            ? pathname === "/savings" || pathname.startsWith("/savings/") && !pathname.startsWith("/savings/new")
            : pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-pine-soft text-pine-dark"
                : "text-ink-soft hover:bg-pine-soft/60 hover:text-pine-dark"
            }`}
          >
            <Icon size={15} strokeWidth={2} />
            <span className="hidden sm:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
