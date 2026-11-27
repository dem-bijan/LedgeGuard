---
version: 1
slug: "frontend-app"
primary_target: "frontend/app"
related_targets: []
---

## Direction contract

THESIS: LedgerGuard should read like a real, shippable consumer banking app in the Revolut/Monzo/N26 lineage — not a dashboard mockup and not a denomination-poster concept. Trust comes from restraint: a quiet light-grey canvas, elevated white cards, one confident accent, bold tabular numerals set in a real sans (never monospace), and fully-rounded pill controls — the visual grammar an actual bank ships, not a stylized metaphor layered on top of one.

OWN-WORLD: Canvas is a soft, cool light grey (not stark white, not warm) with white elevated cards carrying a soft shadow — not just a hairline border — and a generous 20-24px radius. One accent: a confident indigo-blue, used only for primary actions, links, and focus, never as decoration. Account identity comes from a small colored avatar chip (one letter, one of a short rotating set of muted-but-distinct hues) on an otherwise-white card row, not a full-bleed color plate — matching how real bank list UIs render accounts. Money is set in a real grotesque sans at bold weight with tabular figures, never monospace — monospace reads as a developer tool, not a bank. Primary buttons are fully-rounded pills, taken directly from Revolut's own CTA shape. Status color (danger, warning, success) stays separate from the accent and desaturated enough to feel calm rather than alarming at rest.

STORY: A customer opens the dashboard and it feels like an app they could actually have installed on their phone: light, calm, a little spacious, confident type, one accent color doing all the work. Sending money is a clean white card with pill inputs and a pill submit button. A pending transfer is a white row with a small rounded progress indicator ticking down, not a dramatic bar; cancel is a quiet ghost button, not an alarmed one. A flagged-recipient warning is a calm amber/red card, not a siren.

FIRST VIEWPORT: Top bar — wordmark and user, sitting directly on the grey canvas, minimal chrome. Below it, account rows: each a white card with a colored avatar chip, label, masked RIB, and a bold tabular balance right-aligned. Pending transfers follow as their own white-card list, each carrying a slim rounded progress indicator and a remaining-time label. The transfer form sits last: labeled pill inputs, pill submit button.

FORM: Pinned whole, directly from the user's own named reference (https://www.revolut.com/fr-FR/) — observed live (hero, account-card mockups, balance typography, pill CTA, transaction row pattern) and translated from that site's Persuade-mode marketing page into LedgerGuard's own Operate-mode dashboard. No roll, no challenger set: this is the pin-whole case, because the user named a concrete real-world reference in quotable words and rejected the prior invented direction outright.

FINISH: unreviewed and undocumented is unfinished — this build ends with a finish review, DESIGN.md regenerated from the shipped code (not from intentions), and PRODUCT.md's Brand Commitments updated to log the Note Series as tried-and-rejected alongside the two earlier directions.
