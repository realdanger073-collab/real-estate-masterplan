# Status color contrast review

Reviewed the status color tokens used by the schematic plot map on 2026-11-28.

Ratios use the WCAG relative-luminance formula against pure white (#FFFFFF), the intended high-contrast foreground for the colored plot fills.

| Status | Token | Contrast against white |
|---|---|---:|
| Available | #1B7F68 | 4.90:1 |
| Reserved | #9A6208 | 5.09:1 |
| Sold | #5F6A72 | 5.54:1 |

All three exceed the WCAG AA 4.5:1 threshold for normal-size text when used with white foreground text. The map also overlays distinct patterns for reserved and sold plots and exposes localized textual status labels, so status is not conveyed by color alone.

This is a token-level calculation, not a substitute for a full rendered-page contrast audit. Recheck after any palette, opacity, overlay, or background changes.
