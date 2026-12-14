import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { getDashboardSummary, getUserCategories } from "@/lib/data";
import { getMonthRange } from "@/lib/format";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Belum masuk akun" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const currentMonth = getMonthRange(0);
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

  const from =
    fromParam && dateRegex.test(fromParam) ? fromParam : currentMonth.from;
  const to = toParam && dateRegex.test(toParam) ? toParam : currentMonth.to;

  const [summary, categories] = await Promise.all([
    getDashboardSummary(user.id, { from, to }),
    getUserCategories(user.id, false),
  ]);

  return NextResponse.json({ summary, categories });
}
