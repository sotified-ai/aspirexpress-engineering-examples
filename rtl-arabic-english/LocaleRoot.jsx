// Example: React root that sets lang and dir from the locale
const LOCALES = {
  en: { lang: "en", dir: "ltr" },
  ar: { lang: "ar", dir: "rtl" },
};

export function AppShell({ locale, children }) {
  const { lang, dir } = LOCALES[locale];
  return (
    <div lang={lang} dir={dir}>
      {children}
    </div>
  );
}
