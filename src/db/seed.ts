import { isNull } from "drizzle-orm";
import { db } from "./index";
import { categories } from "./schema";

export const DEFAULT_CATEGORIES: Array<{
  id: string;
  name: string;
  type: "expense" | "income";
  color: string;
  icon: string;
}> = [
  // Expense categories (sesuai PRD + warna nyaman)
  {
    id: "sys-exp-makan",
    name: "Makan/Minum",
    type: "expense",
    color: "#E07A5F",
    icon: "utensils",
  },
  {
    id: "sys-exp-transport",
    name: "Transportasi",
    type: "expense",
    color: "#3D85C6",
    icon: "car",
  },
  {
    id: "sys-exp-belanja",
    name: "Belanja",
    type: "expense",
    color: "#8E6CC8",
    icon: "shopping-bag",
  },
  {
    id: "sys-exp-tagihan",
    name: "Tagihan",
    type: "expense",
    color: "#D99B26",
    icon: "receipt",
  },
  {
    id: "sys-exp-hiburan",
    name: "Hiburan",
    type: "expense",
    color: "#D9608E",
    icon: "gamepad-2",
  },
  {
    id: "sys-exp-kesehatan",
    name: "Kesehatan",
    type: "expense",
    color: "#2A9D8F",
    icon: "heart-pulse",
  },
  {
    id: "sys-exp-lainnya",
    name: "Lainnya",
    type: "expense",
    color: "#6E7781",
    icon: "ellipsis",
  },
  // Income categories
  {
    id: "sys-inc-gaji",
    name: "Gaji",
    type: "income",
    color: "#157A5E",
    icon: "wallet",
  },
  {
    id: "sys-inc-bonus",
    name: "Bonus & Hadiah",
    type: "income",
    color: "#3B8B5C",
    icon: "gift",
  },
  {
    id: "sys-inc-sampingan",
    name: "Usaha/Sampingan",
    type: "income",
    color: "#2E8B8B",
    icon: "briefcase",
  },
  {
    id: "sys-inc-lainnya",
    name: "Pemasukan Lain",
    type: "income",
    color: "#6E7781",
    icon: "plus-circle",
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureDefaultCategories(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const existing = await db
        .select({ id: categories.id })
        .from(categories)
        .where(isNull(categories.userId));

      const existingIds = new Set(existing.map((row) => row.id));
      const missing = DEFAULT_CATEGORIES.filter(
        (cat) => !existingIds.has(cat.id)
      );

      if (missing.length > 0) {
        const now = new Date();
        await db.insert(categories).values(
          missing.map((cat) => ({
            id: cat.id,
            userId: null,
            name: cat.name,
            type: cat.type,
            color: cat.color,
            icon: cat.icon,
            isArchived: false,
            createdAt: now,
          }))
        );
      }
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
