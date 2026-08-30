import type { Language } from "@/lib/site-preferences";

type Entry = Partial<Record<Language, string>> & { en: string; bn: string };

const dict = {
  catalogue: { bn: "ক্যাটালগ", en: "Catalogue" },
  allProducts: { bn: "সব প্রোডাক্ট", en: "All products" },
  recentlyViewed: { bn: "সম্প্রতি দেখা", en: "Recently viewed" },
  rulesGuarantee: { bn: "নিয়ম ও গ্যারান্টি", en: "Rules & guarantees" },
  supportTitle: { bn: "সাপোর্ট", en: "Support" },
  supportText: { bn: "যেকোনো প্রশ্নে ২৪/৭ আমরা আছি — সরাসরি মেসেজ করুন।", en: "We are here 24/7 — message us directly." },
  supportCta: { bn: "মেসেজ করুন", en: "Message us" },
  instant: { bn: "ইনস্ট্যান্ট ডেলিভারি", en: "Instant delivery" },
  filters: { bn: "ফিল্টার", en: "Filters" },
  featuredSort: { bn: "ফিচার্ড", en: "Featured" },
  newest: { bn: "নতুন আগে", en: "Newest" },
  az: { bn: "নাম (A–Z)", en: "Name (A–Z)" },
  searchPlaceholder: { bn: "প্রোডাক্ট, সার্ভিস, ব্র্যান্ড খুঁজুন", en: "Search products, services, brands" },
  productsCount: { bn: "প্রোডাক্ট", en: "products" },
  categoriesCount: { bn: "ক্যাটাগরি", en: "categories" },
  featuredCount: { bn: "ফিচার্ড", en: "featured" },
  clear: { bn: "রিসেট", en: "Clear" },
  ruleDirect: { bn: "সরাসরি ইনবক্সে অর্ডার — কোনো কার্ট বা অনলাইন পেমেন্ট নেই।", en: "Order straight to our inbox — no cart, no online payment." },
  ruleReplace: { bn: "প্রতিটি সার্ভিসে রিপ্লেসমেন্ট ওয়ারেন্টি।", en: "Replacement warranty on every service." },
  ruleDelivery: { bn: "অধিকাংশ অর্ডার ১০ মিনিটের মধ্যে ডেলিভারি।", en: "Most orders delivered within 10 minutes." },
  ruleGenuine: { bn: "১০০% অরিজিনাল ও যাচাইকৃত অ্যাকাউন্ট।", en: "100% genuine, verified accounts." },
  noRecent: { bn: "এখনো কিছু দেখা হয়নি।", en: "Nothing viewed yet." },
} satisfies Record<string, Entry>;

export type UiKey = keyof typeof dict;

export function uiText(language: Language, key: UiKey): string {
  const entry = dict[key] as Entry;
  return entry[language] ?? entry.en;
}
