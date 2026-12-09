# Public website repair — 10 December 2026

The public domain served the cloud login from index.html, while the marketing homepage lived at landing.html. The root now serves the public homepage and the existing cloud application lives at app.html on the same origin. Local and Supabase session storage keys remain unchanged.

- Root callback forwarding preserves existing confirmation/reset URLs, query strings and fragments. New web auth requests keep the existing root redirect target. Installed PWAs retain their identity and start at the app; native packaging retains an app entry point.
- Restored the sunset truck visual direction from the approved branding sheet. The hero is reconstructed from that reference with overlaid mockup UI removed. The header displays the supplied original wordmark using CSS. Original platform icon files were left unchanged.
- Added canonical homepage, description, social metadata, WebSite structured data, robots.txt and sitemap.xml. The login app is noindex. This prepares crawlability; it does not prove Google indexing or Search Console submission.
- Mobile navigation includes an accessible toggle, closes after link selection and supports Escape. Reviewed at 390px and 320px widths.
- Owner-Driver plan shows A$14.99 + GST monthly (A$16.49 inclusive). Checkout remains unavailable; no payment activation is claimed.
- Per-kilometre currency retains 2–3 decimal places. Local demo status no longer says cloud account.
- Service worker cache version advanced; network failures for missing assets return an error instead of unrelated HTML, and authentication query URLs are not cached.

Validation: 34 automated checks, JavaScript/JSON syntax checks, native web bundle, homepage/app navigation and local demo calculator in browser. Actual account creation, email delivery, paid checkout and Google indexing are separate verification steps.
