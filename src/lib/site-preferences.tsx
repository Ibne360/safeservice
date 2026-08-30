import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Language = "bn" | "en" | "hi" | "ar" | "es" | "fr";
export type Theme = "light" | "dark";

export const LANGUAGES: { code: Language; label: string; flag: string; iso: string; dir: "ltr" | "rtl" }[] = [
  { code: "bn", label: "বাংলা", flag: "🇧🇩", iso: "bd", dir: "ltr" },
  { code: "en", label: "English", flag: "🇬🇧", iso: "gb", dir: "ltr" },
  { code: "hi", label: "हिन्दी", flag: "🇮🇳", iso: "in", dir: "ltr" },
  { code: "ar", label: "العربية", flag: "🇸🇦", iso: "sa", dir: "rtl" },
  { code: "es", label: "Español", flag: "🇪🇸", iso: "es", dir: "ltr" },
  { code: "fr", label: "Français", flag: "🇫🇷", iso: "fr", dir: "ltr" },
];

export const flagUrl = (iso: string) => `https://flagcdn.com/w80/${iso}.png`;

const DEFAULT_LANGUAGE = { code: "bn" as Language, label: "বাংলা", flag: "🇧🇩", iso: "bd", dir: "ltr" as const };

const messages = {
  bn: {
    search: "সার্ভিস খুঁজুন...", menu: "মেনু", language: "ভাষা নির্বাচন", darkMode: "ডার্ক মোড", lightMode: "লাইট মোড",
    trusted: "৫ বছরের বিশ্বস্ত সার্ভিস", heroTitle: "বিশ্বস্ত ডিজিটাল সার্ভিস, এক জায়গায়", heroSubtitle: "সাবস্ক্রিপশন, সফটওয়্যার কী ও ডিজাইন সার্ভিস — পছন্দের সার্ভিস বেছে নিয়ে সরাসরি আমাদের সাথে যোগাযোগ করুন।", services: "সার্ভিস দেখুন", contact: "যোগাযোগ করুন",
    fast: "দ্রুত ডেলিভারি", fastText: "অধিকাংশ অর্ডার ১০ মিনিটে", warranty: "ওয়ারেন্টি", warrantyText: "প্রতিটি সার্ভিসে রিপ্লেসমেন্ট", support: "২৪/৭ সাপোর্ট", supportText: "WhatsApp ও Telegram এ", payment: "নিরাপদ পেমেন্ট", paymentText: "bKash, Nagad, Rocket",
    featured: "জনপ্রিয় সার্ভিস", featuredSub: "সবচেয়ে বেশি পছন্দের সার্ভিসগুলো", viewAll: "সব দেখুন", details: "বিস্তারিত", priceContact: "দাম জানতে যোগাযোগ করুন", notFoundCta: "যে সার্ভিসটি খুঁজছেন পাচ্ছেন না?", notFoundCtaText: "আমাদের মেসেজ করুন — টিম আপনার প্রয়োজন অনুযায়ী সার্ভিস সাজিয়ে দেবে।",
    allServices: "সব সার্ভিস", results: "টি সার্ভিস পাওয়া গেছে", noServices: "কোনো সার্ভিস পাওয়া যায়নি।", all: "সব", home: "হোম", categoryEmpty: "এই ক্যাটাগরিতে এখনো কোনো সার্ভিস যোগ করা হয়নি।",
    loading: "লোড হচ্ছে...", missing: "সার্ভিসটি পাওয়া যায়নি।", delivery: "ডেলিভারি", directOnly: "অর্ডার করতে সরাসরি আমাদের সাথে যোগাযোগ করুন — কোনো কার্ট বা অনলাইন চেকআউট নেই।", messageOrder: "অর্ডার করতে মেসেজ করুন", description: "বিবরণ", additional: "অতিরিক্ত তথ্য", comingSoon: "বিস্তারিত তথ্য শীঘ্রই যোগ করা হবে।", noAdditional: "অতিরিক্ত তথ্য নেই।", related: "আরও দেখুন",
    contactTitle: "যোগাযোগ করুন", contactIntro: "আমাদের এখানে কোনো কার্ট বা অনলাইন চেকআউট নেই। পছন্দের সার্ভিসটি জানিয়ে সরাসরি মেসেজ করুন — আমরা অর্ডার কনফার্ম করে দ্রুত ডেলিভারি দেব।", servicesFooter: "সার্ভিস", information: "তথ্য", getInTouch: "যোগাযোগ", allServicesFooter: "সব সার্ভিস", contactFooter: "যোগাযোগ", pageEmpty: "এই পেজের কনটেন্ট এখনো যোগ করা হয়নি।",
  },
  en: {
    search: "Search services...", menu: "Menu", language: "Choose language", darkMode: "Dark mode", lightMode: "Light mode", trusted: "Trusted service for 5 years", heroTitle: "Trusted digital services, all in one place", heroSubtitle: "Subscriptions, software keys and design services — choose what you need and contact us directly.", services: "Browse services", contact: "Contact us", fast: "Fast delivery", fastText: "Most orders in 10 minutes", warranty: "Warranty", warrantyText: "Replacement on every service", support: "24/7 support", supportText: "On WhatsApp & Telegram", payment: "Secure payment", paymentText: "bKash, Nagad, Rocket", featured: "Featured services", featuredSub: "Our most popular services", viewAll: "View all", details: "Details", priceContact: "Contact for price", notFoundCta: "Can't find the service you need?", notFoundCtaText: "Message us — our team will tailor a service to your needs.", allServices: "All services", results: "services found", noServices: "No services found.", all: "All", home: "Home", categoryEmpty: "No services have been added to this category yet.", loading: "Loading...", missing: "Service not found.", delivery: "Delivery", directOnly: "Contact us directly to order — there is no cart or online checkout.", messageOrder: "Message to order", description: "Description", additional: "Additional information", comingSoon: "Details will be added soon.", noAdditional: "No additional information.", related: "You may also like", contactTitle: "Contact us", contactIntro: "There is no cart or online checkout. Tell us which service you need and message us directly — we will confirm and deliver quickly.", servicesFooter: "Services", information: "Information", getInTouch: "Get in touch", allServicesFooter: "All services", contactFooter: "Contact", pageEmpty: "Content has not been added to this page yet.",
  },
  hi: {
    search: "सेवा खोजें...", menu: "मेनू", language: "भाषा चुनें", darkMode: "डार्क मोड", lightMode: "लाइट मोड", trusted: "5 वर्षों से विश्वसनीय सेवा", heroTitle: "विश्वसनीय डिजिटल सेवाएँ, एक ही जगह", heroSubtitle: "सब्सक्रिप्शन, सॉफ्टवेयर की और डिज़ाइन सेवाएँ — अपनी सेवा चुनें और हमसे सीधे संपर्क करें।", services: "सेवाएँ देखें", contact: "संपर्क करें", fast: "तेज़ डिलीवरी", fastText: "अधिकांश ऑर्डर 10 मिनट में", warranty: "वारंटी", warrantyText: "हर सेवा पर रिप्लेसमेंट", support: "24/7 सहायता", supportText: "WhatsApp और Telegram पर", payment: "सुरक्षित भुगतान", paymentText: "bKash, Nagad, Rocket", featured: "लोकप्रिय सेवाएँ", featuredSub: "सबसे पसंदीदा सेवाएँ", viewAll: "सभी देखें", details: "विवरण", priceContact: "कीमत के लिए संपर्क करें", notFoundCta: "मनचाही सेवा नहीं मिली?", notFoundCtaText: "हमें संदेश भेजें — हमारी टीम आपकी ज़रूरत के अनुसार सेवा तैयार करेगी।", allServices: "सभी सेवाएँ", results: "सेवाएँ मिलीं", noServices: "कोई सेवा नहीं मिली।", all: "सभी", home: "होम", categoryEmpty: "इस श्रेणी में अभी कोई सेवा नहीं है।", loading: "लोड हो रहा है...", missing: "सेवा नहीं मिली।", delivery: "डिलीवरी", directOnly: "ऑर्डर के लिए हमसे सीधे संपर्क करें — कोई कार्ट या ऑनलाइन चेकआउट नहीं है।", messageOrder: "ऑर्डर के लिए संदेश दें", description: "विवरण", additional: "अतिरिक्त जानकारी", comingSoon: "विवरण जल्द जोड़ा जाएगा।", noAdditional: "अतिरिक्त जानकारी नहीं है।", related: "और देखें", contactTitle: "संपर्क करें", contactIntro: "यहाँ कार्ट या ऑनलाइन चेकआउट नहीं है। अपनी पसंद की सेवा बताकर हमें सीधे संदेश भेजें।", servicesFooter: "सेवाएँ", information: "जानकारी", getInTouch: "संपर्क", allServicesFooter: "सभी सेवाएँ", contactFooter: "संपर्क", pageEmpty: "इस पेज पर सामग्री अभी नहीं जोड़ी गई है।",
  },
  ar: {
    search: "ابحث عن خدمة...", menu: "القائمة", language: "اختر اللغة", darkMode: "الوضع الداكن", lightMode: "الوضع الفاتح", trusted: "خدمة موثوقة منذ 5 سنوات", heroTitle: "خدمات رقمية موثوقة في مكان واحد", heroSubtitle: "اشتراكات ومفاتيح برامج وخدمات تصميم — اختر خدمتك وتواصل معنا مباشرة.", services: "تصفح الخدمات", contact: "تواصل معنا", fast: "توصيل سريع", fastText: "معظم الطلبات خلال 10 دقائق", warranty: "ضمان", warrantyText: "استبدال لكل خدمة", support: "دعم 24/7", supportText: "عبر WhatsApp وTelegram", payment: "دفع آمن", paymentText: "bKash, Nagad, Rocket", featured: "الخدمات المميزة", featuredSub: "خدماتنا الأكثر طلباً", viewAll: "عرض الكل", details: "التفاصيل", priceContact: "تواصل لمعرفة السعر", notFoundCta: "لم تجد الخدمة المطلوبة؟", notFoundCtaText: "راسلنا — سيجهز فريقنا الخدمة حسب احتياجك.", allServices: "كل الخدمات", results: "خدمات متاحة", noServices: "لم يتم العثور على خدمات.", all: "الكل", home: "الرئيسية", categoryEmpty: "لم تتم إضافة خدمات إلى هذه الفئة بعد.", loading: "جارٍ التحميل...", missing: "الخدمة غير موجودة.", delivery: "التوصيل", directOnly: "تواصل معنا مباشرة للطلب — لا توجد سلة أو دفع إلكتروني.", messageOrder: "راسلنا للطلب", description: "الوصف", additional: "معلومات إضافية", comingSoon: "ستتم إضافة التفاصيل قريباً.", noAdditional: "لا توجد معلومات إضافية.", related: "قد يعجبك أيضاً", contactTitle: "تواصل معنا", contactIntro: "لا توجد سلة أو دفع إلكتروني. أخبرنا بالخدمة المطلوبة وراسلنا مباشرة لتأكيد الطلب والتوصيل السريع.", servicesFooter: "الخدمات", information: "المعلومات", getInTouch: "تواصل معنا", allServicesFooter: "كل الخدمات", contactFooter: "اتصل بنا", pageEmpty: "لم تتم إضافة محتوى لهذه الصفحة بعد.",
  },
  es: {
    search: "Buscar servicios...", menu: "Menú", language: "Elegir idioma", darkMode: "Modo oscuro", lightMode: "Modo claro", trusted: "Servicio confiable desde hace 5 años", heroTitle: "Servicios digitales confiables, en un solo lugar", heroSubtitle: "Suscripciones, claves de software y diseño — elige tu servicio y contáctanos directamente.", services: "Ver servicios", contact: "Contáctanos", fast: "Entrega rápida", fastText: "La mayoría en 10 minutos", warranty: "Garantía", warrantyText: "Reemplazo en cada servicio", support: "Soporte 24/7", supportText: "Por WhatsApp y Telegram", payment: "Pago seguro", paymentText: "bKash, Nagad, Rocket", featured: "Servicios destacados", featuredSub: "Nuestros servicios más populares", viewAll: "Ver todo", details: "Detalles", priceContact: "Consultar precio", notFoundCta: "¿No encuentras el servicio?", notFoundCtaText: "Escríbenos — adaptaremos un servicio a tus necesidades.", allServices: "Todos los servicios", results: "servicios encontrados", noServices: "No se encontraron servicios.", all: "Todos", home: "Inicio", categoryEmpty: "Aún no hay servicios en esta categoría.", loading: "Cargando...", missing: "Servicio no encontrado.", delivery: "Entrega", directOnly: "Contáctanos directamente para pedir — no hay carrito ni pago en línea.", messageOrder: "Mensaje para pedir", description: "Descripción", additional: "Información adicional", comingSoon: "Los detalles se añadirán pronto.", noAdditional: "No hay información adicional.", related: "También te puede gustar", contactTitle: "Contáctanos", contactIntro: "No hay carrito ni pago en línea. Dinos qué servicio necesitas y escríbenos directamente.", servicesFooter: "Servicios", information: "Información", getInTouch: "Contacto", allServicesFooter: "Todos los servicios", contactFooter: "Contacto", pageEmpty: "Aún no se ha añadido contenido a esta página.",
  },
  fr: {
    search: "Rechercher un service...", menu: "Menu", language: "Choisir la langue", darkMode: "Mode sombre", lightMode: "Mode clair", trusted: "Un service fiable depuis 5 ans", heroTitle: "Des services numériques fiables, au même endroit", heroSubtitle: "Abonnements, clés logicielles et design — choisissez votre service et contactez-nous directement.", services: "Voir les services", contact: "Nous contacter", fast: "Livraison rapide", fastText: "La plupart en 10 minutes", warranty: "Garantie", warrantyText: "Remplacement pour chaque service", support: "Support 24/7", supportText: "Sur WhatsApp et Telegram", payment: "Paiement sécurisé", paymentText: "bKash, Nagad, Rocket", featured: "Services populaires", featuredSub: "Nos services les plus demandés", viewAll: "Voir tout", details: "Détails", priceContact: "Nous contacter pour le prix", notFoundCta: "Vous ne trouvez pas le service ?", notFoundCtaText: "Écrivez-nous — notre équipe adaptera un service à vos besoins.", allServices: "Tous les services", results: "services trouvés", noServices: "Aucun service trouvé.", all: "Tous", home: "Accueil", categoryEmpty: "Aucun service dans cette catégorie pour le moment.", loading: "Chargement...", missing: "Service introuvable.", delivery: "Livraison", directOnly: "Contactez-nous directement pour commander — aucun panier ni paiement en ligne.", messageOrder: "Écrire pour commander", description: "Description", additional: "Informations supplémentaires", comingSoon: "Les détails seront bientôt ajoutés.", noAdditional: "Aucune information supplémentaire.", related: "À découvrir aussi", contactTitle: "Nous contacter", contactIntro: "Il n’y a ni panier ni paiement en ligne. Indiquez le service souhaité et écrivez-nous directement.", servicesFooter: "Services", information: "Informations", getInTouch: "Nous contacter", allServicesFooter: "Tous les services", contactFooter: "Contact", pageEmpty: "Le contenu de cette page n’a pas encore été ajouté.",
  },
} as const;

export type TranslationKey = keyof typeof messages.bn;

type PreferencesValue = {
  language: Language;
  theme: Theme;
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
  t: (key: TranslationKey) => string;
};

const PreferencesContext = createContext<PreferencesValue | null>(null);

export function SitePreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("bn");
  const [theme, setThemeState] = useState<Theme>("dark");

  useEffect(() => {
    const savedLanguage = window.localStorage.getItem("safe-service-language") as Language | null;
    const savedTheme = window.localStorage.getItem("safe-service-theme") as Theme | null;
    if (savedLanguage && LANGUAGES.some((item) => item.code === savedLanguage)) setLanguageState(savedLanguage);
    if (savedTheme === "light" || savedTheme === "dark") setThemeState(savedTheme);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem("safe-service-theme", theme);
  }, [theme]);

  useEffect(() => {
    const current = LANGUAGES.find((item) => item.code === language) ?? DEFAULT_LANGUAGE;
    document.documentElement.lang = language;
    document.documentElement.dir = current.dir;
    window.localStorage.setItem("safe-service-language", language);
  }, [language]);

  const value = useMemo<PreferencesValue>(() => ({
    language,
    theme,
    setLanguage: setLanguageState,
    setTheme: setThemeState,
    t: (key) => messages[language][key] ?? messages.bn[key],
  }), [language, theme]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function useSitePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("useSitePreferences must be used within SitePreferencesProvider");
  return value;
}