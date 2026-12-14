import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull, or } from "drizzle-orm";
import { db } from "@/db";
import { archivedSystemCategories, categories } from "@/db/schema";
import { getSessionUser } from "@/lib/session";
import { updateCategorySchema } from "@/lib/validators";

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

  const parsed = updateCategorySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Input tidak valid";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const [category] = await db
    .select()
    .from(categories)
    .where(
      and(
        eq(categories.id, id),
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

  const isSystem = category.userId === null;

  if (isSystem) {
    // System category: only allow per-user hide/unhide
    if (parsed.data.isArchived === undefined) {
      return NextResponse.json(
        { error: "Kategori bawaan hanya bisa disembunyikan atau ditampilkan" },
        { status: 400 }
      );
    }
    if (parsed.data.isArchived) {
      await db
        .insert(archivedSystemCategories)
        .values({ userId: user.id, categoryId: id })
        .onConflictDoNothing();
    } else {
      await db
        .delete(archivedSystemCategories)
        .where(
          and(
            eq(archivedSystemCategories.userId, user.id),
            eq(archivedSystemCategories.categoryId, id)
          )
        );
    }

    return NextResponse.json({
      category: {
        id: category.id,
        name: category.name,
        type: category.type,
        color: category.color,
        icon: category.icon,
        isSystem: true,
        isArchived: parsed.data.isArchived,
      },
    });
  }

  const nextName = parsed.data.name ?? category.name;
  const nextColor = parsed.data.color ?? category.color;
  const nextIcon =
    parsed.data.icon !== undefined ? parsed.data.icon : category.icon;
  const nextArchived =
    parsed.data.isArchived !== undefined
      ? parsed.data.isArchived
      : category.isArchived;

  await db
    .update(categories)
    .set({
      name: nextName,
      color: nextColor,
      icon: nextIcon,
      isArchived: nextArchived,
    })
    .where(and(eq(categories.id, id), eq(categories.userId, user.id)));

  return NextResponse.json({
    category: {
      id: category.id,
      name: nextName,
      type: category.type,
      color: nextColor,
      icon: nextIcon,
      isSystem: false,
      isArchived: nextArchived,
    },
  });
}
