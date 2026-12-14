"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Plus,
  Shapes,
  WalletCards,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

interface AppShellProps {
  user: {
    id: string;
    name: string;
    email: string;
  };
  onQuickAdd?: () => void;
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: "/", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/transaksi", label: "Transaksi", icon: ListOrdered },
  { href: "/kategori", label: "Kategori", icon: Shapes },
];

export function AppShell({ user, onQuickAdd, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut();
      router.push("/masuk");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const initial = (user.name || user.email || "U").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-soft)] bg-[var(--bg-card)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 sm:h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-7">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-bold tracking-tight text-[var(--text-primary)]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow-sm">
                <WalletCards className="w-5 h-5" />
              </span>
              <span className="text-lg">Uangku</span>
            </Link>

            <nav
              aria-label="Navigasi utama"
              className="hidden md:flex items-center gap-1"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {onQuickAdd && (
              <button
                type="button"
                onClick={onQuickAdd}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Catat
              </button>
            )}

            <ThemeToggle />

            <div className="flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/60 pl-1.5 pr-2.5 py-1">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)]"
                title={user.email}
              >
                {initial}
              </span>
              <span className="hidden sm:inline max-w-[120px] truncate text-xs font-medium text-[var(--text-primary)]">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title="Keluar akun"
                aria-label="Keluar akun"
                className="ml-0.5 rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--expense)] transition-colors cursor-pointer disabled:opacity-50"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-5xl px-3.5 sm:px-6 pt-4 sm:pt-6 pb-28 md:pb-12">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-soft)] bg-[var(--bg-card)]/95 backdrop-blur-md px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 min-h-[46px] text-[11px] font-medium transition-colors",
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                    : "text-[var(--text-secondary)] active:bg-[var(--bg-subtle)]"
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          {onQuickAdd ? (
            <button
              type="button"
              onClick={onQuickAdd}
              className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-[var(--accent)] px-2 py-1.5 min-h-[46px] text-[11px] font-semibold text-white shadow-sm active:scale-95 transition-transform cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span>Catat</span>
            </button>
          ) : (
            <Link
              href="/?catat=1"
              className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-[var(--accent)] px-2 py-1.5 min-h-[46px] text-[11px] font-semibold text-white shadow-sm active:scale-95 transition-transform"
            >
              <Plus className="w-5 h-5" />
              <span>Catat</span>
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
