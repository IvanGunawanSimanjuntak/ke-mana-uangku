import {
  Briefcase,
  Car,
  Coffee,
  Ellipsis,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  PiggyBank,
  Plane,
  PlusCircle,
  Receipt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
  Utensils,
  Wallet,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  utensils: Utensils,
  car: Car,
  "shopping-bag": ShoppingBag,
  receipt: Receipt,
  "gamepad-2": Gamepad2,
  "heart-pulse": HeartPulse,
  ellipsis: Ellipsis,
  wallet: Wallet,
  gift: Gift,
  briefcase: Briefcase,
  "plus-circle": PlusCircle,
  coffee: Coffee,
  home: Home,
  "graduation-cap": GraduationCap,
  plane: Plane,
  smartphone: Smartphone,
  sparkles: Sparkles,
  "piggy-bank": PiggyBank,
  tag: Tag,
};

export const CATEGORY_ICON_OPTIONS: Array<{ key: string; label: string }> = [
  { key: "utensils", label: "Makan" },
  { key: "coffee", label: "Kopi" },
  { key: "car", label: "Transport" },
  { key: "shopping-bag", label: "Belanja" },
  { key: "receipt", label: "Tagihan" },
  { key: "home", label: "Rumah" },
  { key: "heart-pulse", label: "Kesehatan" },
  { key: "gamepad-2", label: "Hiburan" },
  { key: "graduation-cap", label: "Belajar" },
  { key: "plane", label: "Liburan" },
  { key: "smartphone", label: "Pulsa/Data" },
  { key: "wallet", label: "Gaji" },
  { key: "briefcase", label: "Usaha" },
  { key: "gift", label: "Hadiah" },
  { key: "piggy-bank", label: "Tabungan" },
  { key: "sparkles", label: "Lainnya" },
];

export const CATEGORY_COLOR_OPTIONS = [
  "#E07A5F",
  "#3D85C6",
  "#8E6CC8",
  "#D99B26",
  "#D9608E",
  "#2A9D8F",
  "#157A5E",
  "#4F8A5B",
  "#C86D51",
  "#5B7C99",
  "#A67B5B",
  "#6E7781",
];

export function CategoryIcon({
  name,
  className = "w-4 h-4",
}: {
  name?: string | null;
  className?: string;
}) {
  const Icon = (name && ICON_MAP[name]) || Tag;
  return <Icon className={className} aria-hidden="true" />;
}
