"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X, ArrowDownLeft, ArrowUpRight, Check } from "lucide-react";
import type { CategoryDTO, TransactionDTO } from "@/lib/data";
import { CategoryIcon } from "@/lib/category-icons";
import {
  formatThousands,
  getTodayDateString,
  parseDigits,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { useToast } from "./toast-provider";

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  categories: CategoryDTO[];
  initialTransaction?: TransactionDTO | null;
  defaultType?: "expense" | "income";
  onSaved: () => void;
}

const QUICK_AMOUNTS = [10000, 25000, 50000, 100000];

export function TransactionModal(props: TransactionModalProps) {
  if (!props.open) return null;
  return (
    <TransactionModalInner
      key={props.initialTransaction?.id ?? `new-${props.defaultType ?? "expense"}`}
      {...props}
    />
  );
}

function TransactionModalInner({
  onClose,
  categories,
  initialTransaction,
  defaultType = "expense",
  onSaved,
}: TransactionModalProps) {
  const { showToast } = useToast();
  const amountInputRef = useRef<HTMLInputElement>(null);

  const initialType = initialTransaction?.type ?? defaultType;
  const firstMatch = categories.find(
    (c) => c.type === initialType && !c.isArchived
  );

  const [type, setType] = useState<"expense" | "income">(initialType);
  const [amountRaw, setAmountRaw] = useState(
    initialTransaction ? String(initialTransaction.amount) : ""
  );
  const [categoryId, setCategoryId] = useState(
    initialTransaction?.categoryId ?? firstMatch?.id ?? ""
  );
  const [occurredOn, setOccurredOn] = useState(
    initialTransaction?.occurredOn ?? getTodayDateString()
  );
  const [note, setNote] = useState(initialTransaction?.note ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isEditing = Boolean(initialTransaction);

  const visibleCategories = categories.filter(
    (c) =>
      c.type === type &&
      (!c.isArchived || c.id === initialTransaction?.categoryId)
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      amountInputRef.current?.focus();
    }, 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const handleTypeSwitch = (nextType: "expense" | "income") => {
    setType(nextType);
    const matches = categories.filter(
      (c) => c.type === nextType && !c.isArchived
    );
    if (!matches.some((c) => c.id === categoryId)) {
      setCategoryId(matches[0]?.id ?? "");
    }
  };

  const addQuickAmount = (delta: number) => {
    const current = parseDigits(amountRaw);
    setAmountRaw(String(current + delta));
    setError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const amount = parseDigits(amountRaw);
    if (amount <= 0) {
      setError("Masukkan nominal lebih dari Rp0.");
      amountInputRef.current?.focus();
      return;
    }
    if (!categoryId) {
      setError("Pilih kategori terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const endpoint = isEditing
        ? `/api/transactions/${initialTransaction!.id}`
        : "/api/transactions";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          amount,
          categoryId,
          occurredOn,
          note: note.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan transaksi");
        return;
      }

      showToast(
        isEditing
          ? "Transaksi berhasil diperbarui"
          : "Transaksi berhasil dicatat"
      );
      onSaved();
      onClose();
    } catch {
      setError("Terjadi gangguan koneksi. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col"
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-[var(--border-strong)] sm:hidden" />
        <div className="flex items-center justify-between px-5 sm:px-6 pt-4 sm:pt-5 pb-3.5 sm:pb-4 border-b border-[var(--border-soft)]">
          <div>
            <h2
              id="tx-modal-title"
              className="text-lg font-bold text-[var(--text-primary)]"
            >
              {isEditing ? "Edit Transaksi" : "Catat Transaksi"}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Isi nominal, pilih kategori, lalu simpan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            aria-label="Tutup dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 sm:px-6 py-4 sm:py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-5">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[var(--bg-subtle)] p-1.5">
            <button
              type="button"
              onClick={() => handleTypeSwitch("expense")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all cursor-pointer",
                type === "expense"
                  ? "bg-[var(--bg-card)] text-[var(--expense)] shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              <ArrowUpRight className="w-4 h-4" />
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch("income")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all cursor-pointer",
                type === "income"
                  ? "bg-[var(--bg-card)] text-[var(--income)] shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              <ArrowDownLeft className="w-4 h-4" />
              Pemasukan
            </button>
          </div>

          <div>
            <label
              htmlFor="tx-amount"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2"
            >
              Nominal
            </label>
            <div className="relative flex items-center rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-4 py-3 focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/20 transition-all">
              <span className="text-lg font-bold text-[var(--text-muted)] mr-2 select-none">
                Rp
              </span>
              <input
                ref={amountInputRef}
                id="tx-amount"
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={formatThousands(amountRaw)}
                onChange={(e) => {
                  setAmountRaw(e.target.value.replace(/\D/g, ""));
                  setError("");
                }}
                className="w-full bg-transparent text-2xl font-bold tabular-nums text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/50 focus:outline-none"
              />
              {amountRaw && (
                <button
                  type="button"
                  onClick={() => setAmountRaw("")}
                  className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] px-2 py-1 rounded-lg hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  Hapus
                </button>
              )}
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => addQuickAmount(val)}
                  className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)]/70 px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  +{val / 1000}rb
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Kategori
            </span>
            {visibleCategories.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] py-2">
                Belum ada kategori aktif untuk jenis ini.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                {visibleCategories.map((cat) => {
                  const selected = cat.id === categoryId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategoryId(cat.id);
                        setError("");
                      }}
                      className={cn(
                        "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-all cursor-pointer",
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)] shadow-xs"
                          : "border-[var(--border-soft)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                      )}
                    >
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-white"
                        style={{ backgroundColor: cat.color }}
                      >
                        <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                      </span>
                      <span className="truncate flex-1">{cat.name}</span>
                      {selected && (
                        <Check className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="tx-date"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
              >
                Tanggal
              </label>
              <input
                id="tx-date"
                type="date"
                value={occurredOn}
                onChange={(e) => setOccurredOn(e.target.value)}
                required
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
              />
            </div>
            <div>
              <label
                htmlFor="tx-note"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
              >
                Catatan (opsional)
              </label>
              <input
                id="tx-note"
                type="text"
                maxLength={160}
                placeholder="Mis. Makan siang kantor"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-[var(--expense-soft)] px-4 py-2.5 text-xs font-medium text-[var(--expense)]">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? "Menyimpan..."
                : isEditing
                  ? "Simpan Perubahan"
                  : "Simpan Transaksi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
