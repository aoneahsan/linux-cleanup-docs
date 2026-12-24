# Performance

Budgets, on a mid-range phone profile (4× slower processor, 1.6 Mbps, 150 ms delay): largest paint within 2.5 s, layout
shift at most 0.1, blocking time at most 200 ms.

## First-load gate

`src/test/first-load.test.ts` reads the built home page of all ten languages and fails past these limits.

| What the page fetches first | Limit | Measured 2026-12-24 |
|---|---|---|
| Script files | 4 | 3 |
| Script size, all files | 655 KB | 582 to 625 KB |
| Largest script | 425 KB | 392 KB |
| Stylesheet | 100 KB (Japanese, Chinese 210 KB) | 91 to 96 KB (198, 194) |

Raise a limit only after every cut has been tried, and write the reason and date here.

## Measured on the live site, 2026-12-24

Largest paint 0.8 to 1.5 s. Layout shift 0, in Urdu 0.032. Sent over the network: 317 to 567 KB, Japanese 1,143 KB.
