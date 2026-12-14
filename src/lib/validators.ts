import { z } from "zod";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const hexColorRegex = /^#[0-9a-fA-F]{6}$/;

export const createTransactionSchema = z.object({
  type: z.enum(["income", "expense"], {
    message: "Jenis transaksi harus pemasukan atau pengeluaran",
  }),
  amount: z
    .number({ message: "Nominal harus berupa angka" })
    .int("Nominal harus bilangan bulat Rupiah")
    .positive("Nominal harus lebih dari Rp0")
    .max(999_999_999_999, "Nominal terlalu besar"),
  categoryId: z.string().min(1, "Pilih kategori terlebih dahulu"),
  occurredOn: z
    .string()
    .regex(dateRegex, "Format tanggal tidak valid (YYYY-MM-DD)"),
  note: z
    .string()
    .max(160, "Catatan maksimal 160 karakter")
    .optional()
    .nullable(),
});

export const updateTransactionSchema = createTransactionSchema.partial();

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama kategori wajib diisi")
    .max(32, "Nama kategori maksimal 32 karakter"),
  type: z.enum(["income", "expense"], {
    message: "Jenis kategori harus pemasukan atau pengeluaran",
  }),
  color: z
    .string()
    .regex(hexColorRegex, "Pilih warna kategori yang valid"),
  icon: z.string().max(32).optional().nullable(),
});

export const updateCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama kategori wajib diisi")
    .max(32, "Nama kategori maksimal 32 karakter")
    .optional(),
  color: z
    .string()
    .regex(hexColorRegex, "Pilih warna kategori yang valid")
    .optional(),
  icon: z.string().max(32).optional().nullable(),
  isArchived: z.boolean().optional(),
});
