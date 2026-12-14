"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  Eye,
  EyeOff,
  PieChart,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";
import { ThemeToggle } from "./theme-toggle";

function translateAuthError(message?: string): string {
  if (!message) return "Terjadi kesalahan. Silakan coba lagi.";
  const lower = message.toLowerCase();
  if (
    lower.includes("invalid email or password") ||
    lower.includes("invalid credentials")
  ) {
    return "Email atau kata sandi salah. Periksa kembali ya.";
  }
  if (lower.includes("already exists") || lower.includes("duplicate")) {
    return "Email ini sudah terdaftar. Silakan masuk saja.";
  }
  if (lower.includes("password") && lower.includes("short")) {
    return "Kata sandi minimal 6 karakter.";
  }
  if (lower.includes("email")) {
    return "Format email tidak valid.";
  }
  return message;
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (isRegister && name.trim().length < 2) {
      setError("Masukkan nama panggilan minimal 2 karakter.");
      return;
    }
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        const res = await signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (res.error) {
          setError(translateAuthError(res.error.message));
          return;
        }
      } else {
        const res = await signIn.email({
          email: email.trim(),
          password,
        });
        if (res.error) {
          setError(translateAuthError(res.error.message));
          return;
        }
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server. Coba beberapa saat lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)]">
      <div className="flex items-center justify-between px-6 py-4 max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-2.5 font-bold text-[var(--text-primary)]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow-sm">
            <WalletCards className="w-5 h-5" />
          </span>
          <span className="text-lg tracking-tight">Uangku</span>
        </div>
        <ThemeToggle />
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Calm value panel */}
          <div className="hidden md:flex flex-col justify-between rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-8 shadow-xs">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent)]">
                <Sparkles className="w-3.5 h-3.5" />
                Catatan Keuangan Pribadi
              </div>

              <div className="space-y-2.5">
                <h1 className="text-2xl font-bold leading-snug text-[var(--text-primary)]">
                  Tahu persis ke mana uangmu pergi setiap bulan.
                </h1>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  Catat pemasukan dan pengeluaran dalam hitungan detik, tanpa
                  rumus rumit. Langsung lihat grafik kategori terbesarmu.
                </p>
              </div>

              <div className="space-y-3.5 pt-2">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <PieChart className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Grafik Ke Mana Uangku
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Lihat pos pengeluaran terbesar bulan ini secara visual.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--income-soft)] text-[var(--income)]">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Privat & Terpisah Per Akun
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Data keuangan tersimpan aman dan hanya bisa diakses olehmu.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[var(--bg-subtle)]/80 p-4 border border-[var(--border-soft)]">
              <p className="text-xs text-[var(--text-muted)]">Contoh ringkasan</p>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                Makan/Minum —{" "}
                <span className="text-[var(--expense)] tabular-nums">
                  Rp1.850.000
                </span>
              </p>
              <div className="mt-2 h-2 w-full rounded-full bg-[var(--bg-card)] overflow-hidden">
                <div className="h-full w-3/5 rounded-full bg-[#E07A5F]" />
              </div>
            </div>
          </div>

          {/* Auth card */}
          <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-xs flex flex-col justify-center">
            <div className="mb-4 inline-flex md:hidden items-center gap-1.5 self-start rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--accent)]">
              <Sparkles className="w-3 h-3" />
              Catat cepat • Grafik otomatis
            </div>
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                {isRegister ? "Buat Akun Baru" : "Selamat Datang Kembali"}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {isRegister
                  ? "Mulai catat keuangan pribadimu secara gratis."
                  : "Masuk untuk melihat ringkasan dan catatan keuanganmu."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                  >
                    Nama Panggilan
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Mis. Budi"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                >
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      isRegister ? "new-password" : "current-password"
                    }
                    placeholder="Minimal 6 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 pr-11 min-h-[44px] text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Lihat kata sandi"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-[var(--expense-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--expense)]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[var(--accent)] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading
                  ? "Memproses..."
                  : isRegister
                    ? "Daftar & Mulai Mencatat"
                    : "Masuk ke Akun"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
              {isRegister ? (
                <>
                  Sudah punya akun?{" "}
                  <Link
                    href="/masuk"
                    className="font-semibold text-[var(--accent)] hover:underline"
                  >
                    Masuk di sini
                  </Link>
                </>
              ) : (
                <>
                  Belum punya akun?{" "}
                  <Link
                    href="/daftar"
                    className="font-semibold text-[var(--accent)] hover:underline"
                  >
                    Daftar gratis
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
