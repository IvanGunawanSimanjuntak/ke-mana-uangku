import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull, or } from "drizzle-orm";
import { db } from "@/db";
import { categories, transactions } from "@/db/schema";
import { getSessionUser } from "@/lib/session";
import { updateTransactionSchema } from "@/lib/validators";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Belum masuk akun" }, { status: 401 });
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format data tidak valid" },
      { status: 400 }
    );
  }

  const parsed = updateTransactionSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Input tidak valid";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.id, id), eq(transactions.userId, user.id)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Transaksi tidak ditemukan" },
      { status: 404 }
    );
  }

  const nextType = parsed.data.type ?? existing.type;
  const nextCategoryId = parsed.data.categoryId ?? existing.categoryId;

  const [category] = await db
    .select()
    .from(categories)
    .where(
      and(
        eq(categories.id, nextCategoryId),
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

  if (category.type !== nextType) {
    return NextResponse.json(
      { error: "Kategori tidak sesuai dengan jenis transaksi" },
      { status: 400 }
    );
  }

  const nextNote =
    parsed.data.note !== undefined
      ? parsed.data.note?.trim() || null
      : existing.note;

  const now = new Date();
  await db
    .update(transactions)
    .set({
      type: nextType,
      categoryId: nextCategoryId,
      amount: parsed.data.amount ?? existing.amount,
      occurredOn: parsed.data.occurredOn ?? existing.occurredOn,
      note: nextNote,
      updatedAt: now,
    })
    .where(and(eq(transactions.id, id), eq(transactions.userId, user.id)));

  return NextResponse.json({
    transaction: {
      id,
      categoryId: nextCategoryId,
      categoryName: category.name,
      categoryColor: category.color,
      categoryIcon: category.icon,
      type: nextType,
      amount: parsed.data.amount ?? existing.amount,
      note: nextNote,
      occurredOn: parsed.data.occurredOn ?? existing.occurredOn,
      createdAt: existing.createdAt.getTime(),
    },
  });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Belum masuk akun" }, { status: 401 });
  }

  const { id } = await context.params;

  const [existing] = await db
    .select({ id: transactions.id })
    .from(transactions)
    .where(and(eq(transactions.id, id), eq(transactions.userId, user.id)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Transaksi tidak ditemukan" },
      { status: 404 }
    );
  }

  await db
    .delete(transactions)
    .where(and(eq(transactions.id, id), eq(transactions.userId, user.id)));

  return NextResponse.json({ ok: true });
}
