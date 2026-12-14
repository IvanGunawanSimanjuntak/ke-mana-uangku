import { and, desc, eq, gte, isNull, lte, or } from "drizzle-orm";
import { db } from "@/db";
import { ensureDefaultCategories } from "@/db/seed";
import {
  archivedSystemCategories,
  categories,
  transactions,
} from "@/db/schema";

export interface CategoryDTO {
  id: string;
  name: string;
  type: "income" | "expense";
  color: string;
  icon: string | null;
  isSystem: boolean;
  isArchived: boolean;
}

export interface TransactionDTO {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string | null;
  type: "income" | "expense";
  amount: number;
  note: string | null;
  occurredOn: string;
  createdAt: number;
}

export interface CategoryBreakdownItem {
  categoryId: string;
  name: string;
  color: string;
  icon: string | null;
  total: number;
  count: number;
  percentage: number;
}

export interface DashboardSummaryDTO {
  from: string;
  to: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
  topExpenseCategory: CategoryBreakdownItem | null;
  expenseByCategory: CategoryBreakdownItem[];
  recentTransactions: TransactionDTO[];
}

export async function getUserCategories(
  userId: string,
  includeArchived = true
): Promise<CategoryDTO[]> {
  await ensureDefaultCategories();

  const [allCats, hiddenSys] = await Promise.all([
    db
      .select()
      .from(categories)
      .where(or(isNull(categories.userId), eq(categories.userId, userId)))
      .orderBy(categories.createdAt),
    db
      .select({ categoryId: archivedSystemCategories.categoryId })
      .from(archivedSystemCategories)
      .where(eq(archivedSystemCategories.userId, userId)),
  ]);

  const hiddenSet = new Set(hiddenSys.map((h) => h.categoryId));

  const mapped: CategoryDTO[] = allCats.map((cat) => {
    const isSystem = cat.userId === null;
    const isArchived = isSystem ? hiddenSet.has(cat.id) : cat.isArchived;
    return {
      id: cat.id,
      name: cat.name,
      type: cat.type,
      color: cat.color,
      icon: cat.icon,
      isSystem,
      isArchived,
    };
  });

  if (!includeArchived) {
    return mapped.filter((c) => !c.isArchived);
  }
  return mapped;
}

export async function getTransactionsList(
  userId: string,
  filters: {
    from?: string;
    to?: string;
    type?: "income" | "expense";
    categoryId?: string;
    q?: string;
  } = {}
): Promise<{
  transactions: TransactionDTO[];
  totalIncome: number;
  totalExpense: number;
}> {
  await ensureDefaultCategories();

  const conditions = [eq(transactions.userId, userId)];
  if (filters.from) {
    conditions.push(gte(transactions.occurredOn, filters.from));
  }
  if (filters.to) {
    conditions.push(lte(transactions.occurredOn, filters.to));
  }
  if (filters.type) {
    conditions.push(eq(transactions.type, filters.type));
  }
  if (filters.categoryId) {
    conditions.push(eq(transactions.categoryId, filters.categoryId));
  }

  const rows = await db
    .select({
      id: transactions.id,
      categoryId: transactions.categoryId,
      categoryName: categories.name,
      categoryColor: categories.color,
      categoryIcon: categories.icon,
      type: transactions.type,
      amount: transactions.amount,
      note: transactions.note,
      occurredOn: transactions.occurredOn,
      createdAt: transactions.createdAt,
    })
    .from(transactions)
    .innerJoin(categories, eq(transactions.categoryId, categories.id))
    .where(and(...conditions))
    .orderBy(desc(transactions.occurredOn), desc(transactions.createdAt));

  const keyword = filters.q?.trim().toLowerCase();
  const filtered = keyword
    ? rows.filter(
        (r) =>
          (r.note ?? "").toLowerCase().includes(keyword) ||
          r.categoryName.toLowerCase().includes(keyword)
      )
    : rows;

  let totalIncome = 0;
  let totalExpense = 0;
  const list: TransactionDTO[] = filtered.map((r) => {
    if (r.type === "income") totalIncome += r.amount;
    else totalExpense += r.amount;
    return {
      ...r,
      createdAt: r.createdAt.getTime(),
    };
  });

  return { transactions: list, totalIncome, totalExpense };
}

export async function getDashboardSummary(
  userId: string,
  range: { from: string; to: string }
): Promise<DashboardSummaryDTO> {
  const { transactions: list, totalIncome, totalExpense } =
    await getTransactionsList(userId, { from: range.from, to: range.to });

  const grouped = new Map<
    string,
    {
      categoryId: string;
      name: string;
      color: string;
      icon: string | null;
      total: number;
      count: number;
    }
  >();

  for (const tx of list) {
    if (tx.type !== "expense") continue;
    const prev = grouped.get(tx.categoryId);
    if (prev) {
      prev.total += tx.amount;
      prev.count += 1;
    } else {
      grouped.set(tx.categoryId, {
        categoryId: tx.categoryId,
        name: tx.categoryName,
        color: tx.categoryColor,
        icon: tx.categoryIcon,
        total: tx.amount,
        count: 1,
      });
    }
  }

  const expenseByCategory: CategoryBreakdownItem[] = Array.from(grouped.values())
    .sort((a, b) => b.total - a.total)
    .map((item) => ({
      ...item,
      percentage:
        totalExpense > 0
          ? Math.round((item.total / totalExpense) * 1000) / 10
          : 0,
    }));

  return {
    from: range.from,
    to: range.to,
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    transactionCount: list.length,
    topExpenseCategory: expenseByCategory[0] ?? null,
    expenseByCategory,
    recentTransactions: list.slice(0, 8),
  };
}
