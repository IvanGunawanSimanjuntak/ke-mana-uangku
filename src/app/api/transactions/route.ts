import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull, or } from "drizzle-orm";
import { db } from "@/db";
import { categories, transactions } from "@/db/schema";
import { ensureDefaultCategories } from "@/db/seed";
import { getSessionUser } from "@/lib/session";
import { getTransactionsList } from "@/lib/data";
import { createTransactionSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Belum masuk akun" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from") || undefined;
  const to = searchParams.get("to") || undefined;
  const typeParam = searchParams.get("type");
  const type =
    typeParam === "income" || typeParam === "expense" ? typeParam : undefined;
  const categoryId = searchParams.get("categoryId") || undefined;
  const q = searchParams.get("q") || undefined;

  const data = await getTransactionsList(user.id, {
    from,
    to,
    type,
    categoryId,
    q,
  });

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Belum masuk akun" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format data tidak valid" },
      { status: 400 }
    );
  }

  const parsed = createTransactionSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Input tidak valid";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  await ensureDefaultCategories();

  const { type, amount, categoryId, occurredOn, note } = parsed.data;

  const [category] = await db
    .select()
    .from(categories)
    .where(
      and(
        eq(categories.id, categoryId),
        or(isNull(categories.userId), eq(categories.userId, user.id))
      )
    )
    .limit(1);

  if (!category) {
    return NextResponse.json(
      { error: "Kategori tidak ditemukan" },
      { status: 404 }
    );
  }

  if (category.type !== type) {
    return NextResponse.json(
      { error: "Kategori tidak sesuai dengan jenis transaksi" },
      { status: 400 }
    );
  }

  const now = new Date();
  const id = crypto.randomUUID();
  const trimmedNote = note?.trim() ? note.trim() : null;

  await db.insert(transactions).values({
    id,
    userId: user.id,
    categoryId,
    type,
    amount,
    note: trimmedNote,
    occurredOn,
    createdAt: now,
    updatedAt: now,
  });

  return NextResponse.json(
    {
      transaction: {
        id,
        categoryId,
        categoryName: category.name,
        categoryColor: category.color,
        categoryIcon: category.icon,
        type,
        amount,
        note: trimmedNote,
        occurredOn,
        createdAt: now.getTime(),
      },
    },
    { status: 201 }
  );
}
