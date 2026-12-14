const MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const MONTHS_FULL_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const DAYS_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

export function formatRupiah(amount: number): string {
  const isNegative = amount < 0;
  const abs = Math.round(Math.abs(amount));
  const formatted = new Intl.NumberFormat("id-ID").format(abs);
  return `${isNegative ? "-" : ""}Rp${formatted}`;
}

export function formatCompactRupiah(amount: number): string {
  const abs = Math.abs(amount);
  const prefix = amount < 0 ? "-" : "";
  if (abs >= 1_000_000_000) {
    return `${prefix}Rp${(abs / 1_000_000_000).toFixed(1).replace(".", ",")}M`;
  }
  if (abs >= 1_000_000) {
    const val = abs / 1_000_000;
    return `${prefix}Rp${Number.isInteger(val) ? val : val.toFixed(1).replace(".", ",")}jt`;
  }
  if (abs >= 1_000) {
    return `${prefix}Rp${Math.round(abs / 1_000)}rb`;
  }
  return `${prefix}Rp${abs}`;
}

export function formatThousands(value: string | number): string {
  const digits = String(value).replace(/\D/g, "");
  if (!digits) return "";
  return new Intl.NumberFormat("id-ID").format(Number(digits));
}

export function parseDigits(value: string): number {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayDateString(): string {
  return toDateString(new Date());
}

export function getMonthRange(offsetMonths = 0, ref = new Date()): {
  from: string;
  to: string;
  label: string;
} {
  const target = new Date(ref.getFullYear(), ref.getMonth() + offsetMonths, 1);
  const start = new Date(target.getFullYear(), target.getMonth(), 1);
  const end = new Date(target.getFullYear(), target.getMonth() + 1, 0);
  return {
    from: toDateString(start),
    to: toDateString(end),
    label: `${MONTHS_FULL_ID[target.getMonth()]} ${target.getFullYear()}`,
  };
}

export function formatShortDate(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  return `${day} ${MONTHS_ID[month] ?? ""} ${year}`;
}

export function formatDateGroupLabel(
  dateStr: string,
  todayStr = getTodayDateString()
): string {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const parsed = new Date(year, month, day);

  if (dateStr === todayStr) {
    return `Hari Ini, ${day} ${MONTHS_ID[month]} ${year}`;
  }

  const todayParts = todayStr.split("-");
  const todayDate = new Date(
    Number(todayParts[0]),
    Number(todayParts[1]) - 1,
    Number(todayParts[2])
  );
  const yesterday = new Date(todayDate);
  yesterday.setDate(todayDate.getDate() - 1);
  if (dateStr === toDateString(yesterday)) {
    return `Kemarin, ${day} ${MONTHS_ID[month]} ${year}`;
  }

  return `${DAYS_ID[parsed.getDay()]}, ${day} ${MONTHS_ID[month]} ${year}`;
}
