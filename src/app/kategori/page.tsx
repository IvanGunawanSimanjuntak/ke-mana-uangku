import { Suspense } from "react";
import { CategoriesClient } from "@/components/categories-client";
import { getUserCategories } from "@/lib/data";
import { requireUser } from "@/lib/session";

async function CategoriesLoader() {
  const user = await requireUser();
  const categories = await getUserCategories(user.id, true);

  return <CategoriesClient user={user} initialCategories={categories} />;
}

export default function KategoriPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-page)] p-6">
          <div className="mx-auto max-w-5xl space-y-4">
            <div className="h-10 w-48 animate-pulse rounded-2xl bg-[var(--bg-subtle)]" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="h-20 animate-pulse rounded-2xl bg-[var(--bg-subtle)]" />
              <div className="h-20 animate-pulse rounded-2xl bg-[var(--bg-subtle)]" />
              <div className="h-20 animate-pulse rounded-2xl bg-[var(--bg-subtle)]" />
            </div>
          </div>
        </div>
      }
    >
      <CategoriesLoader />
    </Suspense>
  );
}
