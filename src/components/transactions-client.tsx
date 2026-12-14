"use client";

import { useCallback, useRef, useState } from "react";
import {
  Calendar,
  Filter,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { CategoryDTO, TransactionDTO } from "@/lib/data";
import { CategoryIcon } from "@/lib/category-icons";
import {
  formatDateGroupLabel,
  formatRupiah,
  getMonthRange,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { AppShell } from "./app-shell";
import { TransactionModal } from "./transaction-modal";
import { useToast } from "./toast-provider";

type PeriodMode = "this-month" | "last-month" | "all" | "custom";

interface TransactionsClientProps {
  user: {
    id: string;
    name: string;
    email: string;
  };
  initialTransactions: TransactionDTO[];
  initialTotalIncome: number;
  initialTotalExpense: number;
  categories: CategoryDTO[];
  initialFrom: string;
  initialTo: string;
  todayStr: string;
}

export function TransactionsClient({
  user,
  initialTransactions,
  initialTotalIncome,
  initialTotalExpense,
  categories,
  initialFrom,
  initialTo,
  todayStr,
}: TransactionsClientProps) {
  const { showToast } = useToast();

  const [transactions, setTransactions] =
    useState<TransactionDTO[]>(initialTransactions);
  const [totalIncome, setTotalIncome] = useState(initialTotalIncome);
  const [totalExpense, setTotalExpense] = useState(initialTotalExpense);
  const [loading, setLoading] = useState(false);

  const [period, setPeriod] = useState<PeriodMode>("this-month");
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [typeFilter, setTypeFilter] = useState<"all" | "expense" | "income">(
    "all"
  );
  const [categoryId, setCategoryId] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<TransactionDTO | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchList = useCallback(
    async (params: {
      from?: string;
      to?: string;
      type?: "all" | "expense" | "income";
      categoryId?: string;
      q?: string;
    }) => {
      setLoading(true);
      try {
        const qs = new URLSearchParams();
        if (params.from) qs.set("from", params.from);
        if (params.to) qs.set("to", params.to);
        if (params.type && params.type !== "all") qs.set("type", params.type);
        if (params.categoryId) qs.set("categoryId", params.categoryId);
        if (params.q?.trim()) qs.set("q", params.q.trim());

        const res = await fetch(`/api/transactions?${qs.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        setTransactions(data.transactions);
        setTotalIncome(data.totalIncome);
        setTotalExpense(data.totalExpense);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const refreshWith = useCallback(
    (overrides?: {
      period?: PeriodMode;
      from?: string;
      to?: string;
      type?: "all" | "expense" | "income";
      categoryId?: string;
      q?: string;
    }) => {
      const nextPeriod = overrides?.period ?? period;
      const nextFrom = overrides?.from ?? from;
      const nextTo = overrides?.to ?? to;
      const nextType = overrides?.type ?? typeFilter;
      const nextCat = overrides?.categoryId ?? categoryId;
      const nextQ = overrides?.q ?? search;

      fetchList({
        from: nextPeriod === "all" ? undefined : nextFrom,
        to: nextPeriod === "all" ? undefined : nextTo,
        type: nextType,
        categoryId: nextCat,
        q: nextQ,
      });
    },
    [fetchList, period, from, to, typeFilter, categoryId, search]
  );

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      refreshWith({ q: value });
    }, 250);
  };

  const handlePeriodChange = (next: PeriodMode) => {
    setPeriod(next);
    if (next === "this-month") {
      const r = getMonthRange(0);
      setFrom(r.from);
      setTo(r.to);
      refreshWith({ period: next, from: r.from, to: r.to });
    } else if (next === "last-month") {
      const r = getMonthRange(-1);
      setFrom(r.from);
      setTo(r.to);
      refreshWith({ period: next, from: r.from, to: r.to });
    } else if (next === "all") {
      refreshWith({ period: next });
    } else {
      refreshWith({ period: next });
    }
  };

  const handleDelete = async (tx: TransactionDTO) => {
    setDeletingId(tx.id);
    try {
      const res = await fetch(`/api/transactions/${tx.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Gagal menghapus transaksi", "error");
        return;
      }
      showToast("Transaksi dihapus");
      refreshWith();
    } finally {
      setDeletingId(null);
    }
  };

  const grouped: Array<{ date: string; items: TransactionDTO[] }> = [];
  for (const tx of transactions) {
    const last = grouped[grouped.length - 1];
    if (last && last.date === tx.occurredOn) {
      last.items.push(tx);
    } else {
      grouped.push({ date: tx.occurredOn, items: [tx] });
    }
  }

  const filterableCategories = categories.filter((c) =>
    typeFilter === "all" ? true : c.type === typeFilter
  );

  return (
    <AppShell
      user={user}
      onQuickAdd={() => {
        setEditingTx(null);
        setModalOpen(true);
      }}
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Riwayat Transaksi
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Cari, tinjau, ubah, atau rapikan catatan keuanganmu
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingTx(null);
              setModalOpen(true);
            }}
            className="hidden sm:inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Catat Transaksi
          </button>
        </div>

        {/* Filters Card */}
        <section className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-4 sm:p-5 shadow-xs space-y-3.5">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Cari catatan atau nama kategori..."
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] pl-10 pr-9 py-2.5 min-h-[44px] text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Category filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[var(--text-muted)] shrink-0 hidden sm:block" />
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  refreshWith({ categoryId: e.target.value });
                }}
                aria-label="Filter kategori"
                className="w-full md:w-48 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2.5 min-h-[44px] text-base sm:text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              >
                <option value="">Semua Kategori</option>
                {filterableCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type === "income" ? "Masuk" : "Keluar"})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-1">
            {/* Period pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
              {(
                [
                  { id: "this-month", label: "Bulan Ini" },
                  { id: "last-month", label: "Bulan Lalu" },
                  { id: "all", label: "Semua Waktu" },
                  { id: "custom", label: "Rentang" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePeriodChange(item.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 sm:py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                    period === item.id
                      ? "bg-[var(--accent)] text-white"
                      : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {item.id === "custom" && <Calendar className="w-3.5 h-3.5" />}
                  {item.label}
                </button>
              ))}
            </div>

            {/* Type filter */}
            <div className="grid grid-cols-3 sm:inline-flex rounded-xl bg-[var(--bg-subtle)] p-1">
              {(
                [
                  { id: "all", label: "Semua" },
                  { id: "expense", label: "Keluar" },
                  { id: "income", label: "Masuk" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTypeFilter(t.id);
                    setCategoryId("");
                    refreshWith({ type: t.id, categoryId: "" });
                  }}
                  className={cn(
                    "rounded-lg px-3 py-1.5 sm:py-1 text-xs font-semibold transition-all cursor-pointer text-center",
                    typeFilter === t.id
                      ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {period === "custom" && (
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 pt-2 border-t border-[var(--border-soft)]">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                <span className="text-[11px] sm:text-xs text-[var(--text-muted)]">Dari</span>
                <input
                  type="date"
                  value={from}
                  onChange={(e) => {
                    setFrom(e.target.value);
                    refreshWith({ from: e.target.value });
                  }}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 min-h-[42px] text-base sm:text-xs text-[var(--text-primary)]"
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                <span className="text-[11px] sm:text-xs text-[var(--text-muted)]">Sampai</span>
                <input
                  type="date"
                  value={to}
                  onChange={(e) => {
                    setTo(e.target.value);
                    refreshWith({ to: e.target.value });
                  }}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 min-h-[42px] text-base sm:text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>
          )}
        </section>

        {/* Filtered Totals */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3.5 sm:px-4 py-3">
            <p className="text-[11px] font-medium text-[var(--text-muted)]">
              Pemasukan
            </p>
            <p className="mt-0.5 text-sm sm:text-base font-bold tabular-nums text-[var(--income)] truncate">
              {formatRupiah(totalIncome)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3.5 sm:px-4 py-3">
            <p className="text-[11px] font-medium text-[var(--text-muted)]">
              Pengeluaran
            </p>
            <p className="mt-0.5 text-sm sm:text-base font-bold tabular-nums text-[var(--expense)] truncate">
              {formatRupiah(totalExpense)}
            </p>
          </div>
          <div className="col-span-2 sm:col-span-1 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3.5 sm:px-4 py-3">
            <p className="text-[11px] font-medium text-[var(--text-muted)]">
              Selisih ({transactions.length} transaksi)
            </p>
            <p className="mt-0.5 text-sm sm:text-base font-bold tabular-nums text-[var(--text-primary)]">
              {formatRupiah(totalIncome - totalExpense)}
            </p>
          </div>
        </div>

        {/* Transactions List */}
        <section
          className={cn(
            "space-y-5 transition-opacity",
            loading && "opacity-60"
          )}
        >
          {grouped.length === 0 ? (
            <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-10 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Tidak ada transaksi yang cocok
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Coba ubah filter periode, kategori, atau kata kunci pencarian.
              </p>
            </div>
          ) : (
            grouped.map((group) => (
              <div key={group.date}>
                <p className="mb-2 px-1 text-xs font-semibold text-[var(--text-muted)]">
                  {formatDateGroupLabel(group.date, todayStr)}
                </p>
                <div className="divide-y divide-[var(--border-soft)] rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] shadow-2xs overflow-hidden">
                  {group.items.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 hover:bg-[var(--bg-subtle)]/35 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTx(tx);
                          setModalOpen(true);
                        }}
                        className="flex flex-1 items-center gap-3.5 min-w-0 text-left cursor-pointer"
                      >
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                          style={{ backgroundColor: tx.categoryColor }}
                        >
                          <CategoryIcon
                            name={tx.categoryIcon}
                            className="w-4 h-4"
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                            {tx.note || tx.categoryName}
                          </p>
                          <p className="text-xs text-[var(--text-muted)]">
                            {tx.categoryName}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                        <span
                          className={cn(
                            "text-sm sm:text-base font-bold tabular-nums mr-0.5",
                            tx.type === "income"
                              ? "text-[var(--income)]"
                              : "text-[var(--expense)]"
                          )}
                        >
                          {tx.type === "income" ? "+" : "-"}
                          {formatRupiah(tx.amount)}
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingTx(tx);
                            setModalOpen(true);
                          }}
                          aria-label="Edit transaksi"
                          className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(tx)}
                          disabled={deletingId === tx.id}
                          aria-label="Hapus transaksi"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--expense-soft)] hover:text-[var(--expense)] transition-colors disabled:opacity-40 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </section>
      </div>

      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        categories={categories}
        initialTransaction={editingTx}
        onSaved={() => refreshWith()}
      />
    </AppShell>
  );
}
