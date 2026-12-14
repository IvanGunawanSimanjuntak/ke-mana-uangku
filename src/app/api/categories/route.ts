import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { ensureDefaultCategories } from "@/db/seed";
import { getSessionUser } from "@/lib/session";
import { getUserCategories } from "@/lib/data";
import { createCategorySchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Belum masuk akun" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const includeArchived = searchParams.get("includeArchived") !== "false";

  const list = await getUserCategories(user.id, includeArchived);
  return NextResponse.json({ categories: list });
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

  const parsed = createCategorySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Input tidak valid";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  await ensureDefaultCategories();

  const existing = await getUserCategories(user.id, true);
  const duplicate = existing.find(
    (c) =>
      c.type === parsed.data.type &&
      c.name.toLowerCase() === parsed.data.name.toLowerCase()
  );
  if (duplicate) {
    return NextResponse.json(
      { error: `Kategori "${parsed.data.name}" sudah ada` },
      { status: 409 }
    );
  }

  const id = `cat-${crypto.randomUUID()}`;
  const now = new Date();
  const icon = parsed.data.icon?.trim() || "tag";

  await db.insert(categories).values({
    id,
    userId: user.id,
    name: parsed.data.name,
    type: parsed.data.type,
    color: parsed.data.color,
    icon,
    isArchived: false,
    createdAt: now,
  });

  return NextResponse.json(
    {
      category: {
        id,
        name: parsed.data.name,
        type: parsed.data.type,
        color: parsed.data.color,
        icon,
        isSystem: false,
        isArchived: false,
      },
    },
    { status: 201 }
  );
}
