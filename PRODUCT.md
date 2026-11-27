# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Retail banking customers managing one or more personal accounts (checking, savings) — logging in, checking balances, and sending money to other accounts by RIB (the Moroccan bank account identifier). A second role, analyst, reviews accounts the system has flagged for suspicious activity; analysts do not transact themselves.

## Product Purpose

LedgerGuard is a banking ledger that lets customers move money between accounts while actively resisting account-takeover fraud — the real-world pattern where an attacker steals credentials, adds a new payee, and drains the account before the owner notices. Success means two things hold at once: every transfer is correct (double-entry balanced, no double-spending, no lost or duplicated money) and fraud gets slowed down or caught without blocking legitimate activity.

## Positioning

What a simpler "move money between accounts" app could not truthfully claim:

- A cooling-off period that applies specifically to a first-time payee (not every transfer), re-verifies the balance at settlement time rather than trusting the original request, and is visible and cancellable to the account owner — not an invisible delay the owner has no way to act on.
- Pass-through (mule-account) detection that tells a draining mule apart from a legitimate merchant by behavior — money that arrives and rapidly leaves again, versus an account that accumulates — rather than flagging on raw transaction size.
- A graduated response to a flagged account rather than one blanket rule: a flagged sender is hard-blocked, because nothing short of that protects anyone once the account itself is compromised; a flagged recipient gets a warning the sender can confirm past, because a hard block there would only stop legitimate senders — an attacker already controlling that account would click through it anyway.

## Operating Context

A customer logs in (email + password, session held in an httpOnly cookie) and sees their own accounts and balances. Sending money means picking a source account and entering a destination RIB and amount. A transfer to a RIB the sender has never paid before is held for a cooling-off window instead of settling immediately; the customer can see it pending and cancel it. A transfer toward a flagged account is either blocked outright (flagged sender) or requires the sender to explicitly confirm (flagged recipient). Analysts have a separate, read-only view of which accounts are currently flagged and why. The whole product is a web app backed by PostgreSQL; there is no native mobile app.

## Capabilities and Constraints

- Double-entry ledger: every transaction is two or more balanced ledger entries; an account's balance is always computed from its entry history, never stored as a mutable field.
- Accounts are identified by RIB — a 24-digit Moroccan bank account number with a check-digit, not an internal database ID.
- Idempotency keys are meant to make a retried transfer request safe, but currently only cover already-settled transfers — a retry while a transfer is still in its cooling-off window is a known open gap, not yet fixed.
- Row-level locking protects balance-affecting operations from concurrent modification.
- Two roles exist: customer and analyst, gated by a role-check dependency at the API layer.
- Fraud detection (pass-through / mule-pattern) runs on a fixed lookback window and ratio threshold; it is a heuristic, not a claim of perfect detection.

## Brand Commitments

Name: LedgerGuard. Logomark: a bold square tile containing a single capital "L," filled with the accent color. Confirmed visual identity: a restrained, cool-neutral shell (cool near-white backgrounds, true near-black text — never warm or cream-tinted) that carries a note-series denomination palette — each account is assigned one of five fully-saturated, named identity colors (deep emerald, cobalt, ochre, wine, slate-teal) in fixed rotation, rendered as a full-width color-field plate, never a tint. The jade/teal accent is demoted to strict action-only use — buttons, links, focus states — and never carries identity or decoration. Public Sans is used for all interface text; IBM Plex Mono remains reserved for every numeral (balances, RIBs).

Two earlier directions were tried and rejected in favor of this one: an initial serif/vintage-ledger-paper direction, and — more recently — a "bright, crisp, modern-fintech" direction (Instrument Sans for interface text, a single uniform flat jade accent applied everywhere) that was explicitly replaced per the user's own request after it was reported as "feeling dull and boring."

## Evidence on Hand

Only seed/test data exists (a handful of test customers and accounts used to exercise the transfer and fraud-detection flows). There are no real customers, case studies, press, or production data, and none should be invented.

## Product Principles

- Correctness is never traded for convenience: the ledger's double-entry integrity and balance accuracy hold under every code path, including concurrent and retried requests.
- Every security-relevant check (ownership, balance, fraud flags) is enforced server-side regardless of what the client already prevents — the UI is a convenience, not the boundary.
- Fraud countermeasures target the attacker's incentives, not the victim's patience: a legitimate owner keeps visibility and a way to act; an attacker gains nothing from a warning meant for someone else.
- Fraud-prevention mechanisms are modeled on real, researched bank practice, not invented heuristics dressed up to look rigorous.
