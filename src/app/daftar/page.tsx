import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getSessionUser } from "@/lib/session";

async function DaftarGuard() {
  const user = await getSessionUser();
  if (user) {
    redirect("/");
  }
  return <AuthForm mode="register" />;
}

export default function DaftarPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-page)]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
        </div>
      }
    >
      <DaftarGuard />
    </Suspense>
  );
}
