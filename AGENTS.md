# Architecture rules
- Nuestra Data is a public static media kit at `/nuestradata`; keep every figure in `src/data/nuestradata.ts` and shared formatting in browser-safe helpers so later visualizations do not duplicate metrics or add database reads.
- Full Mesas Aliadas exports read authenticated, count-verified batches and generate XLSX in a lazy browser module; keep field mapping separate so completeness and test filtering are testable without changing survey data.
- The Mesas Aliadas admin page reads contact fields through the existing administrator-only SELECT policy and joins by response ID, including test rows; no public or server read changes are needed. Funnel contact counts require interested respondents with nonempty contact fields.

- Homepage category previews use the browser-safe `selectCategoryPreview` helper; keep selection independent of card rendering so chronological limits are testable without altering market cards or category pages.
- Survey prices, spending and visit assumptions live in the browser-safe survey model shared by questions and analytics, preventing contradictory estimates.
- Survey aliases redirect to the single survey route preserving the original query string so printed QR attribution and test mode survive.
- Public business registration applies server-owned defaults from `businessRegistrationDefaults`; keep these separate from admin editing to prevent unrelated program enrollment, and accept test status only from the exact test=1 link parameter.
- Business profile reads and exports omit legacy program-enrollment fields; public and admin writes apply browser-safe program defaults server-side regardless of submitted choices, without changing existing test status.