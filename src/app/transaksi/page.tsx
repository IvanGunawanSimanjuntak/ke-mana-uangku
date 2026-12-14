import { Suspense } from "react";
import { TransactionsClient } from "@/components/transactions-client";
import { getTransactionsList, getUserCategories } from "@/lib/data";
import { getMonthRange, getTodayDateString } from "@/lib/format";
import { requireUser } from "@/lib/session";

async function TransactionsLoader() {
  const user = await requireUser();
  const range = getMonthRange(0);

  const [txData, categories] = await Promise.all([
    getTransactionsList(user.id, { from: range.from, to: range.to }),
    getUserCategories(user.id, true),
  ]);

  return (
    <TransactionsClient
      user={user}
      initialTransactions={txData.transactions}
      initialTotalIncome={txData.totalIncome}
      initialTotalExpense={txData.totalExpense}
      categories={categories}
      initialFrom={range.from}
      initialTo={range.to}
      todayStr={getTodayDateString()}
    />
  );
}

export default function TransaksiPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-page)] p-6">
          <div className="mx-auto max-w-5xl space-y-4">
            <div className="h-10 w-52 animate-pulse rounded-2xl bg-[var(--bg-subtle)]" />
            <div className="h-32 animate-pulse rounded-3xl bg-[var(--bg-subtle)]" />
            <div className="h-64 animate-pulse rounded-3xl bg-[var(--bg-subtle)]" />
          </div>
        </div>
      }
    >
      <TransactionsLoader />
    </Suspense>
  );
}
