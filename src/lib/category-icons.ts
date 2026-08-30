import {
  BadgeCheck,
  Boxes,
  CircleDollarSign,
  Crown,
  Landmark,
  Mail,
  Megaphone,
  Star,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { Category } from "@/lib/site-data";

const categoryIcons: Array<{ terms: string[]; icon: LucideIcon }> = [
  { terms: ["subscription", "সাবস্ক্রিপশন"], icon: Crown },
  { terms: ["service", "সার্ভিস", "design", "ডিজাইন"], icon: Sparkles },
  { terms: ["email", "ইমেইল", "mail"], icon: Mail },
  { terms: ["social", "সোশ্যাল"], icon: Users },
  { terms: ["ads", "advert", "বিজ্ঞাপন"], icon: Megaphone },
  { terms: ["review", "রিভিউ"], icon: Star },
  { terms: ["bank", "ব্যাংক"], icon: Landmark },
  { terms: ["account", "অ্যাকাউন্ট"], icon: BadgeCheck },
  { terms: ["payment", "পেমেন্ট"], icon: CircleDollarSign },
];

export function iconForCategory(category: Pick<Category, "name" | "slug">): LucideIcon {
  const searchable = `${category.name} ${category.slug}`.toLocaleLowerCase();
  return categoryIcons.find(({ terms }) => terms.some((term) => searchable.includes(term)))?.icon ?? Boxes;
}
