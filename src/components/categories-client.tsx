"use client";

import { useState, type FormEvent } from "react";
import {
  Check,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  X,
} from "lucide-react";
import type { CategoryDTO } from "@/lib/data";
import {
  CATEGORY_COLOR_OPTIONS,
  CATEGORY_ICON_OPTIONS,
  CategoryIcon,
} from "@/lib/category-icons";
import { cn } from "@/lib/utils";
import { AppShell } from "./app-shell";
import { useToast } from "./toast-provider";

interface CategoriesClientProps {
  user: {
    id: string;
    name: string;
    email: string;
  };
  initialCategories: CategoryDTO[];
}

export function CategoriesClient({
  user,
  initialCategories,
}: CategoriesClientProps) {
  const { showToast } = useToast();

  const [categories, setCategories] =
    useState<CategoryDTO[]>(initialCategories);
  const [activeTab, setActiveTab] = useState<"expense" | "income">("expense");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryDTO | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState<"expense" | "income">("expense");
  const [color, setColor] = useState(CATEGORY_COLOR_OPTIONS[0]);
  const [icon, setIcon] = useState(CATEGORY_ICON_OPTIONS[0].key);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const reloadCategories = async () => {
    const res = await fetch("/api/categories");
    if (!res.ok) return;
    const data = await res.json();
    setCategories(data.categories);
  };

  const openCreate = () => {
    setEditingCat(null);
    setName("");
    setType(activeTab);
    setColor(CATEGORY_COLOR_OPTIONS[0]);
    setIcon(activeTab === "expense" ? "utensils" : "wallet");
    setError("");
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryDTO) => {
    setEditingCat(cat);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color);
    setIcon(cat.icon || "tag");
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Nama kategori wajib diisi.");
      return;
    }
    setSaving(true);
    setError("");

    try {
      const endpoint = editingCat
        ? `/api/categories/${editingCat.id}`
        : "/api/categories";
      const method = editingCat ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingCat ? { name: name.trim(), color, icon } : { name: name.trim(), type, color, icon }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan kategori");
        return;
      }
      showToast(
        editingCat ? "Kategori diperbarui" : "Kategori baru ditambahkan"
      );
      setModalOpen(false);
      await reloadCategories();
    } catch {
      setError("Gangguan koneksi. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async (cat: CategoryDTO) => {
    setTogglingId(cat.id);
    try {
      const res = await fetch(`/api/categories/${cat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: !cat.isArchived }),
      });
      if (!res.ok) {
        showToast("Gagal mengubah status kategori", "error");
        return;
      }
      showToast(
        cat.isArchived
          ? `Kategori "${cat.name}" ditampilkan kembali`
          : `Kategori "${cat.name}" disembunyikan`
      );
      await reloadCategories();
    } finally {
      setTogglingId(null);
    }
  };

  const filtered = categories.filter((c) => c.type === activeTab);
  const activeList = filtered.filter((c) => !c.isArchived);
  const archivedList = filtered.filter((c) => c.isArchived);

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Kelola Kategori
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Tambah kategori kustom atau sembunyikan kategori yang jarang dipakai
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Kategori
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-1.5 shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab("expense")}
            className={cn(
              "rounded-xl px-5 py-2 text-sm font-semibold transition-all cursor-pointer",
              activeTab === "expense"
                ? "bg-[var(--accent)] text-white shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("income")}
            className={cn(
              "rounded-xl px-5 py-2 text-sm font-semibold transition-all cursor-pointer",
              activeTab === "income"
                ? "bg-[var(--accent)] text-white shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            Pemasukan
          </button>
        </div>

        {/* Active Categories */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Kategori Aktif ({activeList.length})
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeList.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-4 shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: cat.color }}
                  >
                    <CategoryIcon name={cat.icon} className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {cat.name}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {cat.isSystem ? "Bawaan" : "Kustom"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {!cat.isSystem && (
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      title="Edit kategori"
                      aria-label={`Edit ${cat.name}`}
                      className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleArchive(cat)}
                    disabled={togglingId === cat.id}
                    title="Sembunyikan dari form"
                    aria-label={`Sembunyikan ${cat.name}`}
                    className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    <EyeOff className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Archived Categories */}
        {archivedList.length > 0 && (
          <section className="space-y-3 pt-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Disembunyikan ({archivedList.length})
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Riwayat transaksi lama tetap aman. Aktifkan kembali kapan saja.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {archivedList.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/40 p-4 opacity-80"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white grayscale-[30%]"
                      style={{ backgroundColor: cat.color }}
                    >
                      <CategoryIcon name={cat.icon} className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text-secondary)]">
                        {cat.name}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Disembunyikan
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleArchive(cat)}
                    disabled={togglingId === cat.id}
                    title="Tampilkan kembali"
                    aria-label={`Tampilkan ${cat.name}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Tampilkan
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Create / Edit Category Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-[2px] p-0 sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col"
          >
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-[var(--border-strong)] sm:hidden" />
            <div className="flex items-center justify-between px-5 sm:px-6 pt-4 sm:pt-5 pb-3.5 sm:pb-4 border-b border-[var(--border-soft)]">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                {editingCat ? "Edit Kategori" : "Kategori Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="overflow-y-auto p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-5">
              {!editingCat && (
                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[var(--bg-subtle)] p-1.5">
                  <button
                    type="button"
                    onClick={() => setType("expense")}
                    className={cn(
                      "rounded-xl py-2 text-xs font-semibold transition-all cursor-pointer",
                      type === "expense"
                        ? "bg-[var(--bg-card)] text-[var(--expense)] shadow-xs"
                        : "text-[var(--text-secondary)]"
                    )}
                  >
                    Pengeluaran
                  </button>
                  <button
                    type="button"
                    onClick={() => setType("income")}
                    className={cn(
                      "rounded-xl py-2 text-xs font-semibold transition-all cursor-pointer",
                      type === "income"
                        ? "bg-[var(--bg-card)] text-[var(--income)] shadow-xs"
                        : "text-[var(--text-secondary)]"
                    )}
                  >
                    Pemasukan
                  </button>
                </div>
              )}

              <div>
                <label
                  htmlFor="cat-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                >
                  Nama Kategori
                </label>
                <input
                  id="cat-name"
                  type="text"
                  maxLength={32}
                  placeholder="Mis. Kopi & Jajan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  required
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  Warna Grafik
                </span>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_COLOR_OPTIONS.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => setColor(swatch)}
                      aria-label={`Pilih warna ${swatch}`}
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full transition-transform cursor-pointer",
                        color === swatch &&
                          "ring-2 ring-offset-2 ring-[var(--text-primary)] scale-110"
                      )}
                      style={{ backgroundColor: swatch }}
                    >
                      {color === swatch && (
                        <Check className="w-4 h-4 text-white" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  Ikon
                </span>
                <div className="grid grid-cols-4 min-[380px]:grid-cols-6 sm:grid-cols-8 gap-2">
                  {CATEGORY_ICON_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      title={opt.label}
                      onClick={() => setIcon(opt.key)}
                      className={cn(
                        "flex h-10 w-full items-center justify-center rounded-xl border transition-all cursor-pointer",
                        icon === opt.key
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border-soft)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                      )}
                    >
                      <CategoryIcon name={opt.key} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-[var(--expense-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--expense)]">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[var(--border-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--accent-hover)] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
