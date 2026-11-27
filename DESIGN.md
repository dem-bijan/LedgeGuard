---
name: LedgerGuard
description: A restrained cool-neutral banking shell where each account carries its own fully-saturated denomination color, like a note series.
colors:
  cool-paper: "#f7f8f9"
  surface-white: "#ffffff"
  ink: "#14161a"
  muted-ink: "#5b6168"
  hairline: "#e2e5e9"
  action-jade: "#00917a"
  action-jade-foreground: "#ffffff"
  action-jade-soft: "#e1f5f1"
  alert-red: "#c0392b"
  alert-red-soft: "#fbeaea"
  note-1-deep-emerald: "#0b6b3f"
  note-2-cobalt: "#1a52b8"
  note-3-ochre: "#9c5c0a"
  note-4-wine: "#7a1d3a"
  note-5-slate-teal: "#27595e"
typography:
  headline:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
  numeral:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    fontFeature: "tabular-nums"
rounded:
  sm: "8px"
  md: "16px"
  full: "9999px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.action-jade}"
    textColor: "{colors.action-jade-foreground}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
  input-field:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  card:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "24px"
  note-plate:
    backgroundColor: "{colors.note-1-deep-emerald}"
    textColor: "{colors.action-jade-foreground}"
    rounded: "{rounded.md}"
    padding: "20px"
---

# Design System: LedgerGuard

## Overview

**Creative North Star: "The Note Series"**

LedgerGuard reads like a small, trustworthy series of banknotes, not another flat SaaS dashboard and not a vintage-ledger pastiche. The shell itself is quiet — a cool near-white ground, true near-black ink, no warm or cream tint anywhere — so that the one thing that gets to carry color is account identity. Each account is assigned one of five fully-saturated, named denomination colors in rotation, rendered as a full-width color-field plate rather than a tint or a swatch. A customer tells accounts apart by color the way they'd recognize a 20 from a 100, before they've read a single digit.

The jade/teal accent that used to carry the whole brand is demoted to strict action-only duty: buttons, links, focus rings, text selection. It never decorates and never stands in for identity. IBM Plex Mono is reserved exclusively for numerals — balances and RIBs — so every figure in the product reads with the same fixed-width authority, while Public Sans carries all interface text as a dense, institutional, non-decorative workhorse.

The signature move is the pending-transfer cooling-off bar: a precise shrinking bar whose length visualizes the remaining wait, ticking live client-side every second, settling into a soft pulsing "Settling…" micro-state at zero. This deliberately replaces a literal Pending→Executed status flip — the backend's `/pending-transfers` endpoint only ever returns rows with `status=="pending"`, so there is no live transitional state the frontend can honestly observe. The bar is the honest version of that idea: it visualizes a real, continuously-knowable quantity (time remaining) instead of fabricating a transition the API cannot supply.

**Key Characteristics:**
- Cool, warmth-free neutral shell; color belongs to account identity, not chrome.
- Five full-strength denomination colors, cycling in fixed order, never tinted or varied by context.
- Jade/teal accent restricted to pressable and interactive elements only.
- Numerals always in IBM Plex Mono with tabular figures; everything else in Public Sans.
- Flat surfaces, hairline borders, a single `shadow-sm` at most — no layered elevation.
- Motion is a staggered, reduced-motion-aware entrance plus a live-ticking signature countdown.

## Colors

The palette is a quiet neutral shell plus one strict action color plus five identity colors that never mix roles.

### Primary
- **Action Jade** (`#00917a`): the only color used for anything pressable — buttons, links, focus outlines, text selection. In dark mode it shifts to a brighter `#35d6b8` with a near-black foreground (`#04211c`) to hold contrast; it never appears as decoration or identity.

### Secondary — The Denomination Palette
- **Deep Emerald** (`#0b6b3f`): note 1.
- **Cobalt** (`#1a52b8`): note 2.
- **Ochre** (`#9c5c0a`): note 3.
- **Wine** (`#7a1d3a`): note 4.
- **Slate-Teal** (`#27595e`): note 5.

These five are assigned to accounts in fixed order and cycle (account 6 repeats note 1) — see `NOTE_BG_CLASSES` in `DashboardContent.tsx`. Each renders as a full-width, full-strength color-field plate with white text and a Plex Mono balance reversed for contrast; none is ever tinted, lightened, or used outside an account plate. Notably, these five do not shift between light and dark mode — unlike the neutral shell and the action color, the denomination palette is a fixed identity, not a themed surface.

### Neutral
- **Cool Paper** (`#f7f8f9`): page background. Never warm or cream-tinted.
- **Surface White** (`#ffffff`): cards, header, form panels.
- **Ink** (`#14161a`): primary text, true near-black.
- **Muted Ink** (`#5b6168`): secondary text, metadata, timestamps, helper copy.
- **Hairline** (`#e2e5e9`): the single border color used throughout; no secondary border tone.
- **Alert Red** (`#c0392b`) / **Alert Red Soft** (`#fbeaea`): errors and the flagged-recipient confirmation panel only.

### Named Rules
**The Action-Only Accent Rule.** Jade/teal appears exclusively on things you can press or things state focus — buttons, links, `:focus-visible` outlines, `::selection`. It is never used to color a card, a heading, or a decorative element. If jade shows up anywhere that isn't interactive, that's drift.

**The Full-Strength Plate Rule.** Account identity colors render at full saturation as solid plates, never as a tint, a border accent, or a background wash. A softened note color is a sign something has gone wrong, not a new variant.

## Typography

**Body Font:** Public Sans (with ui-sans-serif, system-ui, sans-serif fallback)
**Label/Mono Font:** IBM Plex Mono (with ui-monospace, monospace fallback)

**Character:** Public Sans is a dense, institutional workhorse chosen explicitly because it's built for data screens, not as a display flourish — there is no separate display face in this system. Plex Mono is reserved as a strict role, not a stylistic option.

### Hierarchy
- **Headline** (700, 1.5rem/24px, 1.25 line-height): page-level titles — "Your accounts", "Welcome back".
- **Title** (600, 1rem/16px, 1.3 line-height): section and card titles — the wordmark, "Send money", "Pending transfers" uses a slightly larger 1.25rem/700 variant for its own heading weight.
- **Body** (400, 0.875rem/14px, 1.5 line-height): form labels, descriptions, general copy.
- **Label** (500, 0.75rem/12px, 1.4 line-height): metadata, RIBs when not emphasized, helper text, currency codes.
- **Numeral** (600, 1.25rem/20px, tabular-nums): every balance and transfer amount. Always Plex Mono, never Public Sans, regardless of surrounding context.

### Named Rules
**The Every-Numeral Rule.** Any figure that represents money or a RIB renders in IBM Plex Mono with `tabular-nums`. Public Sans never carries a balance, an amount, or an account number.

## Layout

Single-column, content-capped layout: `max-w-2xl` container, centered, with generous vertical rhythm (`mb-10` between major sections, `gap-3` between stacked cards). The header is a full-bleed hairline-bordered bar; everything below it sits inside the capped column. Density is comfortable rather than tight — forms and cards use 16–32px internal padding, never below 16px. Account plates, pending-transfer rows, and the transfer form stack in that fixed order on every screen that has accounts; auth pages (no accounts yet) use the same shell and column width without the plate layer.

## Elevation & Depth

The system is flat by default. Depth is conveyed almost entirely through hairline borders (`#e2e5e9` / dark `#2a2e34`) and background contrast (`surface` white cards on `background` cool-paper), not shadow. The one shadow in use, `shadow-sm`, appears only on account plates and the transfer form card as a faint resting lift — it does not escalate on hover (hover uses `brightness-110` or a border-color shift instead, keeping the system flat rather than layered).

### Named Rules
**The Flat-By-Default Rule.** Depth comes from a hairline border and surface-vs-background contrast first; `shadow-sm` is the only shadow token in the system and never intensifies on interaction.

## Shapes

Two radii cover the whole system: `rounded-lg` (8px) for buttons, inputs, and small controls; `rounded-2xl` (16px) for cards, plates, and panels. Avatars and the cancel-affordance-adjacent elements use `rounded-full`. No sharp corners, no asymmetric radii, no clipping or cut corners — the form language is uniformly soft-rectangular, scaled by role (small control vs. container).

## Components

### Buttons
- **Shape:** `rounded-lg` (8px).
- **Primary:** `action-jade` background, white text, `px-4 py-2` (16px/8px), `font-semibold`. Hover dims to 90% opacity; disabled drops to 50% opacity with `cursor-not-allowed`.
- **Secondary / Danger-confirm:** outline-only — `border-danger` with `text-danger`, filling solid (`bg-danger`, white text) on hover. Used only for the flagged-recipient "Send anyway" confirmation.
- **Ghost (Cancel):** hairline border, `text-foreground` at rest, shifts border and text to `danger` on hover. Used for canceling a pending transfer.

### Cards / Containers
- **Corner Style:** `rounded-2xl` (16px).
- **Background:** `surface` white (`#ffffff` / dark `#16181c`).
- **Shadow Strategy:** `shadow-sm` only; see Elevation & Depth.
- **Border:** single hairline (`border-border`), or `border-dashed` for empty states.
- **Internal Padding:** 20–32px depending on content density (account plates and pending rows at 20px, the transfer form and login panel at 24–32px).

### Inputs / Fields
- **Style:** `rounded-lg`, hairline border, transparent background (inherits the card surface beneath it).
- **Focus:** border shifts to `action-jade` plus a 15%-opacity jade ring (`focus:ring-2 focus:ring-accent/15`) — glow, not just outline.
- **Error / Disabled:** errors render as plain `text-danger` copy beneath the field, not a red border on the field itself.

### Account Plate (signature component)
A full-width `rounded-2xl` block filled edge-to-edge with one of the five denomination colors, holding the account label and RIB (muted white, Plex Mono for the RIB) on the left and the balance (Plex Mono, tabular, white, `text-xl font-semibold`) with currency code on the right. Hover brightens the plate (`hover:brightness-110`) rather than lifting it — color intensity is the interactive cue, not elevation.

### Cooling-Off Bar (signature component)
Inside each pending-transfer row: a `h-1.5` hairline-background track with a jade-filled inner bar whose `width` is set directly from the fraction of the 2-minute cooling-off window remaining, recalculated every second from a live client-side clock (`setInterval` at 1000ms) against the backend's `executeAt` timestamp. The bar transitions width linearly over 1s. At zero, the caption switches from "Available at [time]" to a pulsing "Settling…" (`.settling`, 1.1s ease-in-out opacity pulse), and both the entrance animation and the pulse honor `prefers-reduced-motion`.

## Do's and Don'ts

### Do:
- **Do** cycle the five denomination colors in fixed order (`note-1` → `note-5`, repeating) for account plates, never reassigning by balance, type, or anything else.
- **Do** keep every balance, amount, and RIB in IBM Plex Mono with tabular figures.
- **Do** confine jade/teal to buttons, links, focus rings, and selection — nothing else.
- **Do** let the cooling-off bar's width be the literal, continuously-recomputed fraction of time remaining, not a stepped or decorative animation.

### Don't:
- **Don't** tint, lighten, or otherwise soften a denomination color — it renders at full strength or not at all.
- **Don't** let the warm/cream palette back in; the shell is cool-neutral only (`#f7f8f9` background, true near-black ink).
- **Don't** fabricate a Pending→Executed status transition in the UI — the backend never emits that intermediate state, so the honest signal is the countdown bar and its "Settling…" state, not an invented flip.
- **Don't** add a second shadow weight or an elevation-on-hover pattern; depth stays flat and border-driven.
