import { Suspense } from "react";
import { DashboardClient } from "@/components/dashboard-client";
import { getDashboardSummary, getUserCategories } from "@/lib/data";
import { getMonthRange, getTodayDateString } from "@/lib/format";
import { requireUser } from "@/lib/session";

async function DashboardLoader({
  openCreate,
}: {
  openCreate: boolean;
}) {
  const user = await requireUser();
  const range = getMonthRange(0);
  const [summary, categories] = await Promise.all([
    getDashboardSummary(user.id, { from: range.from, to: range.to }),
    getUserCategories(user.id, false),
  ]);

  return (
    <DashboardClient
      user={user}
      initialSummary={summary}
      initialCategories={categories}
      todayStr={getTodayDateString()}
      initialOpenCreate={openCreate}
    />
  );
}

async function DashboardSearchGate({
  searchParams,
}: {
  searchParams: Promise<{ catat?: string }>;
}) {
  const sp = await searchParams;
  return <DashboardLoader openCreate={sp?.catat === "1"} />;
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ catat?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-page)] p-6">
          <div className="mx-auto max-w-5xl space-y-6">
            <div className="h-12 w-56 animate-pulse rounded-2xl bg-[var(--bg-subtle)]" />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="h-28 animate-pulse rounded-3xl bg-[var(--bg-subtle)]" />
              <div className="h-28 animate-pulse rounded-3xl bg-[var(--bg-subtle)]" />
              <div className="col-span-2 sm:col-span-1 h-28 animate-pulse rounded-3xl bg-[var(--bg-subtle)]" />
            </div>
            <div className="h-72 animate-pulse rounded-3xl bg-[var(--bg-subtle)]" />
          </div>
        </div>
      }
    >
      <DashboardSearchGate searchParams={searchParams} />
    </Suspense>
  );
}
