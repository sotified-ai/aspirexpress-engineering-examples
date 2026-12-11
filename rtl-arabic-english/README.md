# Designing Production RTL Arabic and English Web Applications

Code from the AspireXpress guide *Designing Production RTL Arabic and English Web Applications Without Breaking Layouts* by Farrukh Khan (publishing Dec 2026 on https://aspirexpress.com/blog).

- `logical-properties.css` — physical vs logical CSS properties
- `lang-dir.html` — `lang`/`dir` on the document, bidi isolation, Arabic form with per-field direction, hreflang set
- `LocaleRoot.jsx` — React root that sets `lang` and `dir` from the locale
- `form-and-typography.css` — form alignment, selective icon mirroring, `:lang(ar)` typography
- `intl-formatting.js` — explicit numeral, currency and date formatting with `Intl`
