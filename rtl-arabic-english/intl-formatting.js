// Example: explicit numeral, currency and date formatting
const amount = 1234.5;
const date = new Date(Date.UTC(2026, 11, 16));

// Western digits in an Arabic (Saudi) locale
new Intl.NumberFormat("ar-SA-u-nu-latn", {
  style: "currency", currency: "SAR",
}).format(amount);

// Eastern Arabic digits, same locale and currency
new Intl.NumberFormat("ar-SA-u-nu-arab", {
  style: "currency", currency: "SAR",
}).format(amount);

// Date with calendar and digits stated, not assumed
new Intl.DateTimeFormat("ar-SA", {
  dateStyle: "long",
  calendar: "gregory",       // or "islamic-umalqura" if intended
  numberingSystem: "latn",   // or "arab"
  timeZone: "Asia/Riyadh",
}).format(date);

// English (UK) equivalent for the same values
new Intl.NumberFormat("en-GB", {
  style: "currency", currency: "GBP",
}).format(amount);
